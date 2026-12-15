"""Imports: match what a file knows to songs, show what would change, apply it, take it back.

A job goes preview -> applied (-> undone). Whatever is clear is applied; questions go to the open
questions: conflicting values, unsure matches, songs that cannot be found, songs that are not in
the library. Until they are answered, Mixtape's own value stays.

Plain Python on top of the Library; no Home Assistant.
"""

from __future__ import annotations

from dataclasses import asdict
import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import Actor
from .modes import MODE_MIXTAPE
from .normalize import normalize_isrc, title_group
from .readers import ImportBatch, ImportEntry

if TYPE_CHECKING:
    from .library import Library

SURE = "sure"
UNSURE = "unsure"
SURE_SECONDS = 3  # lengths may differ this much for a sure match by name
UNSURE_SECONDS = 10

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


def match_entry(conn: sqlite3.Connection, library: Library, entry: ImportEntry) -> tuple[int | None, str, str]:
    """The song an import entry means: (song id, how, sure or unsure). None if there is none."""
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
    if not entry.title or not entry.artists:
        return None, "", ""
    akey, base, kind, _label = title_group(entry.title, entry.version, entry.artists, entry.album)
    title = conn.execute("SELECT id FROM titles WHERE artist_key = ? AND base_key = ?", (akey, base)).fetchone()
    if title is None:
        return None, "", ""
    rows = conn.execute(
        """SELECT id, duration, version_kind, in_library, album_key FROM songs WHERE title_id = ?
           ORDER BY in_library DESC, id""",
        (title["id"],),
    ).fetchall()
    same_kind = [row for row in rows if row["version_kind"] == kind] or rows
    if not entry.duration:
        # No length to compare: one candidate is enough to be fairly sure, several are a question
        best = same_kind[0]
        return int(best["id"]), "name", SURE if len(same_kind) == 1 else UNSURE
    best = min(same_kind, key=lambda row: abs((row["duration"] or 0) - entry.duration))
    gap = abs((best["duration"] or 0) - entry.duration) if best["duration"] else 0
    if gap <= SURE_SECONDS and best["version_kind"] == kind:
        return int(best["id"]), "name", SURE
    if gap <= UNSURE_SECONDS:
        return int(best["id"]), "name", UNSURE
    return None, "", ""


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
    with library.db.lock:
        conn = library.db.conn
        for entry in batch.entries.values():
            song_id, _how, certainty = match_entry(conn, library, entry)
            if song_id is None:
                stats["missing"] += 1
                plan["questions"].append({"kind": OPEN_MISSING, "song_id": None, "data": _brief(entry)})
                continue
            if certainty == UNSURE:
                stats["unsure"] += 1
                plan["questions"].append(
                    {"kind": OPEN_MATCH, "song_id": song_id, "data": {**_brief(entry), "values": _values(entry)}}
                )
                continue
            stats["sure"] += 1
            matched[entry.key] = song_id
            state = library._state(conn, pid, song_id)
            if entry.in_library and not state["in_library"]:
                if leads:
                    stats["into_library"] += 1
                    plan["library"].append(song_id)
                else:
                    stats["outside"] += 1
                    plan["questions"].append({"kind": OPEN_ADD, "song_id": song_id, "data": _brief(entry)})
            _plan_values(plan, stats, rules, batch, entry, song_id, state, threshold)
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
    with library.db.transaction() as conn:
        job = conn.execute(
            """INSERT INTO import_jobs (profile_id, format, name, state, rules, stats, plan, created_at)
               VALUES (?, ?, ?, 'preview', ?, ?, ?, ?)""",
            (pid, batch.format, name, json.dumps(rules), json.dumps(stats), json.dumps(plan), now),
        ).lastrowid
    return {"job_id": job, "format": batch.format, "name": name, "stats": stats, "warnings": batch.warnings}


def _brief(entry: ImportEntry) -> dict[str, Any]:
    return {
        "title": entry.title,
        "artists": entry.artists,
        "album": entry.album,
        "version": entry.version,
        "duration": entry.duration,
        "ids": entry.ids,
    }


def _values(entry: ImportEntry) -> dict[str, Any]:
    return {
        key: value
        for key, value in asdict(entry).items()
        if key in ("rating", "loved", "disliked", "added_at", "plays", "skips", "last_played", "tags") and value
    }


def _plan_values(
    plan: dict[str, Any],
    stats: dict[str, int],
    rules: dict[str, Any],
    batch: ImportBatch,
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
        elif (
            rules["conflicts"] == RULE_NEWER
            and batch.exported_at
            and state["rating_at"]
            and batch.exported_at > state["rating_at"]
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
        threshold = library.threshold_for(pid)
        group = library._log(conn, act, CHANGE_IMPORT, f"import:{job_id}", job["name"], None, {"job": job_id}, pid=pid)
        undo: dict[str, Any] = {"added": [], "counts": []}
        for change in plan["values"]:
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (change["song_id"],)).fetchone()
            if song is None:
                continue
            if "rating" in change:
                rating = change["rating"]
                library._store(conn, pid, song, rating, rating >= threshold, now, act, group)
            if "added_at" in change:
                added, old_at, old_source = change["added_at"]
                conn.execute(
                    "INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (pid, song["id"])
                )
                conn.execute(
                    "UPDATE profile_songs SET added_at = ?, added_source = ? WHERE profile_id = ? AND song_id = ?",
                    (added, f"import:{job['format']}", pid, song["id"]),
                )
                undo["added"].append([song["id"], old_at, old_source])
            if change.get("blocked"):
                library._change_title(conn, act, pid, f"song:{song['id']}", song["title"], {"blocked": True}, group)
        for count in plan["counts"]:
            row = conn.execute(
                "SELECT imported_plays, imported_skips, imported_last_played FROM profile_songs "
                "WHERE profile_id = ? AND song_id = ?",
                (pid, count["song_id"]),
            ).fetchone()
            conn.execute(
                "INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (pid, count["song_id"])
            )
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
            [(p["song_id"], p["at"], p["seconds"], int(p["done"]), f"import:{job_id}", pid) for p in plan["plays"]],
        )
        if plan["tags"]:
            _apply_tags(library, conn, pid, act, plan["tags"], now, group)
        into: list[int] = []
        for song_id in dict.fromkeys(plan.get("library", [])):
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            if song is not None and not library._state(conn, pid, song_id)["in_library"]:
                library._put_in_library(conn, pid, song, True, now, act, group)
                into.append(song_id)
        undo["library"] = into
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


def apply_question(library: Library, conn: sqlite3.Connection, item: sqlite3.Row, actor: Actor) -> None:
    """Take the file's side in a question of an import: its value, or the match it suggested."""
    data = json.loads(item["data"])
    pid = item["profile_id"]
    song = conn.execute("SELECT * FROM songs WHERE id = ?", (item["song_id"],)).fetchone()
    if song is None:
        return
    now = int(library._clock())
    threshold = library.threshold_for(pid)
    act = Actor(pid, actor.user_id, actor.origin)
    if item["kind"] == OPEN_CONFLICT and data.get("field") == "rating":
        rating = data["theirs"]
        library._store(conn, pid, song, rating, rating is not None and rating >= threshold, now, act)
    elif item["kind"] == OPEN_MATCH:
        values = data.get("values") or {}
        state = library._state(conn, pid, song["id"])
        rating = values.get("rating") or (threshold if values.get("loved") else None)
        if rating is not None and state["rating"] is None:
            library._store(conn, pid, song, rating, rating >= threshold, now, act)
        if values.get("added_at") and (state["added_at"] is None or values["added_at"] < state["added_at"]):
            conn.execute(
                "UPDATE profile_songs SET added_at = ?, added_source = 'import' WHERE profile_id = ? AND song_id = ?",
                (values["added_at"], pid, song["id"]),
            )
        # The file's own ids now point to this song, so the next import finds it at once
        for kind, ids in (data.get("ids") or {}).items():
            db_kind = _ID_KINDS.get(kind, f"id:{kind}")
            for value in ids:
                conn.execute(
                    "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
                    (db_kind, normalize_isrc(value) if kind == "isrc" else value, song["id"]),
                )
