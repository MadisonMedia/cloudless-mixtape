"""Songs, how they are recognised, and their ratings.

All methods block on the database. Call them from a worker thread.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
import json
import sqlite3
import time
from typing import Any

from .database import Database
from .models import (
    RATING_MAX,
    RATING_MODE_HEART,
    RATING_MODE_STARS,
    RATING_STEP,
    SOURCE_BACKEND,
    SOURCE_IMPORT,
    SOURCE_SEEN,
    BackendTrack,
    Candidate,
    FavoritePush,
    LibraryStats,
    UpsertResult,
)
from .normalize import album_key, artist_key, artists_compatible, normalize_isrc, title_key

SETTING_RATING_MODE = "rating_mode"
SETTING_FAVORITE_THRESHOLD = "favorite_threshold"
SETTING_SYNC_RUN = "sync_run"
SETTING_LAST_SYNC = "last_sync"
SETTING_HALF_STARS = "half_stars"

DEFAULT_FAVORITE_THRESHOLD = 80  # four stars
DURATION_TOLERANCE = 2  # seconds

KIND_ISRC = "isrc"
KIND_MBID = "mbid"
KIND_PROVIDER = "id:"  # followed by the provider domain

ORIGIN_USER = "user"
ORIGIN_BACKEND = "backend"
ORIGIN_MODE = "mode"

# providers whose ids are not stable catalog ids
_UNSTABLE_PROVIDERS = {"library", "builtin", "database"}


class Library:
    """The songs Mixtape knows, in and outside the backend's library."""

    def __init__(self, db: Database, backend: str = "music_assistant", clock: Callable[[], float] = time.time) -> None:
        self.db = db
        self.backend = backend
        self._clock = clock

    # ------------------------------------------------------------------ settings

    def get_setting(self, key: str, default: Any = None) -> Any:
        with self.db.lock:
            row = self.db.conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
        return default if row is None else json.loads(row["value"])

    def set_setting(self, key: str, value: Any) -> None:
        with self.db.transaction() as conn:
            conn.execute(
                "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
                (key, json.dumps(value)),
            )

    @property
    def rating_mode(self) -> str:
        mode = self.get_setting(SETTING_RATING_MODE, RATING_MODE_HEART)
        return mode if mode in (RATING_MODE_HEART, RATING_MODE_STARS) else RATING_MODE_HEART

    @property
    def favorite_threshold(self) -> int:
        value = self.get_setting(SETTING_FAVORITE_THRESHOLD, DEFAULT_FAVORITE_THRESHOLD)
        return value if value in (80, 100) else DEFAULT_FAVORITE_THRESHOLD

    # ---------------------------------------------------------------------- sync

    def begin_sync(self) -> int:
        """Start a full comparison with the backend. Returns the number of this run."""
        run = int(self.get_setting(SETTING_SYNC_RUN, 0)) + 1
        self.set_setting(SETTING_SYNC_RUN, run)
        return run

    def upsert_tracks(self, tracks: Iterable[BackendTrack], run: int | None = None) -> list[UpsertResult]:
        """Take over tracks the backend reports, all in one transaction."""
        with self.db.transaction() as conn:
            if run is None:
                run = int(self.get_setting(SETTING_SYNC_RUN, 0))
            threshold = self.favorite_threshold
            return [self._upsert(conn, track, run, threshold) for track in tracks]

    def upsert_track(self, track: BackendTrack, run: int | None = None) -> UpsertResult:
        return self.upsert_tracks([track], run)[0]

    def finish_sync(self, run: int) -> int:
        """End a full comparison: what the backend no longer listed leaves the library.

        The songs stay, with their ratings and dates. Returns how many entries left.
        """
        with self.db.transaction() as conn:
            gone = conn.execute(
                "UPDATE backend_items SET present = 0 WHERE backend = ? AND present = 1 AND sync_run != ?",
                (self.backend, run),
            ).rowcount
            self._refresh_in_library(conn)
            self.set_setting(SETTING_LAST_SYNC, int(self._clock()))
            return gone

    def remove_item(self, item_id: str) -> None:
        """The backend dropped one entry from its library."""
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE backend_items SET present = 0 WHERE backend = ? AND item_id = ?", (self.backend, str(item_id))
            )
            self._refresh_in_library(conn)

    def _upsert(self, conn: sqlite3.Connection, track: BackendTrack, run: int, threshold: int) -> UpsertResult:
        now = int(self._clock())
        item_id = str(track.item_id)
        tkey, akey, alkey = title_key(track.title), artist_key(track.artists), album_key(track.album)
        identifiers = _identifiers(track)

        item = conn.execute(
            "SELECT * FROM backend_items WHERE backend = ? AND item_id = ?", (self.backend, item_id)
        ).fetchone()
        song = None
        if item is not None:
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (item["song_id"],)).fetchone()
            if song is None or not self._still_same(conn, song, tkey, akey, identifiers):
                # The backend was rebuilt and gave this id to another track
                conn.execute("DELETE FROM backend_items WHERE backend = ? AND item_id = ?", (self.backend, item_id))
                item = song = None

        result = UpsertResult(song_id=0)
        if song is None:
            song = self._match(conn, track, tkey, akey, alkey, identifiers)
            if song is None:
                cursor = conn.execute(
                    "INSERT INTO songs (title, title_key, artist_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
                    (track.title, tkey, akey, now, now),
                )
                song = conn.execute("SELECT * FROM songs WHERE id = ?", (cursor.lastrowid,)).fetchone()
                result.created = True
            else:
                result.linked = not song["in_library"]
        song_id = result.song_id = song["id"]

        added_at, added_source = song["added_at"], song["added_source"]
        if added_at is None:
            # The backend's own date is the best there is for a song seen for the first time
            added_at = min(track.added_at, now) if track.added_at else now
            added_source = SOURCE_BACKEND if track.added_at else SOURCE_SEEN
        released, released_source = song["released"], song["released_source"]
        if track.released and released_source in (None, SOURCE_BACKEND):
            released, released_source = track.released, SOURCE_BACKEND

        conn.execute(
            """UPDATE songs SET title = ?, artists = ?, album = ?, version = ?, duration = ?, genres = ?,
               title_key = ?, artist_key = ?, album_key = ?, in_library = 1,
               added_at = ?, added_source = ?, released = ?, released_source = ?, updated_at = ?
               WHERE id = ?""",
            (
                track.title,
                json.dumps(track.artists, ensure_ascii=False),
                track.album,
                track.version,
                int(track.duration or 0),
                json.dumps(sorted(track.genres), ensure_ascii=False),
                tkey,
                akey,
                alkey,
                added_at,
                added_source,
                released,
                released_source,
                now,
                song_id,
            ),
        )
        conn.executemany(
            "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
            [(kind, value, song_id) for kind, value in identifiers],
        )

        # Favorites: who changed since the last look?
        ours = bool(song["favorite"])
        theirs = bool(track.favorite)
        seen = None if item is None or item["favorite_seen"] is None else bool(item["favorite_seen"])
        push_here = False
        # A report from before we told the backend our favorite must not undo it
        stale = item is not None and item["push_run"] is not None and item["push_run"] >= run and seen is not None
        if stale and theirs != seen:
            seen_now = seen
        elif seen is None:
            # First look at this entry, e.g. after the backend was rebuilt: a favorite on either side counts
            if theirs and not ours:
                self._apply_favorite(conn, song, True, now, ORIGIN_BACKEND, threshold)
            push_here = ours and not theirs
            seen_now = ours or theirs
        elif theirs != seen:
            if theirs != ours:
                self._apply_favorite(conn, song, theirs, now, ORIGIN_BACKEND, threshold)
            seen_now = theirs
        else:
            push_here = ours != theirs
            seen_now = ours
        if push_here:
            result.pushes.append(FavoritePush(item_id, ours))

        conn.execute(
            """INSERT INTO backend_items (backend, item_id, song_id, uri, favorite_seen, push_run, present, sync_run)
               VALUES (?, ?, ?, ?, ?, ?, 1, ?)
               ON CONFLICT (backend, item_id) DO UPDATE SET song_id = excluded.song_id, uri = excluded.uri,
               favorite_seen = excluded.favorite_seen, push_run = excluded.push_run, present = 1,
               sync_run = excluded.sync_run""",
            (
                self.backend,
                item_id,
                song_id,
                track.uri,
                int(seen_now),
                run if push_here or (stale and theirs != seen) else None,
                run,
            ),
        )
        # Other entries of the same song follow
        result.pushes.extend(self._pushes(conn, song_id, exclude=item_id))
        return result

    def _still_same(
        self, conn: sqlite3.Connection, song: sqlite3.Row, tkey: str, akey: str, identifiers: list[tuple[str, str]]
    ) -> bool:
        """Whether a known backend entry still means the song it was bound to."""
        if song["title_key"] == tkey and artists_compatible(song["artist_key"], akey):
            return True
        return self._by_identifiers(conn, identifiers) == song["id"]

    def _by_identifiers(self, conn: sqlite3.Connection, identifiers: list[tuple[str, str]]) -> int | None:
        for kind, value in identifiers:
            row = conn.execute("SELECT song_id FROM identifiers WHERE kind = ? AND value = ?", (kind, value)).fetchone()
            if row is not None:
                return int(row["song_id"])
        return None

    def _match(
        self,
        conn: sqlite3.Connection,
        track: BackendTrack,
        tkey: str,
        akey: str,
        alkey: str,
        identifiers: list[tuple[str, str]],
    ) -> sqlite3.Row | None:
        """Find the song a new backend entry belongs to."""
        # 1 and 2: catalog ids, ISRC, MusicBrainz
        song_id = self._by_identifiers(conn, identifiers)
        if song_id is not None:
            return conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        # 3: by name, only among songs that are not in the library right now
        if not tkey or not akey:
            return None
        candidates = [
            row
            for row in conn.execute("SELECT * FROM songs WHERE title_key = ? AND in_library = 0", (tkey,))
            if artists_compatible(row["artist_key"], akey) and _durations_match(row["duration"], track.duration)
        ]
        if len(candidates) > 1 and alkey:
            candidates = [row for row in candidates if row["album_key"] == alkey]
        return candidates[0] if len(candidates) == 1 else None

    def _refresh_in_library(self, conn: sqlite3.Connection) -> None:
        present = "EXISTS (SELECT 1 FROM backend_items b WHERE b.song_id = songs.id AND b.present = 1)"
        conn.execute(f"UPDATE songs SET in_library = {present} WHERE in_library != {present}")

    # ------------------------------------------------------------------- ratings

    def set_rating(self, song_id: int, rating: int | None, origin: str = ORIGIN_USER) -> list[FavoritePush]:
        """Rate a song up to 100, or clear the rating with None. Zero clears it too.

        Heart and stars always agree, whatever the rating mode shows: the favorite follows the rating,
        so clearing it also clears the heart. Returns what the backend must be told.
        """
        if rating is not None:
            rating = min(RATING_MAX, int(rating))
            if rating <= 0:
                rating = None
        now = int(self._clock())
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            favorite = rating is not None and rating >= self.favorite_threshold
            self._store(conn, song, rating, favorite, now, origin)
            return self._pushes(conn, song_id)

    def set_favorite(self, song_id: int, favorite: bool, origin: str = ORIGIN_USER) -> list[FavoritePush]:
        """Set or clear the heart. The stars follow, in both rating modes."""
        now = int(self._clock())
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            self._apply_favorite(conn, song, bool(favorite), now, origin, self.favorite_threshold)
            return self._pushes(conn, song_id)

    def favorite_push_failed(self, push: FavoritePush) -> None:
        """The backend did not take a favorite. The next comparison tries again."""
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE backend_items SET favorite_seen = ?, push_run = NULL WHERE backend = ? AND item_id = ?",
                (int(not push.favorite), self.backend, push.item_id),
            )

    def _apply_favorite(
        self,
        conn: sqlite3.Connection,
        song: sqlite3.Row,
        favorite: bool,
        now: int,
        origin: str,
        threshold: int,
    ) -> None:
        """A heart lifts the stars to the threshold, taking it away drops them just below."""
        self._store(conn, song, _stars_for_heart(song["rating"], favorite, threshold), favorite, now, origin)

    def _store(
        self, conn: sqlite3.Connection, song: sqlite3.Row, rating: int | None, favorite: bool, now: int, origin: str
    ) -> None:
        rating_changed = rating != song["rating"]
        favorite_changed = favorite != bool(song["favorite"])
        if not rating_changed and not favorite_changed:
            return
        conn.execute(
            "UPDATE songs SET rating = ?, rating_at = ?, favorite = ?, favorite_at = ?, updated_at = ? WHERE id = ?",
            (
                rating,
                now if rating_changed else song["rating_at"],
                int(favorite),
                now if favorite_changed else song["favorite_at"],
                now,
                song["id"],
            ),
        )
        conn.execute(
            "INSERT INTO rating_history (song_id, at, rating, favorite, origin) VALUES (?, ?, ?, ?, ?)",
            (song["id"], now, rating, int(favorite), origin),
        )

    def _pushes(self, conn: sqlite3.Connection, song_id: int, exclude: str | None = None) -> list[FavoritePush]:
        """Backend entries of a song whose favorite differs from ours. They count as told."""
        favorite = conn.execute("SELECT favorite FROM songs WHERE id = ?", (song_id,)).fetchone()["favorite"]
        rows = conn.execute(
            """SELECT item_id FROM backend_items
               WHERE backend = ? AND song_id = ? AND present = 1 AND favorite_seen IS NOT NULL AND favorite_seen != ?""",
            (self.backend, song_id, favorite),
        ).fetchall()
        pushes = [FavoritePush(row["item_id"], bool(favorite)) for row in rows if row["item_id"] != exclude]
        run = int(self.get_setting(SETTING_SYNC_RUN, 0))
        conn.executemany(
            "UPDATE backend_items SET favorite_seen = ?, push_run = ? WHERE backend = ? AND item_id = ?",
            [(favorite, run, self.backend, push.item_id) for push in pushes],
        )
        return pushes

    def link(self, song_id: int, target_id: int) -> list[FavoritePush]:
        """Join a song that is not in the library with one that is: rating, heart, dates and plays move over.

        The target keeps what it has where the moved song knows nothing. Returns what the backend must be told.
        """
        if song_id == target_id:
            raise ValueError("A song cannot be linked to itself")
        now = int(self._clock())
        with self.db.transaction() as conn:
            source = self._require(conn, song_id)
            target = self._require(conn, target_id)
            if source["in_library"]:
                raise ValueError("Only a song outside the library can be linked")
            if not target["in_library"]:
                raise ValueError("Songs can only be linked to one in the library")
            rating, rating_at = target["rating"], target["rating_at"]
            if source["rating"] is not None and (rating is None or (source["rating_at"] or 0) > (rating_at or 0)):
                rating, rating_at = source["rating"], source["rating_at"]
            favorite = bool(source["favorite"]) or bool(target["favorite"])
            # Heart and stars stay in step: the newer rating leads, a heart without stars gets the threshold
            if rating is not None:
                favorite = rating >= self.favorite_threshold
            elif favorite:
                rating, rating_at = self.favorite_threshold, now
            added_at, added_source = target["added_at"], target["added_source"]
            if source["added_at"] is not None and (
                added_at is None
                or _SOURCE_RANK.get(source["added_source"], 0) > _SOURCE_RANK.get(added_source, 0)
                or (source["added_source"] == added_source and source["added_at"] < added_at)
            ):
                added_at, added_source = source["added_at"], source["added_source"]
            released, released_source = target["released"], target["released_source"]
            if not released and source["released"]:
                released, released_source = source["released"], source["released_source"]
            conn.execute(
                """UPDATE songs SET rating = ?, rating_at = ?, favorite = ?, favorite_at = ?, added_at = ?,
                   added_source = ?, released = ?, released_source = ?, updated_at = ? WHERE id = ?""",
                (
                    rating,
                    rating_at,
                    int(favorite),
                    now if favorite != bool(target["favorite"]) else target["favorite_at"],
                    added_at,
                    added_source,
                    released,
                    released_source,
                    now,
                    target_id,
                ),
            )
            for table in ("identifiers", "plays", "rating_history", "backend_items"):
                conn.execute(f"UPDATE {table} SET song_id = ? WHERE song_id = ?", (target_id, song_id))
            conn.execute(
                "INSERT INTO rating_history (song_id, at, rating, favorite, origin) VALUES (?, ?, ?, ?, ?)",
                (target_id, now, rating, int(favorite), ORIGIN_USER),
            )
            conn.execute("DELETE FROM songs WHERE id = ?", (song_id,))
            return self._pushes(conn, target_id)

    def _require(self, conn: sqlite3.Connection, song_id: int) -> sqlite3.Row:
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        if song is None:
            raise KeyError(f"Unknown song {song_id}")
        return song

    # -------------------------------------------------------------------- lookup

    def get_song(self, song_id: int) -> dict[str, Any] | None:
        with self.db.lock:
            row = self.db.conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        return None if row is None else _song_dict(row)

    def song_for_uri(self, uri: str) -> int | None:
        """The song behind a backend URI such as library://track/12 or apple_music://track/abc."""
        provider, _, rest = (uri or "").partition("://")
        media_type, _, item_id = rest.partition("/")
        if not provider or media_type != "track" or not item_id:
            return None
        with self.db.lock:
            if provider == "library":
                row = self.db.conn.execute(
                    "SELECT song_id FROM backend_items WHERE backend = ? AND item_id = ?", (self.backend, item_id)
                ).fetchone()
            else:
                row = self.db.conn.execute(
                    "SELECT song_id FROM identifiers WHERE kind = ? AND value = ?",
                    (KIND_PROVIDER + provider.split("--")[0], item_id),
                ).fetchone()
        return None if row is None else int(row["song_id"])

    def library_item_ids(self, song_id: int) -> list[str]:
        """The backend's library items of a song that are there now."""
        with self.db.lock:
            rows = self.db.conn.execute(
                "SELECT item_id FROM backend_items WHERE backend = ? AND song_id = ? AND present = 1 ORDER BY item_id",
                (self.backend, song_id),
            ).fetchall()
        return [str(row["item_id"]) for row in rows]

    def unlinked(self, limit: int = 200) -> list[dict[str, Any]]:
        """Songs with a rating, a heart or an import date that are not in the library."""
        with self.db.lock:
            rows = self.db.conn.execute(
                f"SELECT * FROM songs WHERE {_UNLINKED} ORDER BY artist_key, title_key LIMIT ?", (limit,)
            ).fetchall()
        return [_song_dict(row) for row in rows]

    def stats(self) -> LibraryStats:
        with self.db.lock:
            row = self.db.conn.execute(
                f"""SELECT COUNT(*) AS songs,
                    COALESCE(SUM(in_library), 0) AS in_library,
                    COALESCE(SUM(favorite), 0) AS favorites,
                    COALESCE(SUM(rating IS NOT NULL), 0) AS rated,
                    COALESCE(SUM({_UNLINKED}), 0) AS unlinked
                    FROM songs"""
            ).fetchone()
            plays = self.db.conn.execute("SELECT COUNT(*) FROM plays").fetchone()[0]
        return LibraryStats(row["songs"], row["in_library"], row["favorites"], row["rated"], row["unlinked"], plays)

    def song_for_track(self, track: BackendTrack, create: bool = False) -> int | None:
        """The song behind any track, also one outside the library.

        With `create`, an unknown track gets a song entry, so it can be rated.
        """
        if track.item_id:
            song_id = self.song_for_uri(f"library://track/{track.item_id}")
            if song_id is not None:
                return song_id
        tkey, akey, alkey = title_key(track.title), artist_key(track.artists), album_key(track.album)
        identifiers = _identifiers(track)
        now = int(self._clock())
        with self.db.transaction() as conn:
            song = self._match(conn, track, tkey, akey, alkey, identifiers)
            if song is None:
                if not create or not track.title:
                    return None
                cursor = conn.execute(
                    """INSERT INTO songs (title, artists, album, version, duration, genres, title_key, artist_key,
                       album_key, released, released_source, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        track.title,
                        json.dumps(track.artists, ensure_ascii=False),
                        track.album,
                        track.version,
                        int(track.duration or 0),
                        json.dumps(sorted(track.genres), ensure_ascii=False),
                        tkey,
                        akey,
                        alkey,
                        track.released,
                        SOURCE_BACKEND if track.released else None,
                        now,
                        now,
                    ),
                )
                song_id = int(cursor.lastrowid)
            else:
                song_id = int(song["id"])
            if create:
                conn.executemany(
                    "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
                    [(kind, value, song_id) for kind, value in identifiers],
                )
            return song_id

    def lookup(self, uris: Iterable[str]) -> dict[str, dict[str, Any]]:
        """Rating and heart for a list of backend URIs, for rows in a queue or a library view.

        A few queries for the whole list, however long it is.
        """
        by_item: dict[str, list[str]] = {}  # library item id -> URIs
        by_identifier: dict[tuple[str, str], list[str]] = {}  # (kind, value) -> URIs
        for uri in dict.fromkeys(uris):
            provider, _, rest = (uri or "").partition("://")
            media_type, _, item_id = rest.partition("/")
            if not provider or media_type != "track" or not item_id:
                continue
            if provider == "library":
                by_item.setdefault(item_id, []).append(uri)
            else:
                by_identifier.setdefault((KIND_PROVIDER + provider.split("--")[0], item_id), []).append(uri)

        songs: dict[str, int] = {}
        with self.db.lock:
            conn = self.db.conn
            for chunk in _chunks(list(by_item)):
                marks = ",".join("?" * len(chunk))
                for row in conn.execute(
                    f"SELECT item_id, song_id FROM backend_items WHERE backend = ? AND item_id IN ({marks})",
                    (self.backend, *chunk),
                ):
                    for uri in by_item[row["item_id"]]:
                        songs[uri] = row["song_id"]
            for kind in {kind for kind, _ in by_identifier}:
                for chunk in _chunks([value for other, value in by_identifier if other == kind]):
                    marks = ",".join("?" * len(chunk))
                    for row in conn.execute(
                        f"SELECT value, song_id FROM identifiers WHERE kind = ? AND value IN ({marks})",
                        (kind, *chunk),
                    ):
                        for uri in by_identifier[(kind, row["value"])]:
                            songs[uri] = row["song_id"]
            details: dict[int, Any] = {}
            for chunk in _chunks(list(set(songs.values()))):
                marks = ",".join("?" * len(chunk))
                for row in conn.execute(
                    f"SELECT id, rating, favorite, in_library FROM songs WHERE id IN ({marks})", chunk
                ):
                    details[row["id"]] = row
        found: dict[str, dict[str, Any]] = {}
        for uri, song_id in songs.items():
            row = details.get(song_id)
            if row is not None:
                found[uri] = {
                    "song_id": row["id"],
                    "rating": row["rating"],
                    "favorite": bool(row["favorite"]),
                    "in_library": bool(row["in_library"]),
                }
        return found

    # -------------------------------------------------------------- rating mode

    def rating_mode_changes(self, mode: str, threshold: int) -> int:
        """How many songs would get heart and stars brought into line. No rating is lost either way.

        Heart and stars agree in both modes, so this only finds what older versions left behind
        or what a new threshold puts on the other side.
        """
        with self.db.lock:
            return len(self._mismatches(self.db.conn, threshold, self.favorite_threshold))

    def set_rating_mode(self, mode: str, threshold: int) -> list[FavoritePush]:
        """Choose hearts or stars. The mode only changes what the card shows and how Rotation weighs.

        Songs whose heart and stars disagree are brought into line: if the heart changed last,
        the stars follow it, otherwise the heart follows the stars. With a new threshold the stars lead.
        Unrated favorites get the threshold.
        """
        mode = mode if mode in (RATING_MODE_HEART, RATING_MODE_STARS) else RATING_MODE_HEART
        threshold = threshold if threshold in (80, 100) else DEFAULT_FAVORITE_THRESHOLD
        now = int(self._clock())
        pushes: list[FavoritePush] = []
        with self.db.transaction() as conn:
            previous = self.favorite_threshold
            self.set_setting(SETTING_RATING_MODE, mode)
            self.set_setting(SETTING_FAVORITE_THRESHOLD, threshold)
            for song, rating, favorite in self._mismatches(conn, threshold, previous):
                self._store(conn, song, rating, favorite, now, ORIGIN_MODE)
                pushes.extend(self._pushes(conn, song["id"]))
        return pushes

    def _mismatches(
        self, conn: sqlite3.Connection, threshold: int, previous: int
    ) -> list[tuple[sqlite3.Row, int | None, bool]]:
        """Songs whose heart and stars disagree at this threshold, each with the rating and heart it gets."""
        rows = conn.execute(
            """SELECT * FROM songs WHERE (rating IS NOT NULL AND favorite != (rating >= ?))
               OR (rating IS NULL AND favorite = 1)""",
            (threshold,),
        ).fetchall()
        result: list[tuple[sqlite3.Row, int | None, bool]] = []
        for song in rows:
            favorite = bool(song["favorite"])
            rating = song["rating"]
            if rating is None:
                result.append((song, threshold, True))
                continue
            # Songs that agreed at the old threshold only moved because the threshold did: the stars lead
            agreed_before = favorite == (rating >= previous)
            heart_newer = (song["favorite_at"] or 0) > (song["rating_at"] or 0)
            if heart_newer and not (agreed_before and threshold != previous):
                result.append((song, _stars_for_heart(rating, favorite, threshold), favorite))
            else:
                result.append((song, rating, rating >= threshold))
        return result

    # ------------------------------------------------------------------ rotation

    def candidates(self) -> list[Candidate]:
        """All songs of the library with what Rotation needs to weigh them."""
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT s.id, s.artist_key, s.rating, s.favorite, s.added_at, s.released, s.genres,
                   (SELECT MIN(b.uri) FROM backend_items b INDEXED BY backend_items_song
                    WHERE b.song_id = s.id AND b.backend = ? AND b.present = 1) AS uri,
                   COALESCE(p.completed, 0) AS completed, p.last_played, COALESCE(p.skipped, 0) AS skipped
                   FROM songs s
                   LEFT JOIN (SELECT song_id, SUM(completed) AS completed, MAX(played_at) AS last_played,
                                     SUM(1 - completed) AS skipped
                              FROM plays GROUP BY song_id) p ON p.song_id = s.id
                   WHERE s.in_library = 1""",
                (self.backend,),
            ).fetchall()
        return [
            Candidate(
                row["id"],
                row["uri"],
                row["artist_key"],
                row["rating"],
                bool(row["favorite"]),
                row["added_at"],
                row["released"],
                json.loads(row["genres"]),
                row["completed"],
                row["last_played"],
                row["skipped"],
            )
            for row in rows
            if row["uri"]
        ]

    def recent_plays(self, limit: int) -> list[tuple[int, str]]:
        """The last played songs, newest first, as (song id, artist key)."""
        if limit <= 0:
            return []
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT p.song_id, s.artist_key FROM plays p JOIN songs s ON s.id = p.song_id
                   WHERE p.origin = 'live' ORDER BY p.played_at DESC, p.id DESC LIMIT ?""",
                (limit,),
            ).fetchall()
        return [(row["song_id"], row["artist_key"]) for row in rows]

    def plays_per_day(self, days: int = 30, default: float = 30.0) -> float:
        """How many songs a day were heard lately."""
        now = int(self._clock())
        with self.db.lock:
            row = self.db.conn.execute(
                "SELECT COUNT(*) AS plays, MIN(played_at) AS first FROM plays WHERE origin = 'live' AND played_at >= ?",
                (now - days * 86400,),
            ).fetchone()
        if not row["plays"] or row["first"] is None:
            return default
        span = max(1.0, (now - row["first"]) / 86400)
        return row["plays"] / span

    def statistics(self, top: int = 10) -> dict[str, Any]:
        """Numbers about the library and what was heard."""
        now = int(self._clock())
        month = now - 30 * 86400

        def songs(rows: Any) -> list[dict[str, Any]]:
            return [
                {
                    "song_id": row["id"],
                    "title": row["title"],
                    "artists": json.loads(row["artists"]),
                    "plays": row["plays"],
                    "last_played": row["last_played"],
                    "rating": row["rating"],
                    "favorite": bool(row["favorite"]),
                }
                for row in rows
            ]

        played = """SELECT s.id, s.title, s.artists, s.rating, s.favorite, COUNT(p.id) AS plays,
                    MAX(p.played_at) AS last_played FROM plays p JOIN songs s ON s.id = p.song_id
                    WHERE p.completed = 1 AND p.played_at >= ? GROUP BY s.id
                    ORDER BY plays DESC, last_played DESC LIMIT ?"""
        with self.db.lock:
            conn = self.db.conn
            totals = conn.execute(
                """SELECT COUNT(*) AS songs, COALESCE(SUM(rating IS NOT NULL), 0) AS rated,
                   COALESCE(SUM(favorite), 0) AS favorites FROM songs WHERE in_library = 1"""
            ).fetchone()
            heard = conn.execute(
                """SELECT COUNT(*) AS plays, COALESCE(SUM(completed), 0) AS completed,
                   COALESCE(SUM(seconds), 0) AS seconds, COUNT(DISTINCT song_id) AS songs FROM plays"""
            ).fetchone()
            ratings = {
                row["stars"]: row["songs"]
                for row in conn.execute(
                    """SELECT (rating + 10) / 20 AS stars, COUNT(*) AS songs FROM songs
                       WHERE in_library = 1 AND rating IS NOT NULL GROUP BY stars"""
                )
            }
            days = {
                row["day"]: row["plays"]
                for row in conn.execute(
                    """SELECT (? - played_at) / 86400 AS day, COUNT(*) AS plays FROM plays
                       WHERE played_at >= ? GROUP BY day""",
                    (now, now - 14 * 86400),
                )
            }
            top_month = songs(conn.execute(played, (month, top)))
            top_ever = songs(conn.execute(played, (0, top)))
            forgotten = songs(
                conn.execute(
                    """SELECT s.id, s.title, s.artists, s.rating, s.favorite, COUNT(p.id) AS plays,
                       MAX(p.played_at) AS last_played FROM songs s LEFT JOIN plays p ON p.song_id = s.id
                       WHERE s.in_library = 1 AND (s.favorite = 1 OR s.rating >= 80) GROUP BY s.id
                       HAVING plays > 0 ORDER BY last_played ASC LIMIT ?""",
                    (top,),
                )
            )
        return {
            "songs": totals["songs"],
            "rated": totals["rated"],
            "favorites": totals["favorites"],
            "plays": heard["plays"],
            "completed_plays": heard["completed"],
            "seconds": heard["seconds"],
            "songs_heard": heard["songs"],
            "ratings": [ratings.get(stars, 0) for stars in range(6)],
            "days": [days.get(day, 0) for day in range(13, -1, -1)],  # oldest first, today last
            "top_month": top_month,
            "top_ever": top_ever,
            "forgotten": forgotten,
        }

    def export_songs(self) -> list[dict[str, Any]]:
        """Every song with its ratings, dates, identifiers and play counts, for a file outside Mixtape."""
        with self.db.lock:
            conn = self.db.conn
            identifiers: dict[int, dict[str, list[str]]] = {}
            for row in conn.execute("SELECT song_id, kind, value FROM identifiers ORDER BY kind, value"):
                identifiers.setdefault(row["song_id"], {}).setdefault(row["kind"], []).append(row["value"])
            plays = {
                row["song_id"]: row
                for row in conn.execute(
                    "SELECT song_id, COUNT(*) AS plays, SUM(completed) AS completed, MAX(played_at) AS last_played"
                    " FROM plays GROUP BY song_id"
                )
            }
            songs = conn.execute("SELECT * FROM songs ORDER BY artists, title, id").fetchall()
        result = []
        for song in songs:
            played = plays.get(song["id"])
            result.append(
                {
                    "id": song["id"],
                    "title": song["title"],
                    "artists": json.loads(song["artists"]),
                    "album": song["album"],
                    "duration": song["duration"],
                    "in_library": bool(song["in_library"]),
                    "rating": song["rating"],
                    "rating_at": song["rating_at"],
                    "favorite": bool(song["favorite"]),
                    "favorite_at": song["favorite_at"],
                    "added_at": song["added_at"],
                    "released": song["released"],
                    "genres": json.loads(song["genres"]),
                    "identifiers": identifiers.get(song["id"], {}),
                    "plays": played["plays"] if played else 0,
                    "completed_plays": (played["completed"] or 0) if played else 0,
                    "last_played": played["last_played"] if played else None,
                }
            )
        return result

    def genres(self) -> list[str]:
        """All genres of the library."""
        with self.db.lock:
            rows = self.db.conn.execute("SELECT DISTINCT genres FROM songs WHERE in_library = 1").fetchall()
        return sorted({genre for row in rows for genre in json.loads(row["genres"])}, key=str.casefold)

    # ------------------------------------------------------------------- presets

    def presets(self) -> list[dict[str, Any]]:
        with self.db.lock:
            rows = self.db.conn.execute("SELECT * FROM presets ORDER BY position, id").fetchall()
        return [{"id": row["id"], "name": row["name"], "settings": json.loads(row["settings"])} for row in rows]

    def get_preset(self, preset: int | str) -> dict[str, Any] | None:
        """A preset by id or by name."""
        wanted = str(preset).strip().casefold()
        for entry in self.presets():
            if str(entry["id"]) == wanted or entry["name"].casefold() == wanted:
                return entry
        return None

    def save_preset(self, name: str, settings: dict[str, Any], preset_id: int | None = None) -> int:
        with self.db.transaction() as conn:
            if preset_id is not None:
                updated = conn.execute(
                    "UPDATE presets SET name = ?, settings = ? WHERE id = ?", (name, json.dumps(settings), preset_id)
                ).rowcount
                if updated:
                    return preset_id
            position = conn.execute("SELECT COALESCE(MAX(position), 0) + 1 FROM presets").fetchone()[0]
            cursor = conn.execute(
                "INSERT INTO presets (name, settings, position) VALUES (?, ?, ?)",
                (name, json.dumps(settings), position),
            )
            return int(cursor.lastrowid)

    def delete_preset(self, preset_id: int) -> None:
        with self.db.transaction() as conn:
            conn.execute("DELETE FROM presets WHERE id = ?", (preset_id,))

    # ------------------------------------------------------------------ sessions

    def sessions(self) -> list[dict[str, Any]]:
        with self.db.lock:
            rows = self.db.conn.execute("SELECT * FROM sessions").fetchall()
        return [
            {
                "queue_id": row["queue_id"],
                "settings": json.loads(row["settings"]),
                "preset_id": row["preset_id"],
                "auto_items": json.loads(row["auto_items"]),
                "autoplay_before": None if row["autoplay_before"] is None else bool(row["autoplay_before"]),
                "started_at": row["started_at"],
            }
            for row in rows
        ]

    def save_session(
        self,
        queue_id: str,
        settings: dict[str, Any],
        preset_id: int | None,
        auto_items: list[str],
        autoplay_before: bool | None,
    ) -> None:
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT INTO sessions (queue_id, settings, preset_id, auto_items, autoplay_before, started_at)
                   VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT (queue_id) DO UPDATE SET settings = excluded.settings, preset_id = excluded.preset_id,
                   auto_items = excluded.auto_items, autoplay_before = excluded.autoplay_before""",
                (
                    queue_id,
                    json.dumps(settings),
                    preset_id,
                    json.dumps(auto_items),
                    None if autoplay_before is None else int(autoplay_before),
                    int(self._clock()),
                ),
            )

    def delete_session(self, queue_id: str) -> None:
        with self.db.transaction() as conn:
            conn.execute("DELETE FROM sessions WHERE queue_id = ?", (queue_id,))

    @property
    def last_sync(self) -> int | None:
        return self.get_setting(SETTING_LAST_SYNC)

    # --------------------------------------------------------------------- plays

    def add_play(
        self, song_id: int, played_at: int, player: str, seconds: int, completed: bool, origin: str = "live"
    ) -> None:
        with self.db.transaction() as conn:
            conn.execute(
                "INSERT INTO plays (song_id, played_at, player, seconds, completed, origin) VALUES (?, ?, ?, ?, ?, ?)",
                (song_id, int(played_at), player, int(seconds), int(completed), origin),
            )


# Where an added date comes from, the better first
_SOURCE_RANK = {SOURCE_IMPORT: 3, SOURCE_BACKEND: 2, SOURCE_SEEN: 1}

_UNLINKED = "(in_library = 0 AND (rating IS NOT NULL OR favorite = 1 OR added_source = 'apple'))"


def _identifiers(track: BackendTrack) -> list[tuple[str, str]]:
    """Stable identifiers of a track, the most specific first."""
    found: list[tuple[str, str]] = []
    for domain, provider_id in track.provider_ids:
        if domain and provider_id and domain not in _UNSTABLE_PROVIDERS:
            found.append((KIND_PROVIDER + domain, str(provider_id)))
    found.extend((KIND_ISRC, isrc) for isrc in map(normalize_isrc, track.isrcs) if isrc)
    if track.mbid:
        found.append((KIND_MBID, track.mbid.lower()))
    return list(dict.fromkeys(found))


def _durations_match(known: int, reported: int) -> bool:
    if not known or not reported:
        return True
    return abs(int(known) - int(reported)) <= DURATION_TOLERANCE


def _song_dict(row: sqlite3.Row) -> dict[str, Any]:
    song = dict(row)
    song["artists"] = json.loads(song["artists"])
    song["genres"] = json.loads(song["genres"])
    song["in_library"] = bool(song["in_library"])
    song["favorite"] = bool(song["favorite"])
    return song


def _chunks(values: list[Any], size: int = 500) -> Iterable[list[Any]]:
    """Pieces small enough for one SQL statement."""
    for start in range(0, len(values), size):
        yield values[start : start + size]


def _stars_for_heart(rating: int | None, favorite: bool, threshold: int) -> int | None:
    """The rating that goes with a heart: at least the threshold with one, below it without."""
    if favorite and (rating is None or rating < threshold):
        return threshold
    if not favorite and rating is not None and rating >= threshold:
        return threshold - RATING_STEP
    return rating
