"""Imports: match what a file knows to songs, show what would change, apply it, take it back.

A job goes preview -> applied (-> undone). Whatever is clear is applied; questions go to the open
questions: conflicting values, unsure matches, songs that cannot be found, songs that are not in
the library. Until they are answered, Mixtape's own value stays.

Plain Python on top of the Library; no Home Assistant.
"""

from __future__ import annotations

from dataclasses import asdict, replace
import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import ORIGIN_LEGACY, ORIGIN_SYNC, ORIGIN_SYSTEM, ORIGIN_UNDO, Actor, BackendTrack
from .modes import MODE_MIXTAPE
from .normalize import (
    SAME_PERFORMANCE,
    album_key,
    artists_alike,
    compact_title,
    many_artists,
    normalize_isrc,
    parse_version,
    title_group,
    without_track_number,
)
from .readers import ImportBatch, ImportEntry

if TYPE_CHECKING:
    from .library import Library

SURE = "sure"
UNSURE = "unsure"
SURE_SECONDS = 3  # lengths may differ this much for a sure match by name
UNSURE_SECONDS = 10
EXACT_SECONDS = 1  # the same length to the second: the same track, even if the file leaves its version out
SEARCH_AGAIN = 7 * 86400  # a song no catalog had is looked for again after a week
_GENERIC_MARK = "|"  # in the key of titles like "Intro", which only the album tells apart

RULE_FILL = "fill"  # only where Mixtape knows nothing
RULE_NEWER = "newer"  # the newer value wins where both are dated
RULE_ASK = "ask"  # otherwise a question
DEFAULT_RULES = {"conflicts": RULE_NEWER, "added": "earlier", "plays": True, "tags": True, "blocked": True}

OPEN_CONFLICT = "import_conflict"
OPEN_MATCH = "import_match"
OPEN_MISSING = "import_missing"
OPEN_ADD = "import_add"
CHANGE_IMPORT = "import"

_ID_KINDS = {"isrc": "isrc", "musicbrainz": "mbid"}


class TitleIndex:
    """Every song by its title without version markers, for entries whose artists are written another way.

    The usual way to a song goes through its first artist, as the service writes it. Files write artists in
    one cell ("Zedd, Maren Morris & Grey", "3OH!3/Kid Cudi"), spell them otherwise ("Ke$ha", "Pink") or put a
    track number before the title ("01 - Intro"). The index finds those by the words of all artists. It is
    built on first use, with one pass over the songs.
    """

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn
        self._by_base: dict[str, list[dict[str, Any]]] | None = None
        self._by_album: dict[str, list[dict[str, Any]]] = {}

    def _build(self) -> dict[str, list[dict[str, Any]]]:
        by_base: dict[str, list[dict[str, Any]]] = {}
        for row in self._conn.execute(
            """SELECT id, title, version, artists, album_key, duration, version_kind, in_library FROM songs
               ORDER BY in_library DESC, id"""
        ):
            base = parse_version(row["title"], row["version"])[0]
            song = {
                "id": row["id"],
                "artists": json.loads(row["artists"] or "[]"),
                "duration": row["duration"],
                "version_kind": row["version_kind"],
                "compact": compact_title(row["title"], row["version"]),
            }
            by_base.setdefault(base, []).append(song)
            if row["album_key"] and row["duration"]:
                self._by_album.setdefault(row["album_key"], []).append(song)
        return by_base

    def on_album(self, entry: ImportEntry) -> int | None:
        """The one song of the entry's album with its title and its length to the second, whoever the artists are.

        Own files uploaded to a service often carry other artists there ("Soundtrack" for "Various",
        "Eisblume" for "Eisblumen"); album, title and length still tell.
        """
        if self._by_base is None:
            self._by_base = self._build()
        if not entry.album or not entry.duration:
            return None
        titles = {compact_title(title, entry.version) for title in (entry.title, without_track_number(entry.title))}
        found = {
            song["id"]
            for song in self._by_album.get(album_key(entry.album), [])
            if song["compact"] in titles and abs(song["duration"] - entry.duration) <= EXACT_SECONDS
        }
        return found.pop() if len(found) == 1 else None

    def find(self, entry: ImportEntry) -> list[dict[str, Any]]:
        """Songs with the entry's title whose artists are alike, however the names are split or written."""
        if self._by_base is None:
            self._by_base = self._build()
        found: dict[int, dict[str, Any]] = {}
        for title in dict.fromkeys((entry.title, without_track_number(entry.title))):
            if _GENERIC_MARK in title_group(title, entry.version, entry.artists, entry.album)[1]:
                continue  # "Intro" and the like: only the album tells, and the usual way looks there
            base = parse_version(title, entry.version)[0]
            for row in self._by_base.get(base, []):
                if row["id"] not in found and artists_alike(entry.artists, row["artists"]):
                    found[row["id"]] = row
        return list(found.values())


def _pick(rows: list[Any], kind: str, duration: int) -> tuple[int, str] | None:
    """The song among `rows` (one title's recordings) an entry of this version kind and length means."""
    if not rows:
        return None
    same_kind = [row for row in rows if row["version_kind"] == kind] or rows
    if not duration:
        # No length to compare: one candidate is enough to be fairly sure, several are a question
        return int(same_kind[0]["id"]), SURE if len(same_kind) == 1 else UNSURE
    best = min(same_kind, key=lambda row: abs((row["duration"] or 0) - duration))
    gap = abs((best["duration"] or 0) - duration) if best["duration"] else 0
    if gap <= SURE_SECONDS and best["version_kind"] == kind:
        return int(best["id"]), SURE
    # Apple leaves "Remastered" or "Radio Edit" out of many names: the one recording of the same length is it
    if kind in SAME_PERFORMANCE:
        exact = {
            int(row["id"])
            for row in rows
            if row["duration"]
            and abs(row["duration"] - duration) <= EXACT_SECONDS
            and row["version_kind"] in SAME_PERFORMANCE
        }
        if len(exact) == 1:
            return exact.pop(), SURE
    # The only recording of the song Mixtape knows, a few seconds off: another master, as with old own files
    if len(rows) == 1 and best["version_kind"] == kind and gap <= UNSURE_SECONDS:
        return int(best["id"]), SURE
    if gap <= UNSURE_SECONDS:
        return int(best["id"]), UNSURE
    return None


def match_entry(
    conn: sqlite3.Connection, library: Library, entry: ImportEntry, index: TitleIndex | None = None
) -> tuple[int | None, str, str]:
    """The song an import entry means: (song id, how, sure or unsure). None if there is none.

    With an `index`, an entry the usual way does not find for sure is also looked for by all its artists.
    """
    for kind, values in entry.ids.items():
        db_kind = _ID_KINDS.get(kind, f"id:{kind}")
        for value in values:
            value = normalize_isrc(value) if kind == "isrc" else value.lower() if kind == "musicbrainz" else value
            row = conn.execute(
                "SELECT song_id FROM identifiers WHERE kind = ? AND value = ?", (db_kind, value)
            ).fetchone()
            if row is not None:
                return int(row["song_id"]), kind, SURE
    for uri in entry.uris:
        if uri.startswith("library://track/"):
            row = conn.execute(
                "SELECT song_id FROM backend_items WHERE backend = ? AND item_id = ?",
                (library.backend, uri.rsplit("/", 1)[1]),
            ).fetchone()
            if row is not None:
                return int(row["song_id"]), "uri", SURE
    if not entry.title:
        return None, "", ""
    if not entry.artists:
        on_album = index.on_album(entry) if index is not None else None
        return (on_album, "album", SURE) if on_album is not None else (None, "", "")
    akey, base, kind, _label = title_group(entry.title, entry.version, entry.artists, entry.album)
    title = conn.execute("SELECT id FROM titles WHERE artist_key = ? AND base_key = ?", (akey, base)).fetchone()
    found = None
    if title is not None:
        rows = conn.execute(
            """SELECT id, duration, version_kind, in_library, album_key FROM songs WHERE title_id = ?
               ORDER BY in_library DESC, id""",
            (title["id"],),
        ).fetchall()
        found = _pick(rows, kind, entry.duration)
    if (found is None or found[1] == UNSURE) and index is not None:
        stripped_kind = parse_version(without_track_number(entry.title), entry.version)[1]
        other = _pick(index.find(entry), stripped_kind, entry.duration)
        if other is not None and (found is None or other[1] == SURE):
            found = other
    if found is None and index is not None:
        on_album = index.on_album(entry)
        if on_album is not None:
            return on_album, "album", SURE
        if many_artists(entry.artists) and " - " in entry.title:
            # "Various" with "Rosenstolz - Willkommen": the artist is in the title
            return match_entry(conn, library, _named(entry), index)
    if found is None:
        return None, "", ""
    return found[0], "name", found[1]


def _named(entry: ImportEntry) -> ImportEntry:
    """An entry of "various artists" whose title is "Artist - Title", with that artist and title."""
    if not many_artists(entry.artists) or " - " not in entry.title:
        return entry
    artist, title = (part.strip() for part in entry.title.split(" - ", 1))
    return replace(entry, artists=[artist], title=title)


def preview(library: Library, batch: ImportBatch, name: str, actor: Actor, rules: dict[str, Any] | None = None) -> dict:
    """Match a file and work out what applying it would do. Writes a job in state preview; returns it."""
    rules = {**DEFAULT_RULES, **(rules or {})}
    pid = library._pid(actor.profile_id)
    now = int(library._clock())
    threshold = library.threshold_for(pid)
    plan: dict[str, Any] = {"values": [], "plays": [], "counts": [], "tags": [], "questions": [], "library": []}
    # A library Mixtape leads takes what the file holds; otherwise the services decide and Mixtape only asks
    leads = library.library_mode(pid) == MODE_MIXTAPE
    stats = {
        "entries": len(batch.entries),
        "sure": 0,
        "unsure": 0,
        "missing": 0,
        "outside": 0,
        "into_library": 0,
        "ratings": 0,
        "hearts": 0,
        "added": 0,
        "blocked": 0,
        "tags": 0,
        "counts": 0,
        "plays": 0,
        "plays_known": 0,
        "conflicts": 0,
        "playlists": len({p for entry in batch.entries.values() for p in entry.playlists}),
    }
    matched: dict[str, int] = {}
    # The listens of each entry, kept with a question so they still count once the song is found
    listens: dict[str, list[list[int]]] = {}
    if rules["plays"]:
        for play in batch.plays:
            listens.setdefault(play.entry, []).append([play.at, play.seconds, int(play.completed)])
    with library.db.lock:
        conn = library.db.conn
        index = TitleIndex(conn)
        together: dict[int, ImportEntry] = {}
        for entry in batch.entries.values():
            song_id, _how, certainty = match_entry(conn, library, entry, index)
            if song_id is None:
                stats["missing"] += 1
                plan["questions"].append(
                    {"kind": OPEN_MISSING, "song_id": None, "data": _kept(entry, listens.get(entry.key))}
                )
                continue
            if certainty == UNSURE:
                stats["unsure"] += 1
                plan["questions"].append(
                    {"kind": OPEN_MATCH, "song_id": song_id, "data": _kept(entry, listens.get(entry.key))}
                )
                continue
            stats["sure"] += 1
            matched[entry.key] = song_id
            # Several entries for one song (album and single, a copy): together they say what the song has
            together[song_id] = _join(together[song_id], entry) if song_id in together else entry
        for song_id, entry in together.items():
            state = library._state(conn, pid, song_id)
            if entry.in_library and not state["in_library"]:
                if leads:
                    stats["into_library"] += 1
                    plan["library"].append(song_id)
                else:
                    stats["outside"] += 1
                    plan["questions"].append({"kind": OPEN_ADD, "song_id": song_id, "data": _brief(entry)})
            _plan_values(conn, plan, stats, rules, batch.exported_at, entry, song_id, state, threshold)
            if entry.plays or entry.skips:
                stats["counts"] += 1
                plan["counts"].append(
                    {
                        "song_id": song_id,
                        "plays": entry.plays or 0,
                        "skips": entry.skips or 0,
                        "last": entry.last_played,
                    }
                )
            if rules["tags"] and entry.tags:
                plan["tags"].append({"song_id": song_id, "names": entry.tags})
                stats["tags"] += 1
        if rules["plays"]:
            for play in batch.plays:
                song_id = matched.get(play.entry)
                if song_id is None:
                    continue
                if _play_known(conn, pid, song_id, play.at, play.seconds):
                    stats["plays_known"] += 1
                    continue
                stats["plays"] += 1
                plan["plays"].append(
                    {"song_id": song_id, "at": play.at, "seconds": play.seconds, "done": play.completed}
                )
    stats["conflicts"] = sum(1 for q in plan["questions"] if q["kind"] == OPEN_CONFLICT)
    # What songs found later need: when the file was made, for "the newer wins"
    plan["exported_at"] = batch.exported_at
    with library.db.transaction() as conn:
        job = conn.execute(
            """INSERT INTO import_jobs (profile_id, format, name, state, rules, stats, plan, created_at)
               VALUES (?, ?, ?, 'preview', ?, ?, ?, ?)""",
            (pid, batch.format, name, json.dumps(rules), json.dumps(stats), json.dumps(plan), now),
        ).lastrowid
    return {"job_id": job, "format": batch.format, "name": name, "stats": stats, "warnings": batch.warnings}


def _join(first: ImportEntry, other: ImportEntry) -> ImportEntry:
    """Two entries of a file for the same song as one: the higher stars, the earlier date, plays added up."""

    def most(a: int | None, b: int | None) -> int | None:
        return b if a is None else a if b is None else max(a, b)

    return ImportEntry(
        key=first.key,
        title=first.title,
        artists=first.artists,
        album=first.album,
        version=first.version,
        duration=first.duration,
        ids={
            kind: list(dict.fromkeys([*first.ids.get(kind, []), *other.ids.get(kind, [])]))
            for kind in {*first.ids, *other.ids}
        },
        uris=list(dict.fromkeys([*first.uris, *other.uris])),
        in_library=first.in_library or other.in_library,
        added_at=min(filter(None, (first.added_at, other.added_at)), default=None),
        rating=most(first.rating, other.rating),
        loved=first.loved or other.loved,
        disliked=first.disliked or other.disliked,
        plays=(first.plays or 0) + (other.plays or 0) if first.plays is not None or other.plays is not None else None,
        skips=(first.skips or 0) + (other.skips or 0) if first.skips is not None or other.skips is not None else None,
        last_played=most(first.last_played, other.last_played),
        tags=list(dict.fromkeys([*first.tags, *other.tags])),
        playlists=list(dict.fromkeys([*first.playlists, *other.playlists])),
    )


def _brief(entry: ImportEntry) -> dict[str, Any]:
    return {
        "title": entry.title,
        "artists": entry.artists,
        "album": entry.album,
        "version": entry.version,
        "duration": entry.duration,
        "ids": entry.ids,
    }


_VALUE_KEYS = ("rating", "loved", "disliked", "added_at", "plays", "skips", "last_played", "tags")


def _values(entry: ImportEntry) -> dict[str, Any]:
    return {key: value for key, value in asdict(entry).items() if key in _VALUE_KEYS and value}


def _kept(entry: ImportEntry, listens: list[list[int]] | None) -> dict[str, Any]:
    """What a question keeps of an entry, so its values still count once the song is found or confirmed."""
    data: dict[str, Any] = {**_brief(entry), "values": _values(entry), "in_library": entry.in_library}
    if listens:
        data["listens"] = listens
    return data


def _entry(data: dict[str, Any]) -> ImportEntry:
    """The entry a question kept."""
    values = data.get("values") or {}
    return ImportEntry(
        key="",
        title=str(data.get("title") or ""),
        artists=[str(name) for name in data.get("artists") or []],
        album=str(data.get("album") or ""),
        version=str(data.get("version") or ""),
        duration=int(data.get("duration") or 0),
        ids={str(kind): [str(v) for v in ids] for kind, ids in (data.get("ids") or {}).items()},
        in_library=data.get("in_library"),
        **{key: values[key] for key in _VALUE_KEYS if key in values},
    )


def _heart_only(conn: sqlite3.Connection, pid: int, song_id: int, state: dict[str, Any]) -> bool:
    """Whether a profile's stars for a song only came from a heart at a service, not from a person's choice.

    A heart from Music Assistant or from before the change log lifts the stars to the threshold. Stars from
    a file say more than that, so they are no conflict as long as they keep the heart.
    """
    if not state["favorite"] or state["rating"] is None:
        return False
    row = conn.execute(
        # The change that set the stars as they are: taking back restores an earlier one, so it does not count
        """SELECT c.origin, c.new FROM changes c LEFT JOIN changes p ON p.id = c.parent_id
           WHERE c.subject = ? AND c.profile_id = ? AND c.kind = 'rating' AND c.origin != ?
           AND c.undone_by IS NULL AND p.undone_by IS NULL ORDER BY c.id DESC LIMIT 1""",
        (f"song:{song_id}", pid, ORIGIN_UNDO),
    ).fetchone()
    if row is None or row["origin"] not in (ORIGIN_SYNC, ORIGIN_LEGACY):
        return False
    new = json.loads(row["new"] or "{}")
    return bool(new.get("favorite")) and new.get("rating") == state["rating"]


def _plan_values(
    conn: sqlite3.Connection,
    plan: dict[str, Any],
    stats: dict[str, int],
    rules: dict[str, Any],
    exported_at: int | None,
    entry: ImportEntry,
    song_id: int,
    state: dict[str, Any],
    threshold: int,
) -> None:
    """What applying changes for one matched song: rating and heart, added date, blocked."""
    change: dict[str, Any] = {"song_id": song_id}
    # Rating and heart move together, as everywhere in Mixtape
    theirs = entry.rating
    if theirs is None and entry.loved:
        theirs = threshold
    ours = state["rating"]
    if theirs is not None and theirs != ours:
        if ours is None:
            change["rating"] = theirs
        elif entry.rating is None and entry.loved and state["favorite"]:
            pass  # a heart on both sides
        elif theirs >= threshold and _heart_only(conn, state["profile_id"], song_id, state):
            change["rating"] = theirs  # stars where there was only a heart
        elif (
            rules["conflicts"] == RULE_NEWER and exported_at and state["rating_at"] and exported_at > state["rating_at"]
        ):
            change["rating"] = theirs
        else:
            plan["questions"].append(
                {
                    "kind": OPEN_CONFLICT,
                    "song_id": song_id,
                    "data": {"field": "rating", "ours": ours, "theirs": theirs, **_brief(entry)},
                }
            )
    if "rating" in change:
        stats["ratings"] += 1
        if change["rating"] >= threshold:
            stats["hearts"] += 1
    if entry.added_at and (state["added_at"] is None or entry.added_at < state["added_at"]):
        change["added_at"] = (entry.added_at, state["added_at"], state["added_source"])
        stats["added"] += 1
    if rules["blocked"] and entry.disliked and not state.get("blocked"):
        change["blocked"] = True
        stats["blocked"] += 1
    if len(change) > 1:
        plan["values"].append(change)


def _play_known(conn: sqlite3.Connection, pid: int, song_id: int, at: int, seconds: int) -> bool:
    """Whether this listen is noted already, e.g. by Mixtape itself or from another file.

    Services note the start or the end of a listen; so a play within the song's length plus a minute counts as the same.
    """
    tolerance = max(seconds, 240) + 60
    return (
        conn.execute(
            "SELECT 1 FROM plays WHERE profile_id = ? AND song_id = ? AND played_at BETWEEN ? AND ? LIMIT 1",
            (pid, song_id, at - tolerance, at + tolerance),
        ).fetchone()
        is not None
    )


def _write(
    library: Library,
    conn: sqlite3.Connection,
    job: sqlite3.Row,
    plan: dict[str, Any],
    actor: Actor,
    group: int | None,
    now: int,
    undo: dict[str, list[Any]],
) -> list[int]:
    """Write what a plan holds for matched songs: values, play counts, listens, tags and the library.

    Everything goes under the import's entry in the change log and into its `undo`, so taking the import
    back takes it all back. Returns the songs that went into the library.
    """
    pid = job["profile_id"]
    threshold = library.threshold_for(pid)
    for change in plan["values"]:
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (change["song_id"],)).fetchone()
        if song is None:
            continue
        if "rating" in change:
            rating = change["rating"]
            library._store(conn, pid, song, rating, rating >= threshold, now, actor, group)
        if "added_at" in change:
            added, old_at, old_source = change["added_at"]
            conn.execute("INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (pid, song["id"]))
            conn.execute(
                "UPDATE profile_songs SET added_at = ?, added_source = ? WHERE profile_id = ? AND song_id = ?",
                (added, f"import:{job['format']}", pid, song["id"]),
            )
            undo["added"].append([song["id"], old_at, old_source])
        if change.get("blocked"):
            library._change_title(conn, actor, pid, f"song:{song['id']}", song["title"], {"blocked": True}, group)
    for count in plan["counts"]:
        row = conn.execute(
            "SELECT imported_plays, imported_skips, imported_last_played FROM profile_songs "
            "WHERE profile_id = ? AND song_id = ?",
            (pid, count["song_id"]),
        ).fetchone()
        conn.execute("INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (pid, count["song_id"]))
        old = (row["imported_plays"], row["imported_skips"], row["imported_last_played"]) if row else (0, 0, None)
        conn.execute(
            """UPDATE profile_songs SET imported_plays = MAX(imported_plays, ?), imported_skips = MAX(imported_skips, ?),
               imported_last_played = MAX(COALESCE(imported_last_played, 0), COALESCE(?, 0))
               WHERE profile_id = ? AND song_id = ?""",
            (count["plays"], count["skips"], count["last"], pid, count["song_id"]),
        )
        undo["counts"].append([count["song_id"], *old])
    conn.executemany(
        """INSERT INTO plays (song_id, played_at, player, seconds, completed, origin, profile_id)
           VALUES (?, ?, '', ?, ?, ?, ?)""",
        [(p["song_id"], p["at"], p["seconds"], int(p["done"]), f"import:{job['id']}", pid) for p in plan["plays"]],
    )
    if plan["tags"]:
        _apply_tags(library, conn, pid, actor, plan["tags"], now, group)
    into: list[int] = []
    for song_id in dict.fromkeys(plan.get("library", [])):
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        if song is not None and not library._state(conn, pid, song_id)["in_library"]:
            library._put_in_library(conn, pid, song, True, now, actor, group)
            into.append(song_id)
    undo.setdefault("library", []).extend(into)
    return into


def apply(library: Library, job_id: int, actor: Actor) -> dict[str, Any]:
    """Apply a previewed job: clear values are written, questions go to the open questions."""
    now = int(library._clock())
    with library.db.transaction() as conn:
        job = conn.execute("SELECT * FROM import_jobs WHERE id = ?", (job_id,)).fetchone()
        if job is None:
            raise KeyError(job_id)
        if job["state"] != "preview":
            raise ValueError(job["state"])
        pid = job["profile_id"]
        act = Actor(pid, actor.user_id, actor.origin)
        plan = json.loads(job["plan"])
        group = library._log(conn, act, CHANGE_IMPORT, f"import:{job_id}", job["name"], None, {"job": job_id}, pid=pid)
        undo: dict[str, Any] = {"added": [], "counts": [], "library": []}
        into = _write(library, conn, job, plan, act, group, now, undo)
        for question in plan["questions"]:
            conn.execute(
                """INSERT OR IGNORE INTO open_items (profile_id, kind, origin, song_id, other_id, data, created_at)
                   VALUES (?, ?, ?, ?, NULL, ?, ?)""",
                (pid, question["kind"], f"import:{job_id}", question["song_id"], json.dumps(question["data"]), now),
            )
        plan["undo"] = undo
        conn.execute(
            "UPDATE import_jobs SET state = 'applied', applied_at = ?, change_id = ?, plan = ? WHERE id = ?",
            (now, group, json.dumps(plan), job_id),
        )
        pushes = []
        if pid == library.main_profile:
            for change in plan["values"]:
                if "rating" in change:
                    pushes.extend(library._pushes(conn, change["song_id"]))
        return {
            "job_id": job_id,
            "change_id": group,
            "questions": len(plan["questions"]),
            "pushes": pushes,
            "profile": pid,
            "library": into,
        }


# ------------------------------------------------------- songs found after the import


def _settle(
    library: Library, conn: sqlite3.Connection, found: list[tuple[sqlite3.Row, int, str]], actor: Actor | None = None
) -> dict[str, Any]:
    """Songs found for questions of imports. A sure one takes what the file said about it, as if the import had
    found it at once; an unsure one becomes the question whether it is that song.

    Returns how many were found and asked, and the favorites the backend must be told. What went into a
    library Mixtape leads is queued for its accounts.
    """
    now = int(library._clock())
    result: dict[str, Any] = {"found": 0, "asked": 0, "pushes": [], "queued": 0}
    by_job: dict[str, list[tuple[sqlite3.Row, int, str]]] = {}
    for item, song_id, certainty in found:
        by_job.setdefault(item["origin"], []).append((item, song_id, certainty))
    for origin, items in by_job.items():
        job = conn.execute("SELECT * FROM import_jobs WHERE 'import:' || id = ?", (origin,)).fetchone()
        if job is None or job["state"] != "applied":
            continue
        pid = job["profile_id"]
        act = Actor(pid, actor.user_id if actor else None, actor.origin if actor else ORIGIN_SYSTEM)
        plan = json.loads(job["plan"] or "{}")
        stats = json.loads(job["stats"] or "{}")
        rules = {**DEFAULT_RULES, **json.loads(job["rules"] or "{}")}
        threshold = library.threshold_for(pid)
        leads = library.library_mode(pid) == MODE_MIXTAPE
        part: dict[str, Any] = {"values": [], "plays": [], "counts": [], "tags": [], "questions": [], "library": []}
        counted: dict[str, int] = {"ratings": 0, "hearts": 0, "added": 0, "blocked": 0}
        for item, song_id, certainty in items:
            data = json.loads(item["data"] or "{}")
            if certainty != SURE:
                conn.execute(
                    "UPDATE open_items SET kind = ?, song_id = ?, state = 'open' WHERE id = ?",
                    (OPEN_MATCH, song_id, item["id"]),
                )
                result["asked"] += 1
                continue
            entry = _entry(data)
            state = library._state(conn, pid, song_id)
            if entry.in_library and not state["in_library"]:
                if leads:
                    part["library"].append(song_id)
                else:
                    part["questions"].append({"kind": OPEN_ADD, "song_id": song_id, "data": _brief(entry)})
            _plan_values(conn, part, counted, rules, plan.get("exported_at"), entry, song_id, state, threshold)
            if entry.plays or entry.skips:
                part["counts"].append(
                    {
                        "song_id": song_id,
                        "plays": entry.plays or 0,
                        "skips": entry.skips or 0,
                        "last": entry.last_played,
                    }
                )
            if rules["tags"] and entry.tags:
                part["tags"].append({"song_id": song_id, "names": entry.tags})
            if rules["plays"]:
                for at, seconds, done in data.get("listens") or []:
                    if not _play_known(conn, pid, song_id, at, seconds):
                        part["plays"].append({"song_id": song_id, "at": at, "seconds": seconds, "done": bool(done)})
            # A person confirmed it: the file's own ids now point to this song, so the next import finds it at once
            for kind, ids in entry.ids.items() if actor is not None else ():
                db_kind = _ID_KINDS.get(kind, f"id:{kind}")
                conn.executemany(
                    "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
                    [(db_kind, normalize_isrc(v) if kind == "isrc" else v, song_id) for v in ids],
                )
            conn.execute("UPDATE open_items SET state = 'done' WHERE id = ?", (item["id"],))
            if item["kind"] == OPEN_MISSING:
                stats["sure"] = stats.get("sure", 0) + 1
                stats["missing"] = max(0, stats.get("missing", 0) - 1)
                stats["found_later"] = stats.get("found_later", 0) + 1
            result["found"] += 1
        undo = plan.setdefault("undo", {})
        for key in ("added", "counts", "library"):
            undo.setdefault(key, [])
        into = _write(library, conn, job, part, act, job["change_id"], now, undo)
        for question in part["questions"]:
            conn.execute(
                """INSERT INTO open_items (profile_id, kind, origin, song_id, other_id, data, created_at)
                   VALUES (?, ?, ?, ?, NULL, ?, ?)""",
                (pid, question["kind"], origin, question["song_id"], json.dumps(question["data"]), now),
            )
        conn.execute(
            "UPDATE import_jobs SET plan = ?, stats = ? WHERE id = ?", (json.dumps(plan), json.dumps(stats), job["id"])
        )
        if into:
            result["queued"] += library.library_pushes(pid, into, True)
        if pid == library.main_profile:
            for change in part["values"]:
                if "rating" in change:
                    result["pushes"].extend(library._pushes(conn, change["song_id"]))
    return result


def _missing_items(conn: sqlite3.Connection) -> list[sqlite3.Row]:
    """Songs of applied imports that were not found and still wait for an answer."""
    return conn.execute(
        """SELECT o.* FROM open_items o JOIN import_jobs j ON o.origin = 'import:' || j.id
           WHERE o.kind = ? AND o.state IN ('open', 'later') AND j.state = 'applied' ORDER BY o.id""",
        (OPEN_MISSING,),
    ).fetchall()


def rematch(library: Library) -> dict[str, Any]:
    """Look again for the songs imports did not find: the library may know them by now.

    The order of import and comparison does not matter that way. Runs after each comparison.
    """
    with library.db.transaction() as conn:
        items = _missing_items(conn)
        if not items:
            return {"found": 0, "asked": 0, "pushes": [], "queued": 0}
        index = TitleIndex(conn)
        found = []
        for item in items:
            data = json.loads(item["data"] or "{}")
            if "values" not in data:
                continue  # from before questions kept the file's values: nothing to take over
            song_id, _how, certainty = match_entry(conn, library, _entry(data), index)
            if song_id is not None:
                found.append((item, song_id, certainty))
        return _settle(library, conn, found)


def search_work(library: Library, limit: int) -> list[dict[str, Any]]:
    """Songs imports did not find to look for in a catalog now, at most `limit`: never looked for, or a week ago.

    Only songs the file had in the library or said something about (stars, heart, tags); a long history of
    songs heard once would otherwise mean thousands of searches. Each is looked for at the first service the
    profile may play from.
    """
    now = int(library._clock())
    work: list[dict[str, Any]] = []
    with library.db.lock:
        conn = library.db.conn
        services: dict[int, dict[str, Any] | None] = {}
        for item in _missing_items(conn):
            if len(work) >= limit:
                break
            data = json.loads(item["data"] or "{}")
            values = data.get("values")
            if values is None or not data.get("title") or not data.get("artists"):
                continue
            if not data.get("in_library") and not any(
                values.get(key) for key in ("rating", "loved", "disliked", "tags")
            ):
                continue
            if data.get("searched_at") and now - int(data["searched_at"]) < SEARCH_AGAIN:
                continue
            pid = item["profile_id"]
            if pid not in services:
                # The first service; own files are held by Music Assistant already and need no search
                services[pid] = next((a for a in library._usable_accounts(conn, pid) if not a["files"]), None)
            account = services[pid]
            if account is None:
                continue
            entry = _named(_entry(data))
            title = without_track_number(entry.title)
            work.append(
                {
                    "item_id": item["id"],
                    "provider": account["provider"],
                    "account": account["id"],
                    "query": " ".join(filter(None, [entry.artists[0], title])),
                    "title": title,
                    "version": entry.version,
                    "artists": entry.artists,
                    "duration": data.get("duration") or 0,
                    "isrcs": (data.get("ids") or {}).get("isrc") or [],
                }
            )
    return work


def search_found(library: Library, task: dict[str, Any], track: BackendTrack | None, sure: bool) -> dict[str, Any]:
    """Note what a catalog search found for a song an import did not find.

    A sure result becomes a song, if Mixtape did not know it, and takes the file's values; an unsure one
    becomes a question. Either way the search is remembered for a week.
    """
    now = int(library._clock())
    with library.db.transaction() as conn:
        item = conn.execute("SELECT * FROM open_items WHERE id = ?", (task["item_id"],)).fetchone()
        if item is None or item["kind"] != OPEN_MISSING or item["state"] not in ("open", "later"):
            return {"found": 0, "asked": 0, "pushes": [], "queued": 0}
        data = {**json.loads(item["data"] or "{}"), "searched_at": now}
        conn.execute("UPDATE open_items SET data = ? WHERE id = ?", (json.dumps(data), item["id"]))
        if track is None:
            return {"found": 0, "asked": 0, "pushes": [], "queued": 0}
        song_id = library.song_for_track(track, create=True)
        if song_id is None:
            return {"found": 0, "asked": 0, "pushes": [], "queued": 0}
        item = conn.execute("SELECT * FROM open_items WHERE id = ?", (task["item_id"],)).fetchone()
        return _settle(library, conn, [(item, song_id, SURE if sure else UNSURE)])


def _apply_tags(
    library: Library,
    conn: sqlite3.Connection,
    pid: int,
    actor: Actor,
    wanted: list[dict[str, Any]],
    now: int,
    group: int,
) -> None:
    """Put the tags a file names on songs; tags that do not exist yet are made, as the profile's own."""
    names = {name.casefold(): tag for tag, name in library._tag_names(conn, pid).items()}
    for item in wanted:
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (item["song_id"],)).fetchone()
        if song is None:
            continue
        current = library._song_tag_ids(conn, pid, song["id"])
        target = set(current)
        for name in item["names"]:
            tag = names.get(name.casefold())
            if tag is None:
                tag = int(
                    conn.execute(
                        "INSERT INTO tags (profile_id, name, color, shared, created_at) VALUES (?, ?, '', 0, ?)",
                        (pid, name[:40], now),
                    ).lastrowid
                )
                names[name.casefold()] = tag
            target.add(tag)
        if target != current:
            all_names = library._tag_names(conn, pid)
            library._put_tags(conn, pid, song, current, target, all_names, now, actor, group)


def undo(library: Library, job_id: int, actor: Actor) -> dict[str, Any]:
    """Take a whole import back: its plays, play counts, dates, ratings, tags and open questions."""
    with library.db.transaction() as conn:
        job = conn.execute("SELECT * FROM import_jobs WHERE id = ?", (job_id,)).fetchone()
        if job is None:
            raise KeyError(job_id)
        if job["state"] != "applied":
            raise ValueError(job["state"])
        pid = job["profile_id"]
        plan = json.loads(job["plan"])
        conn.execute("DELETE FROM plays WHERE origin = ?", (f"import:{job_id}",))
        for song_id, old_at, old_source in plan.get("undo", {}).get("added", []):
            conn.execute(
                "UPDATE profile_songs SET added_at = ?, added_source = ? WHERE profile_id = ? AND song_id = ?",
                (old_at, old_source, pid, song_id),
            )
        for song_id, plays, skips, last in plan.get("undo", {}).get("counts", []):
            conn.execute(
                """UPDATE profile_songs SET imported_plays = ?, imported_skips = ?, imported_last_played = ?
                   WHERE profile_id = ? AND song_id = ?""",
                (plays, skips, last, pid, song_id),
            )
        conn.execute("DELETE FROM open_items WHERE origin = ? AND state != 'done'", (f"import:{job_id}",))
        entries = library.select_changes(ids=[job["change_id"]]) if job["change_id"] else []
        result = library.undo(entries, Actor(pid, actor.user_id, actor.origin), force=True) if entries else {}
        # What the import put into a Mixtape-led library goes out again
        out: list[int] = []
        act = Actor(pid, actor.user_id, actor.origin)
        now = int(library._clock())
        for song_id in plan.get("undo", {}).get("library", []):
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            if song is not None and library._state(conn, pid, song_id)["in_library"]:
                library._put_in_library(conn, pid, song, False, now, act, None)
                out.append(song_id)
        conn.execute("UPDATE import_jobs SET state = 'undone' WHERE id = ?", (job_id,))
        return {"job_id": job_id, "pushes": result.get("pushes", []), "profile": pid, "library": out}


def jobs(library: Library, profile: int | None = None) -> list[dict[str, Any]]:
    """The imports of a profile, newest first, with how many of their questions are still open."""
    pid = library._pid(profile)
    with library.db.lock:
        rows = library.db.conn.execute(
            """SELECT j.*, (SELECT COUNT(*) FROM open_items o WHERE o.origin = 'import:' || j.id
                   AND o.state IN ('open', 'later')) AS questions
               FROM import_jobs j WHERE j.profile_id = ? AND j.state != 'discarded' ORDER BY j.id DESC""",
            (pid,),
        ).fetchall()
    return [
        {
            "job_id": row["id"],
            "format": row["format"],
            "name": row["name"],
            "state": row["state"],
            "stats": json.loads(row["stats"]),
            "questions": row["questions"],
            "created_at": row["created_at"],
            "applied_at": row["applied_at"],
        }
        for row in rows
    ]


def discard(library: Library, job_id: int) -> None:
    """Drop a job that was only previewed."""
    with library.db.transaction() as conn:
        conn.execute(
            "UPDATE import_jobs SET state = 'discarded', plan = '{}' WHERE id = ? AND state = 'preview'", (job_id,)
        )


def apply_question(library: Library, conn: sqlite3.Connection, item: sqlite3.Row, actor: Actor) -> dict[str, Any]:
    """Take the file's side in a question of an import: its value, or the match it suggested.

    Confirming a match takes everything the file said about the song, as if the import had been sure.
    """
    data = json.loads(item["data"])
    pid = item["profile_id"]
    song = conn.execute("SELECT * FROM songs WHERE id = ?", (item["song_id"],)).fetchone()
    if song is None:
        return {}
    now = int(library._clock())
    threshold = library.threshold_for(pid)
    act = Actor(pid, actor.user_id, actor.origin)
    if item["kind"] == OPEN_CONFLICT and data.get("field") == "rating":
        rating = data["theirs"]
        library._store(conn, pid, song, rating, rating is not None and rating >= threshold, now, act)
    elif item["kind"] == OPEN_MATCH:
        return _settle(library, conn, [(item, song["id"], SURE)], act)
    return {}
