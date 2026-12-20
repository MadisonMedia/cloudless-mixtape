"""Finding songs in a service's catalog: for mirroring a library onto another service, and for songs that cannot play.

Mixtape asks Music Assistant to search a service for a song it lacks and picks the result that is
the same recording: the same ISRC, or the same title, artist and version within a few seconds. A
close but uncertain result goes to the open questions. Every search is remembered for a week, so a
song nobody has is not looked for again and again. Plain Python, no Home Assistant.
"""

from __future__ import annotations

import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import Actor, BackendTrack
from .modes import DIRECTION_MIRROR, OPEN_ACCOUNT_REMOVED, PUSH_ADD
from .normalize import (
    SAME_PERFORMANCE,
    artists_alike,
    compact_title,
    loose_artist_tokens,
    normalize_isrc,
    parse_version,
    similar,
    title_key,
)

if TYPE_CHECKING:
    from .library import Library

SURE_SECONDS = 3
UNSURE_SECONDS = 10
EXACT_SECONDS = 1  # the same length to the second
ALIKE = 0.85  # titles or names this alike differ only by their spelling
RECHECK = 7 * 86400  # a song not found is looked for again after a week
OPEN_CATALOG_MATCH = "catalog_match"
REASON_MIRROR = "mirror"
REASON_UNAVAILABLE = "unavailable"


def best_match(
    song: dict[str, Any], found: list[BackendTrack], provider: str, unnamed_version: bool = False
) -> tuple[BackendTrack | None, bool]:
    """The result that is the same recording as `song`, and whether that is sure. (None, False) if none fits.

    With `unnamed_version` the song comes from a file that may leave its version out (Apple writes "Heroes"
    for "Heroes - 2017 Remaster"): one result of the same length to the second is then sure as well.
    """
    isrcs = {normalize_isrc(value) for value in song.get("isrcs") or []}
    candidates = [track for track in found if any(p == provider for p, _ in track.provider_ids)]
    for track in candidates:
        if isrcs & {normalize_isrc(value) for value in track.isrcs}:
            return track, True
    base, kind, _ = parse_version(song["title"], song.get("version") or "")
    close: list[tuple[int, BackendTrack]] = []
    exact: list[BackendTrack] = []
    for track in candidates:
        their_base, their_kind, _ = parse_version(track.title, track.version or "")
        if their_base != base or not artists_alike(song["artists"], track.artists):
            continue
        if not song.get("duration") or not track.duration:
            close.append((UNSURE_SECONDS if their_kind != kind else SURE_SECONDS, track))
            continue
        gap = abs(int(song["duration"]) - int(track.duration))
        if gap <= UNSURE_SECONDS:
            close.append((gap if their_kind == kind else max(gap, SURE_SECONDS + 1), track))
        if gap <= EXACT_SECONDS and kind in SAME_PERFORMANCE and their_kind in SAME_PERFORMANCE:
            exact.append(track)
    if close:
        gap, track = min(close, key=lambda pair: pair[0])
        if gap <= SURE_SECONDS:
            return track, True
        if unnamed_version and exact:
            return exact[0], True  # several of the same length are one recording on several releases
    if unnamed_version:
        # A file's own spelling: "WeAre Young", "Sharpest Lives", "Eisblumen" for "Eisblume". The same
        # length to the second with a title and artist nearly the same is the song.
        alike = _written_alike(song, candidates, kind)
        if alike is not None:
            return alike, True
    if not close:
        return None, False
    return track, False


def _written_alike(song: dict[str, Any], candidates: list[BackendTrack], kind: str) -> BackendTrack | None:
    """A result of the same length that differs from the song only by its spelling, if there is one."""
    if not song.get("duration") or kind not in SAME_PERFORMANCE:
        return None
    titles = _spellings(song["title"], song.get("version") or "")
    artist = " ".join(sorted(loose_artist_tokens(song["artists"])))
    for track in candidates:
        if not track.duration or abs(int(song["duration"]) - int(track.duration)) > EXACT_SECONDS:
            continue
        if parse_version(track.title, track.version or "")[1] not in SAME_PERFORMANCE:
            continue
        theirs = _spellings(track.title, track.version or "")
        if max(similar(a, b) for a, b in zip(titles, theirs, strict=True)) < ALIKE:
            continue
        their_artist = " ".join(sorted(loose_artist_tokens(track.artists)))
        if artists_alike(song["artists"], track.artists) or similar(artist, their_artist) >= ALIKE:
            return track  # the first, as the service ranks them: several are one recording on several releases
    return None


def _spellings(title: str, version: str) -> tuple[str, str]:
    """A title without version markers, and without anything in brackets: "(Version 2017)" or "[Alternative
    Version]" name a version too, but not in words Mixtape knows."""
    return compact_title(title, version), title_key(title).replace(" ", "")


class LibraryCatalog:
    """The part of the library that looks for songs in catalogs. Mixed into `Library`."""

    def _excluded(self: Library, conn: sqlite3.Connection, account: str) -> set[int]:
        """Songs a service dropped that the profile was asked about and did not want back there."""
        found = set()
        for row in conn.execute("SELECT song_id, state, data FROM open_items WHERE kind = ?", (OPEN_ACCOUNT_REMOVED,)):
            data = json.loads(row["data"] or "{}")
            if data.get("account") != account:
                continue
            if row["state"] != "done" or data.get("answer") != "readd":
                found.add(int(row["song_id"]))
        return found

    def _recently_checked(self: Library, conn: sqlite3.Connection, provider: str, now: int) -> set[int]:
        return {
            int(row["song_id"])
            for row in conn.execute(
                "SELECT song_id FROM catalog_checks WHERE provider = ? AND checked_at > ?", (provider, now - RECHECK)
            )
        }

    def catalog_work(self: Library, limit: int = 60) -> list[dict[str, Any]]:
        """What to look for in catalogs now, at most `limit` searches.

        Mirrored accounts get every song of the library they lack: songs with an id at that service are
        queued at once, the others are searched. Songs that cannot play are searched at the profile's services.
        """
        from .modes import MODE_MIXTAPE

        now = int(self._clock())
        work: list[dict[str, Any]] = []
        with self.db.transaction() as conn:
            led = self._mixtape_led(conn)
            for pid in sorted(led):
                if self.library_mode(pid) != MODE_MIXTAPE:
                    continue
                library = sorted(self._in_library(conn, pid))
                for account, (direction, _removed) in self._directions(conn, pid).items():
                    if direction != DIRECTION_MIRROR:
                        continue
                    provider = account.split("--")[0]
                    there = {
                        int(r["song_id"])
                        for r in conn.execute("SELECT song_id FROM account_songs WHERE account = ?", (account,))
                    }
                    pending = {
                        int(r["song_id"])
                        for r in conn.execute("SELECT song_id FROM pending_pushes WHERE account = ?", (account,))
                    }
                    skip = there | pending | self._excluded(conn, account)
                    missing = [song_id for song_id in library if song_id not in skip]
                    ids = self._provider_ids(conn, missing, provider)
                    self._queue_pushes(conn, account, [s for s in missing if s in ids], PUSH_ADD, now)
                    checked = self._recently_checked(conn, provider, now)
                    for song_id in missing:
                        if song_id in ids or song_id in checked or len(work) >= limit:
                            continue
                        work.append({"song_id": song_id, "provider": provider, "account": account,
                                     "reason": REASON_MIRROR})  # fmt: skip
                if len(work) >= limit:
                    break
                sources = self._source_map(conn, pid, library)
                usable = self._usable_accounts(conn, pid)
                for song_id, (uri, _services) in sources.items():
                    if uri is not None or len(work) >= limit:
                        continue
                    for account in usable:
                        # Own files cannot be searched for more: Music Assistant holds all of them already
                        if account["files"] or song_id in self._recently_checked(conn, account["provider"], now):
                            continue
                        work.append({"song_id": song_id, "provider": account["provider"], "account": account["id"],
                                     "reason": REASON_UNAVAILABLE})  # fmt: skip
                        break
            for task in work:
                song = conn.execute("SELECT * FROM songs WHERE id = ?", (task["song_id"],)).fetchone()
                task.update(
                    title=song["title"],
                    version=song["version"],
                    artists=json.loads(song["artists"]),
                    duration=song["duration"],
                    isrcs=[
                        r["value"]
                        for r in conn.execute(
                            "SELECT value FROM identifiers WHERE song_id = ? AND kind = 'isrc'", (task["song_id"],)
                        )
                    ],
                )
        return work

    def _provider_ids(self: Library, conn: sqlite3.Connection, song_ids: list[int], provider: str) -> set[int]:
        found: set[int] = set()
        for start in range(0, len(song_ids), 500):
            chunk = song_ids[start : start + 500]
            found.update(
                int(r["song_id"])
                for r in conn.execute(
                    f"SELECT song_id FROM identifiers WHERE kind = ? AND song_id IN ({','.join('?' * len(chunk))})",
                    (f"id:{provider}", *chunk),
                )
            )
        return found

    def catalog_found(self: Library, task: dict[str, Any], track: BackendTrack | None, sure: bool) -> str:
        """Note what a search found: a sure match becomes the song's id at that service (and, for a mirror, a
        push); an unsure one a question. Returns "found", "asked" or "missing".
        """
        now = int(self._clock())
        song_id, provider = task["song_id"], task["provider"]
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT INTO catalog_checks (song_id, provider, checked_at, found) VALUES (?, ?, ?, ?)
                   ON CONFLICT (song_id, provider) DO UPDATE SET checked_at = excluded.checked_at,
                   found = excluded.found""",
                (song_id, provider, now, int(track is not None and sure)),
            )
            if track is None:
                return "missing"
            item_id = next((value for p, value in track.provider_ids if p == provider), "")
            if not item_id:
                return "missing"
            if not sure:
                return self._ask_catalog(conn, task, track, item_id, now)
            self._take_catalog_id(conn, song_id, provider, item_id, track.isrcs, task)
            return "found"

    def _ask_catalog(
        self: Library, conn: sqlite3.Connection, task: dict[str, Any], track: BackendTrack, item_id: str, now: int
    ) -> str:
        """Ask whether a track found at a service is the song. One question per song and service: a candidate
        answered with "another song" is not asked about again, and nothing more is asked once a person chose
        not to be asked. Returns "asked", or "missing" when there is nothing to ask.
        """
        song_id, provider = task["song_id"], task["provider"]
        data = {
            "provider": provider,
            "account": task.get("account"),
            "reason": task.get("reason"),
            "item_id": item_id,
            "title": track.title,
            "version": track.version,
            "artists": track.artists,
            "album": track.album,
            "duration": track.duration,
            "uri": f"{task.get('account') or provider}://track/{item_id}",
        }
        # The unique key cannot hold a question without a second song, so the earlier one is looked up here
        earlier = next(
            (
                row
                for row in conn.execute(
                    "SELECT id, state, data FROM open_items WHERE kind = ? AND song_id = ? ORDER BY id DESC",
                    (OPEN_CATALOG_MATCH, song_id),
                )
                if json.loads(row["data"] or "{}").get("provider") == provider
            ),
            None,
        )
        if earlier is not None:
            if earlier["state"] == "ignored":
                return "missing"
            if earlier["state"] == "done" and json.loads(earlier["data"] or "{}").get("item_id") == item_id:
                return "missing"
            conn.execute(
                "UPDATE open_items SET data = ?, state = 'open' WHERE id = ?", (json.dumps(data), earlier["id"])
            )
            return "asked"
        # The question belongs to whoever owns the account it was searched for
        owner = conn.execute("SELECT profile_id FROM accounts WHERE id = ?", (task.get("account"),)).fetchone()
        conn.execute(
            """INSERT INTO open_items (profile_id, kind, origin, song_id, other_id, data, created_at)
               VALUES (?, ?, 'catalog', ?, NULL, ?, ?)""",
            (
                (owner["profile_id"] if owner and owner["profile_id"] is not None else self.main_profile),
                OPEN_CATALOG_MATCH,
                song_id,
                json.dumps(data),
                now,
            ),
        )
        return "asked"

    def _take_catalog_id(
        self: Library,
        conn: sqlite3.Connection,
        song_id: int,
        provider: str,
        item_id: str,
        isrcs: list[str],
        task: dict[str, Any],
    ) -> None:
        from .library import CHANGE_LINK, _song_label

        conn.execute(
            "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
            (f"id:{provider}", item_id, song_id),
        )
        conn.executemany(
            "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES ('isrc', ?, ?)",
            [(normalize_isrc(value), song_id) for value in isrcs if value],
        )
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        self._log(
            conn,
            Actor(origin="sync"),
            CHANGE_LINK,
            f"song:{song_id}",
            _song_label(song) if song is not None else "",
            {"provider": provider},
            {"provider": provider, "item_id": item_id, "reason": task.get("reason")},
        )
        if task.get("reason") == REASON_MIRROR and task.get("account"):
            self._queue_pushes(conn, task["account"], [song_id], PUSH_ADD, int(self._clock()))

    def resolve_catalog_item(self: Library, conn: sqlite3.Connection, item: sqlite3.Row, action: str) -> None:
        """Answer "is this the same song at that service?": yes takes the id, no remembers the search."""
        data = json.loads(item["data"] or "{}")
        if action == "merge":
            self._take_catalog_id(conn, item["song_id"], data["provider"], data["item_id"], [], data)
        elif action != "apart":
            raise ValueError(action)
        conn.execute("UPDATE open_items SET state = 'done' WHERE id = ?", (item["id"],))
