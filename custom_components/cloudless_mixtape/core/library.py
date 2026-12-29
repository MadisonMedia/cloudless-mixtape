"""Songs, how they are recognised, and what each profile knows about them.

A song is the same for everybody: title, artists, identifiers, the backend's entries. What a
person adds, rates and plays belongs to a profile. The main profile is the one whose account the
backend's library is: its library and hearts are kept in step with the backend, those of other
profiles live in Mixtape only. Every lasting change is written into the change log.

All methods block on the database. Call them from a worker thread.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from datetime import UTC, datetime
import json
import random
import re
import sqlite3
import time
from typing import Any
from urllib.parse import quote, unquote

from . import importer
from .catalog import OPEN_CATALOG_MATCH, LibraryCatalog
from .database import Database
from .models import (
    ORIGIN_SYNC,
    ORIGIN_SYSTEM,
    ORIGIN_UNDO,
    RATING_MAX,
    RATING_MODE_HEART,
    RATING_MODE_STARS,
    RATING_STEP,
    SOURCE_BACKEND,
    SOURCE_IMPORT,
    SOURCE_SEEN,
    Actor,
    BackendAlbum,
    BackendTrack,
    Candidate,
    FavoritePush,
    LibraryStats,
    UpsertResult,
)
from .modes import (
    MODE_MIXTAPE,
    OPEN_ACCOUNT_REMOVED,
    REASON_MIXTAPE_LIBRARY,
    REASON_OLD_LIBRARY,
    SETTING_LIBRARY_MODE,
    LibraryModes,
    is_file_provider,
)
from .normalize import (
    SAME_PERFORMANCE,
    VERSION_KINDS,
    VERSION_ORIGINAL,
    album_key,
    artist_key,
    artists_alike,
    artists_compatible,
    compact_title,
    groups_at,
    normalize_isrc,
    parse_version,
    search_words,
    spelled_key,
    title_group,
    title_key,
    without_track_number,
)
from .playlists import LibraryPlaylists
from .sources import LibrarySources

SETTING_RATING_MODE = "rating_mode"
SETTING_FAVORITE_THRESHOLD = "favorite_threshold"
SETTING_SYNC_RUN = "sync_run"
SETTING_LAST_SYNC = "last_sync"
SETTING_HALF_STARS = "half_stars"
SETTING_MAIN_PROFILE = "main_profile"
SETTING_PRESETS_SEEDED = "presets_seeded"
SETTING_GROUPING = "grouping"
GROUP_NONE = "none"
GROUP_EDITS = "edits"
GROUP_ALL = "all"

DEFAULT_FAVORITE_THRESHOLD = 80  # four stars
FAVORITE_THRESHOLDS = (60, 80, 100)  # a heart from three, four or five stars
DURATION_TOLERANCE = 2  # seconds

KIND_ISRC = "isrc"
KIND_MBID = "mbid"
KIND_PROVIDER = "id:"  # followed by the provider domain

# What a change log entry is about
CHANGE_RATING = "rating"
CHANGE_LIBRARY = "library"
CHANGE_PRESET = "preset"
CHANGE_LINK = "link"
CHANGE_SETTING = "setting"
CHANGE_PROFILE = "profile"
CHANGE_PLAYLIST = "playlist"
CHANGE_UNDO = "undo"  # a taking back, with what it did as its parts
CHANGE_TAG = "tag"

# Two reports of a song on one player that started this close together are one listen
SAME_LISTEN = 60

# How lists of a library can be sorted
SORT_NAME = "name"
SORT_ADDED = "added"
SORT_RELEASED = "released"
SORT_RATING = "rating"
SORTS = (SORT_NAME, SORT_ADDED, SORT_RELEASED, SORT_RATING)
CHANGE_PURGE = "purge"  # songs forgotten for good; cannot be taken back
CHANGE_CORRECTION = "correction"  # a person's own value for a field of a song
CORRECTABLE = ("title", "artists", "album", "genres", "released", "version_kind")
CHANGE_TITLE = "title"  # how a profile sees a title and its versions: rating, preferred version, blocked, rules

TAG_NAME_MAX = 40
TAG_COLORS = ("red", "orange", "yellow", "green", "teal", "blue", "purple", "pink", "brown", "grey")

# The list of former songs: what it shows and how it is sorted
FORMER_ALL = "all"
FORMER_REMOVED = "removed"  # songs that were in the library once
FORMER_NEVER = "never"  # songs that never were, but have a rating, a heart or a tag
FORMER_OLD_LIBRARY = REASON_OLD_LIBRARY  # left when Mixtape took over and started empty
FORMER_MIXTAPE_LIBRARY = REASON_MIXTAPE_LIBRARY  # kept from Mixtape's library when going back
FORMER_SORT_REMOVED = "removed"
FORMER_SORTS = ("removed", "added", "rating", "plays", "title")

PROFILE_SOURCE_HA = "ha"
PROFILE_NAME_MAX = 60

# providers whose ids are not stable catalog ids
_UNSTABLE_PROVIDERS = {"library", "builtin", "database"}

_SYNC = Actor(origin=ORIGIN_SYNC)

# What a search in the library compares with: the keys, and the names with Cyrillic in German spelling
_SEARCHED = "(s.title_key || ' ' || s.artist_key || ' ' || s.album_key)"
_SPELLED = "spelled(s.title || ' ' || s.artists || ' ' || s.album)"
_SAME_LENGTH = 2  # seconds two releases of one recording may differ
_MAYBE_SAME_LENGTH = 10  # up to this, a person is asked
OPEN_SAME_RECORDING = "same_recording"
RULE_DIFFERENT_RECORDING = "different_recording"
RULE_SAME_RECORDING = "same_recording"
RULE_OWN_TITLE = "own_title"
RULE_JOIN_TITLE = "join_title"

# Whether the backend entry `b` is in a library of {profile}: through one of its accounts, or, when
# it names no account, as the main profile's (bound as :main)
_OWNED_BY = """(
    (NOT EXISTS (SELECT 1 FROM item_accounts ia WHERE ia.backend = b.backend AND ia.item_id = b.item_id)
     AND {profile} = :main)
    OR EXISTS (SELECT 1 FROM item_accounts ia JOIN accounts a ON a.id = ia.account
               WHERE ia.backend = b.backend AND ia.item_id = b.item_id AND COALESCE(a.profile_id, :main) = {profile})
)"""


# A question whether two songs are one recording only matters once both are in the profile's library
_PAIR_IN_LIBRARY = f"""(open_items.kind != '{OPEN_SAME_RECORDING}' OR (
    EXISTS (SELECT 1 FROM profile_songs ps WHERE ps.profile_id = :pid AND ps.song_id = open_items.song_id
            AND ps.in_library = 1)
    AND EXISTS (SELECT 1 FROM profile_songs ps WHERE ps.profile_id = :pid AND ps.song_id = open_items.other_id
                AND ps.in_library = 1)))"""


class Library(LibraryModes, LibrarySources, LibraryCatalog, LibraryPlaylists):
    """The songs Mixtape knows, in and outside the backend's library, and the profiles that use them."""

    def __init__(self, db: Database, backend: str = "music_assistant", clock: Callable[[], float] = time.time) -> None:
        self.db = db
        self.backend = backend
        self._clock = clock
        self._main: int | None = None
        self._merge_parent: int | None = None  # the change entry merges of one run belong to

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

    def get_profile_setting(self, profile: int | None, key: str, default: Any = None) -> Any:
        with self.db.lock:
            row = self.db.conn.execute(
                "SELECT value FROM profile_settings WHERE profile_id = ? AND key = ?", (self._pid(profile), key)
            ).fetchone()
        return default if row is None else json.loads(row["value"])

    def set_profile_setting(self, profile: int | None, key: str, value: Any) -> None:
        with self.db.transaction() as conn:
            self._put_profile_setting(conn, self._pid(profile), key, value)

    def _put_profile_setting(self, conn: sqlite3.Connection, pid: int, key: str, value: Any) -> None:
        conn.execute(
            """INSERT INTO profile_settings (profile_id, key, value) VALUES (?, ?, ?)
               ON CONFLICT (profile_id, key) DO UPDATE SET value = excluded.value""",
            (pid, key, json.dumps(value)),
        )

    def rating_mode_for(self, profile: int | None = None) -> str:
        mode = self.get_profile_setting(profile, SETTING_RATING_MODE, RATING_MODE_HEART)
        return mode if mode in (RATING_MODE_HEART, RATING_MODE_STARS) else RATING_MODE_HEART

    def threshold_for(self, profile: int | None = None) -> int:
        value = self.get_profile_setting(profile, SETTING_FAVORITE_THRESHOLD, DEFAULT_FAVORITE_THRESHOLD)
        return value if value in FAVORITE_THRESHOLDS else DEFAULT_FAVORITE_THRESHOLD

    def half_stars_for(self, profile: int | None = None) -> bool:
        return bool(self.get_profile_setting(profile, SETTING_HALF_STARS, False))

    # ------------------------------------------------------------------ profiles

    @property
    def main_profile(self) -> int:
        """The profile whose account the backend's library is."""
        if self._main is None:
            self._main = int(self.get_setting(SETTING_MAIN_PROFILE, 1))
        return self._main

    def _pid(self, profile: int | None) -> int:
        return self.main_profile if profile is None else int(profile)

    def profiles(self) -> list[dict[str, Any]]:
        """Every profile with the Home Assistant users that act as it."""
        with self.db.lock:
            rows = self.db.conn.execute("SELECT * FROM profiles ORDER BY id").fetchall()
            users: dict[int, list[str]] = {}
            for row in self.db.conn.execute("SELECT user_id, profile_id FROM profile_users ORDER BY user_id"):
                users.setdefault(row["profile_id"], []).append(row["user_id"])
        main = self.main_profile
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "source": row["source"],
                "main": row["id"] == main,
                "users": users.get(row["id"], []),
            }
            for row in rows
        ]

    def profile_of_user(self, user_id: str) -> int | None:
        with self.db.lock:
            row = self.db.conn.execute("SELECT profile_id FROM profile_users WHERE user_id = ?", (user_id,)).fetchone()
        return None if row is None else int(row["profile_id"])

    def profile_exists(self, profile: int) -> bool:
        with self.db.lock:
            return self.db.conn.execute("SELECT 1 FROM profiles WHERE id = ?", (profile,)).fetchone() is not None

    def ensure_user_profile(self, user_id: str, name: str) -> tuple[int, bool]:
        """The profile of a Home Assistant user. A user seen for the first time gets one of their own.

        Returns the profile and whether it is new.
        """
        with self.db.transaction() as conn:
            row = conn.execute("SELECT profile_id FROM profile_users WHERE user_id = ?", (user_id,)).fetchone()
            if row is not None:
                return int(row["profile_id"]), False
            pid = self._insert_profile(conn, name)
            conn.execute("INSERT INTO profile_users (user_id, profile_id) VALUES (?, ?)", (user_id, pid))
            self._log(
                conn,
                Actor(pid, user_id, ORIGIN_SYSTEM),
                CHANGE_PROFILE,
                f"profile:{pid}",
                _clip(name),
                None,
                {"name": _clip(name), "users": [user_id]},
            )
            return pid, True

    def create_profile(self, name: str, actor: Actor | None = None) -> int:
        """A profile without anybody acting as it yet."""
        actor = actor or Actor()
        with self.db.transaction() as conn:
            pid = self._insert_profile(conn, name)
            self._log(conn, actor, CHANGE_PROFILE, f"profile:{pid}", _clip(name), None, {"name": _clip(name)}, pid=pid)
            return pid

    def _insert_profile(self, conn: sqlite3.Connection, name: str) -> int:
        cursor = conn.execute(
            "INSERT INTO profiles (name, source, created_at) VALUES (?, ?, ?)",
            (_clip(name), PROFILE_SOURCE_HA, int(self._clock())),
        )
        return int(cursor.lastrowid)

    def name_profile(self, profile: int, name: str, actor: Actor | None = None) -> None:
        name = _clip(name)
        with self.db.transaction() as conn:
            row = conn.execute("SELECT name FROM profiles WHERE id = ?", (profile,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown profile {profile}")
            if row["name"] == name:
                return
            conn.execute("UPDATE profiles SET name = ? WHERE id = ?", (name, profile))
            if actor is not None:
                self._log(
                    conn,
                    actor,
                    CHANGE_PROFILE,
                    f"profile:{profile}",
                    name,
                    {"name": row["name"]},
                    {"name": name},
                    pid=profile,
                )

    def assign_user(self, user_id: str, profile: int, actor: Actor | None = None) -> None:
        """Let a Home Assistant user act as a profile, e.g. the user of a shared screen as its owner."""
        actor = actor or Actor()
        with self.db.transaction() as conn:
            if conn.execute("SELECT 1 FROM profiles WHERE id = ?", (profile,)).fetchone() is None:
                raise KeyError(f"Unknown profile {profile}")
            row = conn.execute("SELECT profile_id FROM profile_users WHERE user_id = ?", (user_id,)).fetchone()
            before = None if row is None else int(row["profile_id"])
            if before == profile:
                return
            conn.execute(
                """INSERT INTO profile_users (user_id, profile_id) VALUES (?, ?)
                   ON CONFLICT (user_id) DO UPDATE SET profile_id = excluded.profile_id""",
                (user_id, profile),
            )
            self._log(
                conn,
                actor,
                CHANGE_PROFILE,
                f"user:{user_id}",
                user_id,
                {"profile": before},
                {"profile": profile},
                pid=profile,
            )

    def delete_profile(self, profile: int, actor: Actor | None = None) -> None:
        """Forget a profile with everything it knows. The main profile stays."""
        if profile == self.main_profile:
            raise ValueError("The main profile cannot be deleted")
        actor = actor or Actor()
        with self.db.transaction() as conn:
            row = conn.execute("SELECT name FROM profiles WHERE id = ?", (profile,)).fetchone()
            if row is None:
                raise KeyError(f"Unknown profile {profile}")
            counts = conn.execute(
                """SELECT COALESCE(SUM(in_library), 0) AS library, COALESCE(SUM(rating IS NOT NULL), 0) AS rated,
                   (SELECT COUNT(*) FROM plays WHERE profile_id = ?) AS plays
                   FROM profile_songs WHERE profile_id = ?""",
                (profile, profile),
            ).fetchone()
            conn.execute("DELETE FROM sessions WHERE profile_id = ?", (profile,))
            conn.execute("DELETE FROM profiles WHERE id = ?", (profile,))
            self._log(
                conn,
                actor,
                CHANGE_PROFILE,
                f"profile:{profile}",
                row["name"],
                {"name": row["name"], "library": counts["library"], "rated": counts["rated"], "plays": counts["plays"]},
                None,
                pid=profile,
            )

    def copy_library(self, source: int, target: int, favorites_only: bool = False, actor: Actor | None = None) -> int:
        """Take the songs of one profile's library into another's, without ratings. Returns how many came in."""
        actor = actor or Actor(target)
        now = int(self._clock())
        with self.db.transaction() as conn:
            condition = "s.favorite = 1" if favorites_only else "s.in_library = 1"
            songs = conn.execute(
                f"""SELECT songs.* FROM profile_songs s JOIN songs ON songs.id = s.song_id
                    LEFT JOIN profile_songs t ON t.song_id = s.song_id AND t.profile_id = ?
                    WHERE s.profile_id = ? AND {condition} AND COALESCE(t.in_library, 0) = 0
                    ORDER BY songs.id""",
                (target, source),
            ).fetchall()
            if not songs:
                return 0
            name = conn.execute("SELECT name FROM profiles WHERE id = ?", (source,)).fetchone()
            group = self._log(
                conn,
                actor,
                CHANGE_LIBRARY,
                f"profile:{target}",
                name["name"] if name else "",
                {"in_library": False, "songs": len(songs)},
                {"in_library": True, "songs": len(songs), "copied_from": source, "favorites_only": favorites_only},
                pid=target,
            )
            for song in songs:
                self._put_in_library(conn, target, song, True, now, actor, group)
            return len(songs)

    # ---------------------------------------------------------------- change log

    def record(
        self,
        actor: Actor,
        kind: str,
        subject: str,
        label: str,
        old: Any,
        new: Any,
        parent: int | None = None,
    ) -> int:
        """Write a change that happened outside the library, e.g. at the backend. Returns its entry."""
        with self.db.transaction() as conn:
            return self._log(conn, actor, kind, subject, label, old, new, parent)

    # ------------------------------------------------------------------ accounts

    def accounts(self) -> list[dict[str, Any]]:
        """The accounts at music services the backend has shown, with their owner and size."""
        main = self.main_profile
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT a.*, (SELECT COUNT(DISTINCT b.song_id) FROM item_accounts ia
                       JOIN backend_items b ON b.backend = ia.backend AND b.item_id = ia.item_id
                       WHERE ia.account = a.id AND b.present = 1) AS songs
                   FROM accounts a ORDER BY a.provider, a.name, a.id"""
            ).fetchall()
        return [
            {
                "id": row["id"],
                "provider": row["provider"],
                "name": row["name"],
                "profile_id": row["profile_id"] if row["profile_id"] is not None else main,
                "shared": bool(row["shared"]),
                "songs": row["songs"],
                "seen_at": row["seen_at"],
            }
            for row in rows
        ]

    def name_accounts(self, names: dict[str, str]) -> None:
        """Remember how the backend calls its accounts."""
        with self.db.transaction() as conn:
            conn.executemany(
                "UPDATE accounts SET name = ? WHERE id = ? AND name != ?",
                [(name, account, name) for account, name in names.items()],
            )

    def accounts_of(self, profile: int | None) -> list[str]:
        """The accounts whose libraries are a profile's."""
        pid = self._pid(profile)
        main = self.main_profile
        with self.db.lock:
            rows = self.db.conn.execute(
                "SELECT id FROM accounts WHERE COALESCE(profile_id, ?) = ? ORDER BY id", (main, pid)
            ).fetchall()
        return [row["id"] for row in rows]

    def assign_account(self, account: str, profile: int | None, actor: Actor | None = None) -> bool:
        """Give an account to a profile; None gives it back to the main profile. Returns whether that changed anything.

        The libraries follow at once: the account's songs move to the new owner, ratings stay where they are.
        """
        actor = actor or Actor()
        target = None if profile is None or profile == self.main_profile else self._pid(profile)
        with self.db.transaction() as conn:
            row = conn.execute("SELECT * FROM accounts WHERE id = ?", (account,)).fetchone()
            if row is None:
                raise KeyError(account)
            if target is not None and conn.execute("SELECT 1 FROM profiles WHERE id = ?", (target,)).fetchone() is None:
                raise KeyError(target)
            if row["profile_id"] == target:
                return False
            conn.execute("UPDATE accounts SET profile_id = ? WHERE id = ?", (target, account))
            self._rebuild_memberships(conn)
            main = self.main_profile
            self._log(
                conn,
                actor,
                "account",
                f"account:{account}",
                row["name"] or account,
                {"profile": row["profile_id"] if row["profile_id"] is not None else main},
                {"profile": target if target is not None else main},
                pid=self._pid(actor.profile_id),
            )
            return True

    def _rebuild_memberships(self, conn: sqlite3.Connection) -> None:
        """Bring every library that comes from accounts in line with who owns which account."""
        now = int(self._clock())
        conn.execute(
            f"""INSERT INTO profile_songs (profile_id, song_id, in_library, via_account, added_at, added_source)
                SELECT DISTINCT p.id, b.song_id, 1, 1, :now, :seen FROM backend_items b JOIN profiles p
                WHERE b.present = 1 AND {_OWNED_BY.format(profile="p.id")}
                AND NOT EXISTS (SELECT 1 FROM profile_settings ps WHERE ps.profile_id = p.id
                                AND ps.key = :mode_key AND ps.value = :led)
                ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1, via_account = 1, removed_at = NULL,
                removed_reason = NULL,
                added_at = COALESCE(profile_songs.added_at, excluded.added_at),
                added_source = COALESCE(profile_songs.added_source, excluded.added_source)""",
            {
                "now": now,
                "seen": SOURCE_SEEN,
                "main": self.main_profile,
                "mode_key": SETTING_LIBRARY_MODE,
                "led": json.dumps(MODE_MIXTAPE),
            },
        )
        self._refresh_in_library(conn)

    def _log(
        self,
        conn: sqlite3.Connection,
        actor: Actor,
        kind: str,
        subject: str,
        label: str,
        old: Any,
        new: Any,
        parent: int | None = None,
        pid: int | None = None,
    ) -> int:
        cursor = conn.execute(
            """INSERT INTO changes (at, user_id, profile_id, origin, kind, subject, label, old, new, parent_id)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                int(actor.at) if actor.at is not None else int(self._clock()),
                actor.user_id,
                pid if pid is not None else self._pid(actor.profile_id),
                actor.origin,
                kind,
                subject,
                label,
                None if old is None else json.dumps(old, ensure_ascii=False),
                None if new is None else json.dumps(new, ensure_ascii=False),
                parent,
            ),
        )
        return int(cursor.lastrowid)

    def changes(
        self,
        profile: int | None = None,
        since: int | None = None,
        until: int | None = None,
        kind: str | None = None,
        limit: int = 200,
        before_id: int | None = None,
        user_id: str | None = None,
        origin: str | None = None,
    ) -> list[dict[str, Any]]:
        """Entries of the change log, newest first. Parts of a bigger change are counted, not listed."""
        where = ["c.parent_id IS NULL"]
        args: list[Any] = []
        for condition, value in (
            ("c.profile_id = ?", profile),
            ("c.at >= ?", since),
            ("c.at < ?", until),
            ("c.kind = ?", kind),
            ("c.id < ?", before_id),
            ("c.user_id = ?", user_id),
            ("c.origin = ?", origin),
        ):
            if value is not None:
                where.append(condition)
                args.append(value)
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT c.*, (SELECT COUNT(*) FROM changes p WHERE p.parent_id = c.id) AS parts FROM changes c
                    WHERE {" AND ".join(where)} ORDER BY c.id DESC LIMIT ?""",
                (*args, limit),
            ).fetchall()
        return [_change_dict(row) for row in rows]

    def change_parts(self, change_id: int) -> list[dict[str, Any]]:
        with self.db.lock:
            rows = self.db.conn.execute(
                "SELECT c.*, 0 AS parts FROM changes c WHERE parent_id = ? ORDER BY id", (change_id,)
            ).fetchall()
        return [_change_dict(row) for row in rows]

    def last_change_id(self) -> int:
        """The newest entry in the change log, 0 for none."""
        with self.db.lock:
            row = self.db.conn.execute("SELECT MAX(id) FROM changes").fetchone()
        return int(row[0] or 0)

    def overtaken(self, since: int, at: int) -> list[int]:
        """Entries after `since` (top level) whose subject changed later than `at` before them.

        A change handed over late must not undo what happened meanwhile: the later change wins.
        """
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT DISTINCT COALESCE(n.parent_id, n.id) FROM changes n
                   WHERE n.id > ? AND EXISTS (
                       SELECT 1 FROM changes o
                       WHERE o.id <= ? AND o.kind = n.kind AND o.subject = n.subject
                         AND o.profile_id IS n.profile_id AND o.at > ? AND o.origin != 'undo')""",
                (since, since, at),
            ).fetchall()
        return [int(row[0]) for row in rows]

    def select_changes(
        self,
        *,
        ids: Iterable[int] | None = None,
        profile: int | None = None,
        user_id: str | None = None,
        origin: str | None = None,
        kind: str | None = None,
        since: int | None = None,
        until: int | None = None,
        limit: int = 20000,
    ) -> list[dict[str, Any]]:
        """Entries a taking back means, newest first. By id, or everything that matches.

        A change and the entry that took it back cancel out when both match; a change taken back by
        something that does not match is left alone.
        """
        where, args = ["c.parent_id IS NULL"], []
        if ids is not None:
            ids = list(ids)
            if not ids:
                return []
            where.append(f"c.id IN ({','.join('?' * len(ids))})")
            args.extend(ids)
        for condition, value in (
            ("c.profile_id = ?", profile),
            ("c.user_id = ?", user_id),
            ("c.origin = ?", origin),
            ("c.kind = ?", kind),
            ("c.at >= ?", since),
            ("c.at < ?", until),
        ):
            if value is not None:
                where.append(condition)
                args.append(value)
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT c.*, (SELECT COUNT(*) FROM changes p WHERE p.parent_id = c.id) AS parts FROM changes c
                    WHERE {" AND ".join(where)} ORDER BY c.id DESC LIMIT ?""",
                (*args, limit),
            ).fetchall()
        found = [_change_dict(row) for row in rows]
        chosen = {entry["id"] for entry in found}
        if ids is not None:
            return found
        return [
            entry
            for entry in found
            if not (entry["undone_by"] and entry["undone_by"] in chosen)
            and not (entry["undone_by"] is None and entry["kind"] == CHANGE_UNDO and _undid(found, entry["id"]))
            and entry["undone_by"] is None
        ]

    def undo(
        self,
        entries: list[dict[str, Any]],
        actor: Actor,
        force: bool = False,
        preview: bool = False,
        force_ids: Iterable[int] = (),
    ) -> dict[str, Any]:
        """Take changes back, newest first, as one entry in the change log that can be taken back too.

        A value that changed again since is a conflict: it stays, unless `force`, or unless its change
        is one of `force_ids` (the conflicts a person chose one by one). Changes that cannot be
        taken back (a link, a deleted profile) are named. What has to happen outside Mixtape, at the backend,
        comes back under "outside"; hearts for the backend under "pushes". With `preview` nothing changes.
        """
        actor = Actor(actor.profile_id, actor.user_id, ORIGIN_UNDO)
        now = int(self._clock())
        chosen = {int(change_id) for change_id in force_ids}
        result: dict[str, Any] = {
            "entries": len(entries),
            "steps": 0,
            "conflicts": [],
            "impossible": [],
            "outside": [],
            "pushes": [],
            "group": None,
        }
        with self.db.transaction() as conn:
            group = None
            if not preview and entries:
                group = self._log(
                    conn, actor, CHANGE_UNDO, "", "", None, {"entries": [entry["id"] for entry in entries]}
                )
                result["group"] = group
            state: dict[tuple[Any, ...], Any] = {}
            touched: set[int] = set()
            for entry in entries:
                if entry["undone_by"] is not None:
                    result["impossible"].append(_brief(entry, "undone"))
                    continue
                steps = self._steps(conn, entry)
                if steps is None:
                    result["impossible"].append(_brief(entry, "not_undoable"))
                    continue
                applied = 0
                for step in steps:
                    forced = force or step["id"] in chosen
                    outcome = self._undo_step(conn, step, state, actor, group, now, forced, preview, result)
                    if outcome == "applied":
                        applied += 1
                        if step["kind"] == CHANGE_RATING and step["profile_id"] == self.main_profile:
                            touched.add(int(step["subject"].split(":")[1]))
                result["steps"] += applied
                if not preview and applied:
                    conn.execute("UPDATE changes SET undone_by = ? WHERE id = ?", (group, entry["id"]))
                    if entry["kind"] == CHANGE_UNDO:
                        # What that entry took back counts again
                        conn.execute("UPDATE changes SET undone_by = NULL WHERE undone_by = ?", (entry["id"],))
            if not preview:
                for song_id in sorted(touched):
                    result["pushes"].extend(self._pushes(conn, song_id))
                if group is not None and not result["steps"]:
                    # Nothing was taken back: no entry for it
                    conn.execute("DELETE FROM changes WHERE id = ?", (group,))
                    result["group"] = None
                elif group is not None:
                    conn.execute("UPDATE changes SET label = ? WHERE id = ?", (str(result["steps"]), group))
        return result

    def _steps(self, conn: sqlite3.Connection, entry: dict[str, Any]) -> list[dict[str, Any]] | None:
        """The single changes an entry consists of, newest first; None if it cannot be taken back."""
        if entry["kind"] in (CHANGE_LINK, CHANGE_PURGE):
            return None
        if (
            entry["kind"] == CHANGE_PROFILE
            and entry["subject"].startswith("profile:")
            and (entry["old"] is None or entry["new"] is None)
        ):
            return None  # a profile that came or went
        if (
            entry["kind"] == CHANGE_PROFILE
            and entry["subject"].startswith("user:")
            and (entry["old"] or {}).get("profile") is None
        ):
            return None  # the user had no profile before
        parts = conn.execute(
            "SELECT c.*, 0 AS parts FROM changes c WHERE parent_id = ? ORDER BY id DESC", (entry["id"],)
        )
        steps = [_change_dict(row) for row in parts.fetchall()]
        if entry["kind"] == CHANGE_TAG and entry["subject"].startswith("tag:"):
            # A deleted tag comes back before its songs get it again
            return [entry, *steps]
        if entry["kind"] == CHANGE_SETTING or not steps:
            steps.append(entry)
        return steps

    def _undo_step(
        self,
        conn: sqlite3.Connection,
        step: dict[str, Any],
        state: dict[tuple[Any, ...], Any],
        actor: Actor,
        group: int | None,
        now: int,
        force: bool,
        preview: bool,
        result: dict[str, Any],
    ) -> str:
        """Take back one change. Returns applied, conflict or impossible."""
        kind, subject, pid = step["kind"], step["subject"], step["profile_id"]
        old, new = step["old"], step["new"] or {}
        act = Actor(pid, actor.user_id, actor.origin)

        def conflict(current: Any) -> str:
            result["conflicts"].append({**_brief(step, "changed_since"), "current": current})
            return "conflict"

        if kind == CHANGE_RATING and subject.startswith("song:"):
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (int(subject[5:]),)).fetchone()
            if song is None:
                result["impossible"].append(_brief(step, "gone"))
                return "impossible"
            key = ("rating", pid, song["id"])
            if key not in state:
                current = self._state(conn, pid, song["id"])
                state[key] = {"rating": current["rating"], "favorite": bool(current["favorite"])}
            target = old or {"rating": None, "favorite": False}
            if state[key] != {"rating": new.get("rating"), "favorite": bool(new.get("favorite"))} and not force:
                return conflict(state[key])
            state[key] = {"rating": target["rating"], "favorite": bool(target["favorite"])}
            if not preview:
                self._store(conn, pid, song, target["rating"], bool(target["favorite"]), now, act, group)
            return "applied"

        if kind == CHANGE_CORRECTION and subject.startswith("song:"):
            song_id = int(subject[5:])
            field = next(iter(new or old or {}), None)
            if field is None:
                return "impossible"
            key = ("correction", song_id, field)
            if key not in state:
                state[key] = self._corrections(conn, [song_id]).get(song_id, {}).get(field)
            if state[key] != new.get(field) and not force:
                return conflict({field: state[key]})
            target = (old or {}).get(field)
            state[key] = target
            if not preview:
                self._put_correction(conn, song_id, field, target, actor.user_id)
            return "applied"

        if kind == CHANGE_TITLE:
            key = ("title", pid, subject)
            if key not in state:
                state[key] = self._title_values(conn, pid, subject)
            fields = set((old or {}) | new)
            current = {field: state[key].get(field) for field in fields}
            if current != {field: new.get(field) for field in fields} and not force:
                return conflict(current)
            target = {field: (old or {}).get(field) for field in fields}
            state[key] = {**state[key], **target}
            if not preview:
                self._put_title_values(conn, pid, subject, target)
            return "applied"

        if kind == CHANGE_TAG and subject.startswith("song:"):
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (int(subject[5:]),)).fetchone()
            if song is None:
                result["impossible"].append(_brief(step, "gone"))
                return "impossible"
            key = ("tags", pid, song["id"])
            if key not in state:
                state[key] = self._song_tag_ids(conn, pid, song["id"])
            before, after = set((old or {}).get("tags") or []), set(new.get("tags") or [])
            delta = before ^ after
            current = state[key]
            if any((tag in current) != (tag in after) for tag in delta) and not force:
                return conflict({"tags": sorted(current)})
            target = (current - delta) | (before & delta)
            state[key] = target
            if not preview and target != current:
                names = self._tag_names(conn, pid)
                target &= set(names)
                self._put_tags(conn, pid, song, current, target, names, now, act, group)
                state[key] = target
            return "applied"

        if kind == CHANGE_TAG and subject.startswith("tag:"):
            tag_id = int(subject[4:])
            row = conn.execute("SELECT * FROM tags WHERE id = ?", (tag_id,)).fetchone()
            key = ("tag", tag_id)
            if key not in state:
                state[key] = None if row is None else _tag_values(row)
            expected = None if step["new"] is None else _tag_values(new)
            if state[key] != expected and not force:
                return conflict(state[key])
            target = None if old is None else _tag_values(old)
            owner = row["profile_id"] if row is not None else pid
            if target is None:
                # A tag that came: it goes again, unless songs carry it by now
                carrying = {
                    int(found[0]) for found in conn.execute("SELECT song_id FROM song_tags WHERE tag_id = ?", (tag_id,))
                }
                for other, tags in state.items():
                    if other[0] == "tags" and other[1] == pid:
                        (carrying.add if tag_id in tags else carrying.discard)(other[2])
                if carrying and not force:
                    return conflict({"songs": len(carrying)})
            elif conn.execute(
                "SELECT 1 FROM tags WHERE profile_id = ? AND name = ? COLLATE NOCASE AND id != ?",
                (owner, target["name"], tag_id),
            ).fetchone():
                result["impossible"].append(_brief(step, "name_taken"))
                return "impossible"
            state[key] = target
            if not preview:
                if target is None:
                    conn.execute("DELETE FROM tags WHERE id = ?", (tag_id,))
                elif row is None:
                    conn.execute(
                        """INSERT INTO tags (id, profile_id, name, color, shared, editable, created_at)
                           VALUES (?, ?, ?, ?, ?, ?, ?)""",
                        (
                            tag_id,
                            pid,
                            target["name"],
                            target["color"],
                            int(target["shared"]),
                            int(target["editable"]),
                            now,
                        ),
                    )
                else:
                    conn.execute(
                        "UPDATE tags SET name = ?, color = ?, shared = ?, editable = ? WHERE id = ?",
                        (target["name"], target["color"], int(target["shared"]), int(target["editable"]), tag_id),
                    )
                label = target["name"] if target else step["label"]
                self._log(conn, act, CHANGE_TAG, subject, label, step["new"], old, group, pid)
            return "applied"

        if kind == CHANGE_LIBRARY and subject.startswith("song:") and pid != self.main_profile:
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (int(subject[5:]),)).fetchone()
            if song is None:
                result["impossible"].append(_brief(step, "gone"))
                return "impossible"
            key = ("library", pid, song["id"])
            if key not in state:
                state[key] = bool(self._state(conn, pid, song["id"])["in_library"])
            if state[key] != bool(new.get("in_library")) and not force:
                return conflict({"in_library": state[key]})
            state[key] = bool((old or {}).get("in_library"))
            if not preview:
                self._put_in_library(conn, pid, song, state[key], now, act, group)
            return "applied"

        if kind == CHANGE_LIBRARY and pid == self.main_profile and (new.get("uri") or (old or {}).get("uri")):
            # The main library is the backend's: the manager adds or removes there
            back_in = bool((old or {}).get("in_library"))
            uri = (new.get("restore") or (old or {}).get("restore") or new.get("uri")) if back_in else new.get("uri")
            if not uri:
                result["impossible"].append(_brief(step, "not_undoable"))
                return "impossible"
            result["outside"].append({"action": "library_add" if back_in else "library_remove", "uri": uri})
            if not preview:
                self._log(conn, act, CHANGE_LIBRARY, subject, step["label"], new, old, group, pid)
            return "applied"

        if kind == CHANGE_PLAYLIST:
            if not new.get("playlist_id") or not new.get("uris"):
                result["impossible"].append(_brief(step, "not_undoable"))
                return "impossible"
            result["outside"].append(
                {"action": "playlist_remove", "playlist_id": new["playlist_id"], "uris": new["uris"]}
            )
            if not preview:
                self._log(conn, act, CHANGE_PLAYLIST, subject, step["label"], new, None, group, pid)
            return "applied"

        if kind == CHANGE_PRESET and subject.startswith("preset:"):
            preset_id = int(subject[7:])
            key = ("preset", preset_id)
            if key not in state:
                row = conn.execute("SELECT * FROM presets WHERE id = ?", (preset_id,)).fetchone()
                state[key] = None if row is None else {"name": row["name"], "settings": json.loads(row["settings"])}
            expected = None if step["new"] is None else {"name": new.get("name"), "settings": new.get("settings")}
            if state[key] != expected and not force:
                return conflict(state[key])
            state[key] = None if old is None else {"name": old["name"], "settings": old["settings"]}
            if not preview:
                if old is None:
                    conn.execute("DELETE FROM presets WHERE id = ?", (preset_id,))
                elif conn.execute("SELECT 1 FROM presets WHERE id = ?", (preset_id,)).fetchone() is None:
                    conn.execute(
                        "INSERT INTO presets (id, name, settings, position, profile_id) VALUES (?, ?, ?, ?, ?)",
                        (preset_id, old["name"], json.dumps(old["settings"]), old.get("position", 0), pid),
                    )
                else:
                    conn.execute(
                        "UPDATE presets SET name = ?, settings = ? WHERE id = ?",
                        (old["name"], json.dumps(old["settings"]), preset_id),
                    )
                self._log(conn, act, CHANGE_PRESET, subject, step["label"], step["new"], old, group, pid)
            return "applied"

        if kind == CHANGE_SETTING and subject == "setting:rating" and old:
            key = ("setting", pid)
            if key not in state:
                state[key] = {
                    "rating_mode": self.rating_mode_for(pid),
                    "favorite_threshold": self.threshold_for(pid),
                    "half_stars": self.half_stars_for(pid),
                }
            if any(state[key].get(name) != value for name, value in new.items()) and not force:
                return conflict({name: state[key].get(name) for name in new})
            state[key] = {**state[key], **old}
            if not preview:
                setting_keys = {
                    "rating_mode": SETTING_RATING_MODE,
                    "favorite_threshold": SETTING_FAVORITE_THRESHOLD,
                    "half_stars": SETTING_HALF_STARS,
                }
                for name, value in old.items():
                    if name in setting_keys:
                        self._put_profile_setting(conn, pid, setting_keys[name], value)
                self._log(conn, act, CHANGE_SETTING, subject, step["label"], new, old, group, pid)
            return "applied"

        if kind == CHANGE_PROFILE and subject.startswith("user:") and old and old.get("profile") is not None:
            user_id = subject[5:]
            key = ("user", user_id)
            if key not in state:
                row = conn.execute("SELECT profile_id FROM profile_users WHERE user_id = ?", (user_id,)).fetchone()
                state[key] = None if row is None else int(row["profile_id"])
            if state[key] != new.get("profile") and not force:
                return conflict({"profile": state[key]})
            if conn.execute("SELECT 1 FROM profiles WHERE id = ?", (old["profile"],)).fetchone() is None:
                result["impossible"].append(_brief(step, "gone"))
                return "impossible"
            state[key] = old["profile"]
            if not preview:
                conn.execute(
                    """INSERT INTO profile_users (user_id, profile_id) VALUES (?, ?)
                       ON CONFLICT (user_id) DO UPDATE SET profile_id = excluded.profile_id""",
                    (user_id, old["profile"]),
                )
                self._log(conn, act, CHANGE_PROFILE, subject, step["label"], new, old, group, old["profile"])
            return "applied"

        if kind == CHANGE_PROFILE and subject.startswith("profile:") and old and new and "name" in old:
            profile = int(subject[8:])
            row = conn.execute("SELECT name FROM profiles WHERE id = ?", (profile,)).fetchone()
            if row is None:
                result["impossible"].append(_brief(step, "gone"))
                return "impossible"
            key = ("profile_name", profile)
            state.setdefault(key, row["name"])
            if state[key] != new.get("name") and not force:
                return conflict({"name": state[key]})
            state[key] = old["name"]
            if not preview:
                conn.execute("UPDATE profiles SET name = ? WHERE id = ?", (old["name"], profile))
                self._log(conn, act, CHANGE_PROFILE, subject, old["name"], new, old, group, profile)
            return "applied"

        result["impossible"].append(_brief(step, "not_undoable"))
        return "impossible"

    def changes_by(self, user_id: str, profile: int, since: int) -> int:
        """How many changes a person made in a profile since a moment, for a notification."""
        with self.db.lock:
            return int(
                self.db.conn.execute(
                    """SELECT COUNT(*) FROM changes WHERE user_id = ? AND profile_id = ? AND at >= ?
                       AND parent_id IS NULL AND kind != 'undo'""",
                    (user_id, profile, since),
                ).fetchone()[0]
            )

    def prune_changes(self, before: int) -> int:
        """Forget change log entries older than a moment. Returns how many went."""
        with self.db.transaction() as conn:
            return conn.execute("DELETE FROM changes WHERE at < ? AND parent_id IS NULL", (before,)).rowcount

    # ---------------------------------------------------------------------- sync

    def begin_sync(self) -> int:
        """Start a full comparison with the backend. Returns the number of this run."""
        run = int(self.get_setting(SETTING_SYNC_RUN, 0)) + 1
        self.set_setting(SETTING_SYNC_RUN, run)
        return run

    def upsert_tracks(self, tracks: Iterable[BackendTrack], run: int | None = None) -> list[UpsertResult]:
        """Take over tracks the backend reports, all in one transaction. They are the main profile's library."""
        with self.db.transaction() as conn:
            if run is None:
                run = int(self.get_setting(SETTING_SYNC_RUN, 0))
            threshold = self.threshold_for(None)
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

        released, released_source = song["released"], song["released_source"]
        if track.released and released_source in (None, SOURCE_BACKEND):
            released, released_source = track.released, SOURCE_BACKEND

        if self._file_beside_service(conn, track, song_id, item_id):
            # An own file of a song a service has too: the service names it, so the name does not change
            # with every comparison; the file is one more source
            conn.execute(
                "UPDATE songs SET in_library = 1, image = COALESCE(image, ?), updated_at = ? WHERE id = ?",
                (track.image, now, song_id),
            )
            conn.executemany(
                "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
                [(kind, value, song_id) for kind, value in identifiers],
            )
        else:
            self._take_names(conn, track, song_id, tkey, akey, alkey, released, released_source, identifiers, now)
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        return self._upsert_rest(conn, track, item, song, item_id, run, threshold, now, result)

    def _file_beside_service(self, conn: sqlite3.Connection, track: BackendTrack, song_id: int, item_id: str) -> bool:
        """Whether a track is an own file of a song that a service's entry holds as well."""
        if not track.accounts or not all(is_file_provider(account.split("--")[0]) for account in track.accounts):
            return False
        for row in conn.execute(
            """SELECT ia.account FROM backend_items b JOIN item_accounts ia ON ia.backend = b.backend
               AND ia.item_id = b.item_id WHERE b.backend = ? AND b.song_id = ? AND b.present = 1 AND b.item_id != ?""",
            (self.backend, song_id, item_id),
        ):
            if not is_file_provider(row["account"].split("--")[0]):
                return True
        return False

    def _take_names(
        self,
        conn: sqlite3.Connection,
        track: BackendTrack,
        song_id: int,
        tkey: str,
        akey: str,
        alkey: str,
        released: str | None,
        released_source: str | None,
        identifiers: list[tuple[str, str]],
        now: int,
    ) -> None:
        """What a backend's entry says about a song: names, length, genres, its title and artists."""
        conn.execute(
            """UPDATE songs SET title = ?, artists = ?, album = ?, version = ?, duration = ?, genres = ?,
               title_key = ?, artist_key = ?, album_key = ?, in_library = 1,
               released = ?, released_source = ?, image = COALESCE(?, image), updated_at = ?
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
                released,
                released_source,
                track.image,
                now,
                song_id,
            ),
        )
        conn.executemany(
            "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
            [(kind, value, song_id) for kind, value in identifiers],
        )
        self._place_in_title(conn, song_id, track.title, track.version, track.artists, track.album, now)
        self._take_artists(conn, song_id, track)

    def _upsert_rest(
        self,
        conn: sqlite3.Connection,
        track: BackendTrack,
        item: sqlite3.Row | None,
        song: sqlite3.Row,
        item_id: str,
        run: int,
        threshold: int,
        now: int,
        result: UpsertResult,
    ) -> UpsertResult:
        """The libraries and favorites an entry of the backend means, and the entry itself."""
        song_id = song["id"]
        main = self.main_profile
        # Whose libraries the entry is in: the owners of its accounts, the main profile if it names none
        owners = self._take_accounts(conn, track.accounts, now)
        led = self._mixtape_led(conn)
        for pid in owners - led:
            state = self._state(conn, pid, song_id)
            added_at, added_source = state["added_at"], state["added_source"]
            if added_at is None:
                # The backend's own date is the best there is for a song seen for the first time
                added_at = min(track.added_at, now) if track.added_at else now
                added_source = SOURCE_BACKEND if track.added_at else SOURCE_SEEN
            conn.execute(
                """INSERT INTO profile_songs (profile_id, song_id, in_library, via_account, added_at, added_source)
                   VALUES (?, ?, 1, 1, ?, ?)
                   ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1, via_account = 1, removed_at = NULL,
                   removed_reason = NULL, added_at = excluded.added_at, added_source = excluded.added_source""",
                (pid, song_id, added_at, added_source),
            )

        # Favorites: who changed since the last look? The backend keeps one favorite per entry. It is
        # the main profile's when the main profile owns the entry, else that of its only owner.
        fav_pid = main if main in owners else (next(iter(owners)) if len(owners) == 1 else None)
        theirs = bool(track.favorite)
        seen = None if item is None or item["favorite_seen"] is None else bool(item["favorite_seen"])
        push_here = False
        # A report from before we told the backend our favorite must not undo it
        stale = item is not None and item["push_run"] is not None and item["push_run"] >= run and seen is not None
        if fav_pid is None:
            seen_now = theirs
        else:
            ours = bool(self._state(conn, fav_pid, song_id)["favorite"])
            fav_threshold = threshold if fav_pid == main else self.threshold_for(fav_pid)
            if stale and theirs != seen:
                seen_now = seen
            elif seen is None:
                # First look at this entry, e.g. after the backend was rebuilt: a favorite on either side counts
                if theirs and not ours:
                    self._apply_favorite(conn, fav_pid, song, True, now, _SYNC, fav_threshold)
                push_here = ours and not theirs
                seen_now = ours or theirs
            elif theirs != seen:
                if theirs != ours:
                    self._apply_favorite(conn, fav_pid, song, theirs, now, _SYNC, fav_threshold)
                seen_now = theirs
            else:
                push_here = ours != theirs
                seen_now = ours
            # Only the main profile's hearts go back to the backend for now
            if fav_pid != main:
                push_here = False
                seen_now = theirs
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
        conn.execute(
            "UPDATE backend_items SET album_item = ? WHERE backend = ? AND item_id = ?",
            (track.album_item, self.backend, item_id),
        )
        conn.execute("DELETE FROM item_accounts WHERE backend = ? AND item_id = ?", (self.backend, item_id))
        conn.executemany(
            "INSERT INTO item_accounts (backend, item_id, account) VALUES (?, ?, ?)",
            [(self.backend, item_id, account) for account in sorted(set(track.accounts))],
        )
        # Other entries of the same song follow
        result.pushes.extend(self._pushes(conn, song_id, exclude=item_id))
        return result

    # -------------------------------------------------------------------- titles

    def _place_in_title(
        self,
        conn: sqlite3.Connection,
        song_id: int,
        title: str,
        version: str,
        artists: list[str],
        album: str,
        now: int,
    ) -> int:
        """Find or make the title a song is a version of, and note which version it is. Returns the title."""
        fixed = self._corrections(conn, [song_id]).get(song_id, {})
        title = fixed.get("title", title)
        artists = fixed.get("artists", artists)
        akey, base, kind, label = title_group(title, version, artists, album)
        kind = fixed.get("version_kind", kind)
        row = conn.execute("SELECT id, name FROM titles WHERE artist_key = ? AND base_key = ?", (akey, base)).fetchone()
        if row is None:
            title_id = int(
                conn.execute(
                    "INSERT INTO titles (artist_key, base_key, name, created_at) VALUES (?, ?, ?, ?)",
                    (akey, base, title, now),
                ).lastrowid
            )
        else:
            title_id = int(row["id"])
            if kind == VERSION_ORIGINAL and row["name"] != title:
                # The original names the title
                conn.execute("UPDATE titles SET name = ? WHERE id = ?", (title, title_id))
        conn.execute(
            "UPDATE songs SET title_id = ?, version_kind = ?, version_label = ?, version_base = ? WHERE id = ?",
            (title_id, kind, label, base, song_id),
        )
        return title_id

    # ------------------------------------------------- titles as a profile sees them

    def view_title(self, conn: sqlite3.Connection, pid: int, song_id: int) -> int | None:
        """The title a song belongs to in a profile's view: its own rules first. A negative number: a title of its own."""
        rule = conn.execute(
            """SELECT r.kind, o.title_id FROM match_rules r LEFT JOIN songs o ON o.id = r.other_id
               WHERE r.profile_id = ? AND r.song_id = ? AND r.kind IN (?, ?) ORDER BY r.id DESC LIMIT 1""",
            (pid, song_id, RULE_OWN_TITLE, RULE_JOIN_TITLE),
        ).fetchone()
        if rule is not None:
            return -song_id if rule["kind"] == RULE_OWN_TITLE else rule["title_id"]
        row = conn.execute("SELECT title_id FROM songs WHERE id = ?", (song_id,)).fetchone()
        return row["title_id"] if row else None

    def _view_members(self, conn: sqlite3.Connection, pid: int, title_id: int | None, song_id: int) -> list[int]:
        """The songs of a title in a profile's view, its own rules applied."""
        if title_id is None or title_id < 0:
            return [song_id]
        moved = self._titles_for(conn, pid)
        rows = conn.execute("SELECT id FROM songs WHERE title_id = ?", (title_id,)).fetchall()
        members = [row["id"] for row in rows if moved.get(row["id"], title_id) == title_id]
        members += [other for other, target in moved.items() if target == title_id and other not in members]
        return members

    def title_info(self, song_id: int, profile: int | None = None) -> dict[str, Any]:
        """A title with all its versions as a profile sees it, for the info view and the version choice."""
        pid = self._pid(profile)
        level = self.grouping_for(pid)
        with self.db.lock:
            conn = self.db.conn
            self._require(conn, song_id)
            title_id = self.view_title(conn, pid, song_id)
            members = self._view_members(conn, pid, title_id, song_id)
            marks = ",".join("?" * len(members))
            rows = conn.execute(
                f"""SELECT s.*, ps.rating, COALESCE(ps.favorite, 0) AS favorite, COALESCE(ps.in_library, 0) AS lib,
                    COALESCE(ps.blocked, 0) AS blocked, ps.added_at, {_PLAY_URI} AS uri,
                    (SELECT COUNT(*) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ? AND p.completed = 1)
                        AS completed,
                    (SELECT COUNT(*) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ? AND p.completed = 0)
                        AS skipped,
                    (SELECT MAX(played_at) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ?) AS last_played
                    FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                    WHERE s.id IN ({marks}) ORDER BY s.version_kind != 'original', s.version_kind, s.duration, s.id""",
                (self.backend, pid, pid, pid, pid, *members),
            ).fetchall()
            title = None
            if title_id is not None and title_id > 0:
                title = conn.execute("SELECT * FROM titles WHERE id = ?", (title_id,)).fetchone()
            mine = (
                conn.execute(
                    "SELECT * FROM profile_titles WHERE profile_id = ? AND title_id = ?", (pid, title_id)
                ).fetchone()
                if title_id is not None and title_id > 0
                else None
            )
            sources = self._sources(conn, members)
            fixed = self._corrections(conn, members)
        first = next((row for row in rows if row["id"] == song_id), rows[0])
        title_rating = mine["rating"] if mine else None
        versions = []
        for row in rows:
            joins = row["id"] == song_id or groups_at(row["version_kind"], level)
            own = fixed.get(row["id"], {})
            versions.append(
                {
                    "song_id": row["id"],
                    "title": own.get("title", row["title"]),
                    "version": row["version"],
                    "version_kind": row["version_kind"],
                    "version_label": row["version_label"],
                    "artists": own.get("artists", json.loads(row["artists"])),
                    "album": own.get("album", row["album"]),
                    "genres": own.get("genres", json.loads(row["genres"])),
                    "corrections": own,
                    "source_values": {
                        "title": row["title"],
                        "artists": json.loads(row["artists"]),
                        "album": row["album"],
                        "genres": json.loads(row["genres"]),
                        "released": row["released"],
                        "version_kind": parse_version(row["title"], row["version"])[1],
                    },
                    "duration": row["duration"],
                    "image": row["image"],
                    "uri": row["uri"],
                    "rating": row["rating"],
                    "rating_inherited": row["rating"] is None and title_rating is not None,
                    "effective_rating": row["rating"] if row["rating"] is not None else title_rating,
                    "favorite": bool(row["favorite"]),
                    "in_library": bool(row["lib"]),
                    "blocked": bool(row["blocked"]),
                    "added_at": row["added_at"],
                    "released": own.get("released", row["released"]),
                    "completed_plays": row["completed"],
                    "skipped_plays": row["skipped"],
                    "last_played": row["last_played"],
                    "joined": joins,
                    "sources": sources.get(row["id"], []),
                }
            )
        effective = [v["effective_rating"] for v in versions if v["joined"] and v["effective_rating"] is not None]
        return {
            "title_id": title_id,
            "name": (title["name"] if title else first["title"]) or first["title"],
            "artists": json.loads(first["artists"]),
            "own_title": title_id is not None and title_id < 0,
            "grouping": level,
            "rating": title_rating,
            "effective_rating": max(effective) if effective else None,
            "preferred_song": mine["preferred_song"] if mine else None,
            "always_preferred": bool(mine["always_preferred"]) if mine else False,
            "versions": versions,
        }

    def _sources(self, conn: sqlite3.Connection, songs: list[int]) -> dict[int, list[dict[str, Any]]]:
        """Where each song lies: the backend's entries with their accounts."""
        found: dict[int, list[dict[str, Any]]] = {}
        marks = ",".join("?" * len(songs))
        for row in conn.execute(
            f"""SELECT b.song_id, b.item_id, b.uri, b.present,
                (SELECT group_concat(ia.account) FROM item_accounts ia
                 WHERE ia.backend = b.backend AND ia.item_id = b.item_id) AS accounts
                FROM backend_items b WHERE b.backend = ? AND b.song_id IN ({marks}) ORDER BY b.item_id""",
            (self.backend, *songs),
        ):
            found.setdefault(row["song_id"], []).append(
                {
                    "uri": row["uri"],
                    "present": bool(row["present"]),
                    "accounts": sorted((row["accounts"] or "").split(",")) if row["accounts"] else [],
                }
            )
        for row in conn.execute(
            f"SELECT song_id, kind, value FROM identifiers WHERE song_id IN ({marks}) ORDER BY kind, value", songs
        ):
            found.setdefault(row["song_id"], []).append({"kind": row["kind"], "value": row["value"]})
        return found

    def _title_values(self, conn: sqlite3.Connection, pid: int, subject: str) -> dict[str, Any]:
        """What a change of kind title is about, as it is now."""
        kind, _, ident = subject.partition(":")
        if kind == "title":
            row = conn.execute(
                "SELECT * FROM profile_titles WHERE profile_id = ? AND title_id = ?", (pid, int(ident))
            ).fetchone()
            return {
                "rating": row["rating"] if row else None,
                "preferred_song": row["preferred_song"] if row else None,
                "always_preferred": bool(row["always_preferred"]) if row else False,
            }
        song_id = int(ident)
        state = conn.execute(
            "SELECT blocked FROM profile_songs WHERE profile_id = ? AND song_id = ?", (pid, song_id)
        ).fetchone()
        rule = conn.execute(
            """SELECT kind, other_id FROM match_rules WHERE profile_id = ? AND song_id = ? AND kind IN (?, ?)
               ORDER BY id DESC LIMIT 1""",
            (pid, song_id, RULE_OWN_TITLE, RULE_JOIN_TITLE),
        ).fetchone()
        return {
            "blocked": bool(state["blocked"]) if state else False,
            "rule": None if rule is None else {"kind": rule["kind"], "other_id": rule["other_id"]},
        }

    def _put_title_values(self, conn: sqlite3.Connection, pid: int, subject: str, values: dict[str, Any]) -> None:
        kind, _, ident = subject.partition(":")
        now = int(self._clock())
        if kind == "title":
            title_id = int(ident)
            conn.execute("INSERT OR IGNORE INTO profile_titles (profile_id, title_id) VALUES (?, ?)", (pid, title_id))
            for field in ("rating", "preferred_song", "always_preferred"):
                if field in values:
                    value = values[field]
                    if field == "always_preferred":
                        value = int(bool(value))
                    conn.execute(
                        f"UPDATE profile_titles SET {field} = ? WHERE profile_id = ? AND title_id = ?",
                        (value, pid, title_id),
                    )
            if "rating" in values:
                conn.execute(
                    "UPDATE profile_titles SET rating_at = ? WHERE profile_id = ? AND title_id = ?",
                    (now, pid, title_id),
                )
            return
        song_id = int(ident)
        if "blocked" in values:
            conn.execute("INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (pid, song_id))
            conn.execute(
                "UPDATE profile_songs SET blocked = ? WHERE profile_id = ? AND song_id = ?",
                (int(bool(values["blocked"])), pid, song_id),
            )
        if "rule" in values:
            conn.execute(
                "DELETE FROM match_rules WHERE profile_id = ? AND song_id = ? AND kind IN (?, ?)",
                (pid, song_id, RULE_OWN_TITLE, RULE_JOIN_TITLE),
            )
            rule = values["rule"]
            if rule:
                conn.execute(
                    "INSERT INTO match_rules (profile_id, kind, song_id, other_id, created_at) VALUES (?, ?, ?, ?, ?)",
                    (pid, rule["kind"], song_id, rule.get("other_id"), now),
                )

    def _change_title(
        self,
        conn: sqlite3.Connection,
        actor: Actor,
        pid: int,
        subject: str,
        label: str,
        values: dict[str, Any],
        parent: int | None = None,
    ) -> bool:
        """Change how a profile sees a title or a version, with an entry in the history. Returns whether it changed."""
        before = self._title_values(conn, pid, subject)
        old = {field: before.get(field) for field in values}
        if old == values:
            return False
        self._put_title_values(conn, pid, subject, values)
        self._log(conn, actor, CHANGE_TITLE, subject, label, old, values, parent, pid=pid)
        return True

    def set_title_rating(self, song_id: int, rating: int | None, actor: Actor | None = None) -> bool:
        """Rate a title as a whole: the rating its versions without one of their own inherit."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        if rating is not None:
            rating = min(RATING_MAX, int(rating))
            if rating <= 0:
                rating = None
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            title_id = self.view_title(conn, pid, song_id)
            if title_id is None or title_id < 0:
                # A song that is a title of its own is rated as a song
                self.set_rating(song_id, rating, actor)
                return True
            return self._change_title(conn, actor, pid, f"title:{title_id}", _song_label(song), {"rating": rating})

    def prefer_version(self, song_id: int, always: bool = False, actor: Actor | None = None) -> bool:
        """The version of its title that plays when somebody plays the title; `always` stops asking."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            title_id = self.view_title(conn, pid, song_id)
            if title_id is None or title_id < 0:
                return False
            return self._change_title(
                conn,
                actor,
                pid,
                f"title:{title_id}",
                _song_label(song),
                {"preferred_song": song_id, "always_preferred": bool(always)},
            )

    def forget_preference(self, song_id: int, actor: Actor | None = None) -> bool:
        """Ask again which version plays."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            title_id = self.view_title(conn, pid, song_id)
            if title_id is None or title_id < 0:
                return False
            return self._change_title(
                conn,
                actor,
                pid,
                f"title:{title_id}",
                _song_label(song),
                {"preferred_song": None, "always_preferred": False},
            )

    def set_blocked(self, song_id: int, blocked: bool, actor: Actor | None = None) -> bool:
        """Never play this version ("do not play"), or play it again."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            return self._change_title(
                conn, actor, pid, f"song:{song_id}", _song_label(song), {"blocked": bool(blocked)}
            )

    def split_title(self, song_id: int, actor: Actor | None = None) -> bool:
        """Take a version out of its title: in this profile it is a title of its own."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            return self._change_title(
                conn,
                actor,
                pid,
                f"song:{song_id}",
                _song_label(song),
                {"rule": {"kind": RULE_OWN_TITLE, "other_id": None}},
            )

    def join_title(self, song_id: int, other_id: int, actor: Actor | None = None) -> bool:
        """Make a song a version of another song's title, in this profile."""
        if song_id == other_id:
            raise ValueError("A song cannot join its own title")
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            self._require(conn, other_id)
            return self._change_title(
                conn,
                actor,
                pid,
                f"song:{song_id}",
                _song_label(song),
                {"rule": {"kind": RULE_JOIN_TITLE, "other_id": other_id}},
            )

    def reset_title(self, song_id: int, actor: Actor | None = None) -> bool:
        """Forget a profile's own rule for a song: it goes back to the title Mixtape found."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            return self._change_title(conn, actor, pid, f"song:{song_id}", _song_label(song), {"rule": None})

    def choose_version(self, song_id: int, profile: int | None = None, rng: random.Random | None = None) -> int:
        """The version of a song's title that plays when it is queued: the preferred one if it is set for good,
        else one by chance in proportion to its stars. Blocked versions and ones that cannot play are left out."""
        info = self.title_info(song_id, profile)
        if info["always_preferred"] and info["preferred_song"]:
            return int(info["preferred_song"])
        playable = [v for v in info["versions"] if v["joined"] and v["in_library"] and not v["blocked"] and v["uri"]]
        if not playable:
            return song_id
        rng = rng or random.Random()
        weights = [max(0.5, (v["effective_rating"] or 60) / RATING_STEP) for v in playable]
        return int(rng.choices(playable, weights=weights, k=1)[0]["song_id"])

    def set_grouping(self, level: str, actor: Actor | None = None) -> bool:
        """Which versions a profile sees as one title: none, edits or all."""
        if level not in (GROUP_NONE, GROUP_EDITS, GROUP_ALL):
            raise ValueError(level)
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            old = self.grouping_for(pid)
            if old == level:
                return False
            self._put_profile_setting(conn, pid, SETTING_GROUPING, level)
            self._log(
                conn,
                actor,
                CHANGE_SETTING,
                f"setting:{SETTING_GROUPING}",
                "",
                {SETTING_GROUPING: old},
                {SETTING_GROUPING: level},
                pid=pid,
            )
            return True

    # ---------------------------------------------------------------- corrections

    def _corrections(self, conn: sqlite3.Connection, songs: Iterable[int]) -> dict[int, dict[str, Any]]:
        """The corrections of some songs: {song: {field: value}}."""
        found: dict[int, dict[str, Any]] = {}
        for chunk in _chunks(list(songs)):
            marks = ",".join("?" * len(chunk))
            for row in conn.execute(f"SELECT * FROM corrections WHERE song_id IN ({marks})", chunk):
                found.setdefault(row["song_id"], {})[row["field"]] = json.loads(row["value"])
        return found

    def corrections_of(self, song_ids: Iterable[int]) -> dict[int, dict[str, Any]]:
        with self.db.lock:
            return self._corrections(self.db.conn, song_ids)

    def corrections(self, song_id: int) -> dict[str, Any]:
        with self.db.lock:
            return self._corrections(self.db.conn, [song_id]).get(song_id, {})

    def _put_correction(
        self, conn: sqlite3.Connection, song_id: int, field: str, value: Any, user_id: str | None
    ) -> None:
        if value is None:
            conn.execute("DELETE FROM corrections WHERE song_id = ? AND field = ?", (song_id, field))
        else:
            conn.execute(
                """INSERT INTO corrections (song_id, field, value, user_id, at) VALUES (?, ?, ?, ?, ?)
                   ON CONFLICT (song_id, field) DO UPDATE SET value = excluded.value, user_id = excluded.user_id,
                   at = excluded.at""",
                (song_id, field, json.dumps(value, ensure_ascii=False), user_id, int(self._clock())),
            )
        if field in ("title", "artists", "version_kind"):
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            self._place_in_title(
                conn,
                song_id,
                song["title"],
                song["version"],
                json.loads(song["artists"]),
                song["album"],
                int(self._clock()),
            )

    def correct(self, song_ids: Iterable[int], field: str, value: Any, actor: Actor | None = None) -> int:
        """Set a person's own value for a field of songs, or with None go back to what the sources say.

        Several songs at once, e.g. the genre of a whole album. Returns how many changed.
        """
        if field not in CORRECTABLE:
            raise ValueError(field)
        value = _clean_correction(field, value)
        actor = actor or Actor()
        changed = 0
        with self.db.transaction() as conn:
            ids = list(dict.fromkeys(song_ids))
            current = self._corrections(conn, ids)
            group = None
            if len(ids) > 1:
                group = self._log(conn, actor, CHANGE_CORRECTION, f"songs:{len(ids)}", field, None, {field: value})
            for song_id in ids:
                song = self._require(conn, song_id)
                old = current.get(song_id, {}).get(field)
                if old == value:
                    continue
                self._put_correction(conn, song_id, field, value, actor.user_id)
                self._log(
                    conn,
                    actor,
                    CHANGE_CORRECTION,
                    f"song:{song_id}",
                    _song_label(song),
                    {field: old},
                    {field: value},
                    group,
                )
                changed += 1
            if group is not None and not changed:
                conn.execute("DELETE FROM changes WHERE id = ?", (group,))
        return changed

    def assign_titles(self, everything: bool = False) -> int:
        """Give every song without one its title, or all songs anew. Returns how many were placed.

        Titles left without songs go.
        """
        now = int(self._clock())
        with self.db.transaction() as conn:
            where = "" if everything else "WHERE title_id IS NULL OR version_base = ''"
            rows = conn.execute(f"SELECT id, title, version, artists, album FROM songs {where}").fetchall()
            for row in rows:
                self._place_in_title(
                    conn, row["id"], row["title"], row["version"], json.loads(row["artists"]), row["album"], now
                )
            conn.execute("DELETE FROM titles WHERE NOT EXISTS (SELECT 1 FROM songs WHERE songs.title_id = titles.id)")
            return len(rows)

    def merge_same_recordings(self, actor: Actor | None = None) -> int:
        """Join songs that are one recording on different releases, e.g. the single and the album.

        Two songs of the backend's library count as one recording when they are the same version of
        the same title and their lengths differ by two seconds at most, unless somebody said they are
        not. Returns how many songs went.
        """
        actor = actor or Actor(origin=ORIGIN_SYSTEM)
        now = int(self._clock())
        merged = 0
        with self.db.transaction() as conn:
            group = self._log(conn, actor, CHANGE_LINK, "songs", "", None, None, pid=self.main_profile)
            self._merge_parent = group
            apart = {
                frozenset((row["song_id"], row["other_id"]))
                for row in conn.execute(
                    "SELECT song_id, other_id FROM match_rules WHERE kind = ? AND other_id IS NOT NULL",
                    (RULE_DIFFERENT_RECORDING,),
                )
            }
            rows = conn.execute(
                """SELECT s.*, (SELECT COUNT(*) FROM plays p WHERE p.song_id = s.id) AS play_count,
                   (SELECT COUNT(*) FROM profile_songs ps WHERE ps.song_id = s.id
                    AND (ps.rating IS NOT NULL OR ps.favorite = 1)) AS known
                   FROM songs s WHERE s.in_library = 1 AND s.title_id IS NOT NULL AND s.duration > 0
                   ORDER BY s.title_id, s.version_kind, lower(s.version_label), s.duration, s.id"""
            ).fetchall()
            groups: dict[tuple[int, str, str], list[sqlite3.Row]] = {}
            for row in rows:
                groups.setdefault((row["title_id"], row["version_kind"], row["version_label"].casefold()), []).append(
                    row
                )
            for members in groups.values():
                self._suggest_same(conn, members, apart, now)
                cluster: list[sqlite3.Row] = []
                for row in [*members, None]:
                    if row is not None and cluster and row["duration"] - cluster[0]["duration"] <= _SAME_LENGTH:
                        cluster.append(row)
                        continue
                    if len(cluster) > 1:
                        merged += self._merge_cluster(conn, cluster, apart, actor, now)
                    cluster = [row] if row is not None else []
            self._merge_parent = None
            if merged:
                conn.execute(
                    "UPDATE changes SET label = ?, new = ? WHERE id = ?",
                    (str(merged), json.dumps({"merged": merged}), group),
                )
            else:
                conn.execute("DELETE FROM changes WHERE id = ?", (group,))
        return merged

    def link_files(self, actor: Actor | None = None) -> int:
        """Own files of songs that Mixtape knows from a service become one more source of those songs.

        A file the usual way did not join (another spelling, a track number in the name, Cyrillic at the
        service and German spelling in the file) joins the one song with alike artists, the same title and a
        length within two seconds; a few seconds more is a question for a person. Returns how many joined.
        """
        actor = actor or Actor(origin=ORIGIN_SYSTEM)
        now = int(self._clock())
        joined = 0
        with self.db.transaction() as conn:
            files = {
                row["id"]
                for row in conn.execute("SELECT id, provider FROM accounts")
                if is_file_provider(row["provider"])
            }
            if not files:
                return 0
            marks = ",".join("?" * len(files))
            # Songs whose present entries all come from own files, and songs with a source at a service
            only_files = conn.execute(
                f"""SELECT s.* FROM songs s WHERE s.duration > 0 AND EXISTS (
                        SELECT 1 FROM backend_items b JOIN item_accounts ia ON ia.backend = b.backend AND ia.item_id = b.item_id
                        WHERE b.song_id = s.id AND b.present = 1 AND ia.account IN ({marks}))
                    AND NOT EXISTS (
                        SELECT 1 FROM backend_items b JOIN item_accounts ia ON ia.backend = b.backend AND ia.item_id = b.item_id
                        WHERE b.song_id = s.id AND b.present = 1 AND ia.account NOT IN ({marks}))""",
                (*files, *files),
            ).fetchall()
            if not only_files:
                return 0
            file_ids = {row["id"] for row in only_files}
            by_title: dict[str, list[sqlite3.Row]] = {}
            for row in conn.execute("SELECT * FROM songs WHERE duration > 0"):
                if row["id"] not in file_ids:
                    by_title.setdefault(compact_title(without_track_number(row["title"]), row["version"]), []).append(
                        row
                    )
            apart = {
                frozenset((row["song_id"], row["other_id"]))
                for row in conn.execute(
                    "SELECT song_id, other_id FROM match_rules WHERE kind = ? AND other_id IS NOT NULL",
                    (RULE_DIFFERENT_RECORDING,),
                )
            }
            group = self._log(conn, actor, CHANGE_LINK, "songs", "", None, None, pid=self.main_profile)
            self._merge_parent = group
            for song in only_files:
                artists = json.loads(song["artists"] or "[]")
                kind = song["version_kind"]
                close: list[tuple[int, sqlite3.Row]] = []
                for other in by_title.get(compact_title(without_track_number(song["title"]), song["version"]), []):
                    if frozenset((song["id"], other["id"])) in apart:
                        continue
                    if not artists_alike(artists, json.loads(other["artists"] or "[]")):
                        continue
                    if other["version_kind"] != kind and not {kind, other["version_kind"]} <= SAME_PERFORMANCE:
                        continue
                    gap = abs(int(other["duration"]) - int(song["duration"]))
                    if gap <= _MAYBE_SAME_LENGTH:
                        close.append((gap, other))
                sure = [other for gap, other in close if gap <= _SAME_LENGTH]
                if sure:
                    # Several releases of the service: the one that knows most keeps everything
                    target = max(sure, key=lambda row: (self._known(conn, row["id"]), -row["id"]))
                    self._merge_songs(conn, song, target, actor, now)
                    joined += 1
                    continue
                for gap, other in close:
                    conn.execute(
                        """INSERT OR IGNORE INTO open_items (kind, origin, song_id, other_id, data, created_at)
                           VALUES (?, 'sync', ?, ?, ?, ?)""",
                        (OPEN_SAME_RECORDING, min(song["id"], other["id"]), max(song["id"], other["id"]),
                         json.dumps({"gap": gap}), now),
                    )  # fmt: skip
            self._merge_parent = None
            if joined:
                conn.execute(
                    "UPDATE changes SET label = ?, new = ? WHERE id = ?",
                    (str(joined), json.dumps({"files": joined}), group),
                )
            else:
                conn.execute("DELETE FROM changes WHERE id = ?", (group,))
        return joined

    def _known(self, conn: sqlite3.Connection, song_id: int) -> int:
        """How much the profiles know about a song: ratings, hearts and library places."""
        return int(
            conn.execute(
                """SELECT COUNT(*) FROM profile_songs WHERE song_id = ?
                   AND (rating IS NOT NULL OR favorite = 1 OR in_library = 1)""",
                (song_id,),
            ).fetchone()[0]
        )

    def _suggest_same(
        self, conn: sqlite3.Connection, members: list[sqlite3.Row], apart: set[frozenset[int]], now: int
    ) -> None:
        """Pairs that may be one recording but differ by a few seconds: a question for a person."""
        for index, row in enumerate(members):
            for other in members[index + 1 :]:
                gap = other["duration"] - row["duration"]
                if gap > _MAYBE_SAME_LENGTH:
                    break
                if gap <= _SAME_LENGTH or frozenset((row["id"], other["id"])) in apart:
                    continue
                conn.execute(
                    """INSERT OR IGNORE INTO open_items (kind, origin, song_id, other_id, data, created_at)
                       VALUES (?, 'sync', ?, ?, ?, ?)""",
                    (
                        OPEN_SAME_RECORDING,
                        min(row["id"], other["id"]),
                        max(row["id"], other["id"]),
                        json.dumps({"gap": gap}),
                        now,
                    ),
                )

    def open_items(self, profile: int | None = None, states: Iterable[str] = ("open", "later")) -> list[dict[str, Any]]:
        """Questions for a person: probable duplicates and the like, with both songs."""
        pid = self._pid(profile)
        wanted = list(states)
        marks = ",".join("?" * len(wanted))
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT * FROM open_items WHERE state IN ({marks}) AND (profile_id IS NULL OR profile_id = ?)
                    AND {_PAIR_IN_LIBRARY.replace(":pid", "?")}
                    ORDER BY state = 'later', created_at, id""",
                (*wanted, pid, pid, pid),
            ).fetchall()
            songs = {
                row["id"]: row
                for row in self.db.conn.execute(
                    f"""SELECT s.*, {_PLAY_URI} AS uri FROM songs s WHERE s.id IN (
                        SELECT song_id FROM open_items WHERE state IN ({marks})
                        UNION SELECT other_id FROM open_items WHERE state IN ({marks}))""",
                    (self.backend, *wanted, *wanted),
                )
            }

        def brief(song_id: int | None) -> dict[str, Any] | None:
            row = songs.get(song_id) if song_id is not None else None
            if row is None:
                return None
            return {
                "song_id": row["id"],
                "title": row["title"],
                "version": row["version"],
                "artists": json.loads(row["artists"]),
                "album": row["album"],
                "duration": row["duration"],
                "image": row["image"],
                "uri": row["uri"],
            }

        return [
            {
                "id": row["id"],
                "kind": row["kind"],
                "origin": row["origin"],
                "state": row["state"],
                "data": json.loads(row["data"]),
                "song": brief(row["song_id"]),
                "other": brief(row["other_id"]),
                "created_at": row["created_at"],
            }
            for row in rows
            if brief(row["song_id"]) is not None or (row["kind"].startswith("import_") and row["song_id"] is None)
        ]

    def open_count(self, profile: int | None = None) -> int:
        """How many questions wait for a person (not the ones put off for later)."""
        pid = self._pid(profile)
        with self.db.lock:
            row = self.db.conn.execute(
                f"""SELECT COUNT(*) FROM open_items WHERE state = 'open' AND (profile_id IS NULL OR profile_id = :pid)
                    AND {_PAIR_IN_LIBRARY}""",
                {"pid": pid},
            ).fetchone()
        return int(row[0])

    def resolve_open_item(self, item_id: int, action: str, actor: Actor | None = None) -> list[FavoritePush]:
        """Answer a question: merge (one recording), apart (two recordings), later, or ignore.

        Returns what the backend must be told after a merge.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        now = int(self._clock())
        with self.db.transaction() as conn:
            item = conn.execute("SELECT * FROM open_items WHERE id = ?", (item_id,)).fetchone()
            if item is None:
                raise KeyError(item_id)
            if action in ("later", "ignore"):
                conn.execute(
                    "UPDATE open_items SET state = ? WHERE id = ?",
                    ("later" if action == "later" else "ignored", item_id),
                )
                return []
            if item["kind"] == OPEN_ACCOUNT_REMOVED:
                self.resolve_account_item(conn, item, action)
                return []
            if item["kind"] == OPEN_CATALOG_MATCH:
                self.resolve_catalog_item(conn, item, action)
                return []
            if item["kind"].startswith("import_"):
                if action in ("theirs", "merge") and item["kind"] in (importer.OPEN_CONFLICT, importer.OPEN_MATCH):
                    importer.apply_question(self, conn, item, actor)
                elif action not in ("ours", "apart", "done", "add"):
                    raise ValueError(action)
                conn.execute("UPDATE open_items SET state = 'done' WHERE id = ?", (item_id,))
                return self._pushes(conn, item["song_id"]) if item["song_id"] and pid == self.main_profile else []
            if item["kind"] != OPEN_SAME_RECORDING or item["other_id"] is None:
                raise ValueError(action)
            first = self._require(conn, item["song_id"])
            second = self._require(conn, item["other_id"])
            if action == "apart":
                conn.execute(
                    "INSERT INTO match_rules (profile_id, kind, song_id, other_id, created_at) VALUES (?, ?, ?, ?, ?)",
                    (pid, RULE_DIFFERENT_RECORDING, first["id"], second["id"], now),
                )
                conn.execute("UPDATE open_items SET state = 'done' WHERE id = ?", (item_id,))
                return []
            if action != "merge":
                raise ValueError(action)
            conn.execute("UPDATE open_items SET state = 'done' WHERE id = ?", (item_id,))
            known = {
                row["song_id"]: row["known"]
                for row in conn.execute(
                    """SELECT song_id, COUNT(*) AS known FROM profile_songs WHERE song_id IN (?, ?)
                       AND (rating IS NOT NULL OR favorite = 1) GROUP BY song_id""",
                    (first["id"], second["id"]),
                )
            }
            keep, gone = (first, second) if known.get(first["id"], 0) >= known.get(second["id"], 0) else (second, first)
            self._merge_songs(conn, gone, keep, actor, now)
            return self._pushes(conn, keep["id"])

    def _merge_cluster(
        self,
        conn: sqlite3.Connection,
        cluster: list[sqlite3.Row],
        apart: set[frozenset[int]],
        actor: Actor,
        now: int,
    ) -> int:
        """Merge one group of songs into the one that knows most. Returns how many went."""
        keep = max(cluster, key=lambda row: (row["known"], row["play_count"], -row["id"]))
        merged = 0
        for row in cluster:
            if row["id"] == keep["id"] or frozenset((row["id"], keep["id"])) in apart:
                continue
            target = conn.execute("SELECT * FROM songs WHERE id = ?", (keep["id"],)).fetchone()
            self._merge_songs(conn, row, target, actor, now)
            merged += 1
        return merged

    def _take_artists(self, conn: sqlite3.Connection, song_id: int, track: BackendTrack) -> None:
        """The artists of a song as entries of their own, with their MusicBrainz id where the backend knows it."""
        items = track.artist_items or [(name, None, None) for name in track.artists]
        if not items:
            return
        conn.execute("DELETE FROM song_artists WHERE song_id = ?", (song_id,))
        for position, (name, item_id, mbid) in enumerate(items):
            key = artist_key([name])
            if not key:
                continue
            conn.execute(
                """INSERT INTO artists (name, artist_key, mbid, item_id) VALUES (?, ?, ?, ?)
                   ON CONFLICT (artist_key) DO UPDATE SET name = excluded.name,
                   mbid = COALESCE(excluded.mbid, artists.mbid), item_id = COALESCE(excluded.item_id, artists.item_id)""",
                (name, key, mbid, item_id),
            )
            artist = conn.execute("SELECT id FROM artists WHERE artist_key = ?", (key,)).fetchone()
            conn.execute(
                "INSERT OR IGNORE INTO song_artists (song_id, artist_id, position) VALUES (?, ?, ?)",
                (song_id, artist["id"], position),
            )

    def upsert_albums(self, albums: Iterable[BackendAlbum]) -> int:
        """Take over the backend's albums with barcode, MusicBrainz id, year, label and cover. Returns how many."""
        count = 0
        with self.db.transaction() as conn:
            for album in albums:
                akey, artists = album_key(album.title), artist_key(album.artists)
                conn.execute(
                    """INSERT INTO albums (title, artist, album_key, artist_key, barcode, mbid, released, label, image,
                       item_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT (album_key, artist_key) DO UPDATE SET title = excluded.title,
                       artist = excluded.artist, barcode = COALESCE(excluded.barcode, albums.barcode),
                       mbid = COALESCE(excluded.mbid, albums.mbid), released = COALESCE(albums.released, excluded.released),
                       label = COALESCE(excluded.label, albums.label), image = COALESCE(excluded.image, albums.image),
                       item_id = excluded.item_id""",
                    (
                        album.title,
                        ", ".join(album.artists),
                        akey,
                        artists,
                        album.barcode,
                        album.mbid,
                        str(album.year) if album.year else None,
                        album.label,
                        album.image,
                        album.item_id,
                    ),
                )
                count += 1
        return count

    def link_album_songs(self) -> None:
        """Which songs are on which album, from the album entries the backend names for its tracks."""
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT OR IGNORE INTO album_songs (album_id, song_id)
                   SELECT DISTINCT a.id, b.song_id FROM backend_items b JOIN albums a ON a.item_id = b.album_item
                   WHERE b.backend = ? AND b.present = 1 AND b.album_item IS NOT NULL""",
                (self.backend,),
            )

    def _take_accounts(self, conn: sqlite3.Connection, accounts: list[str], now: int) -> set[int]:
        """Note the accounts an entry names. Returns the profiles whose libraries the entry is in."""
        main = self.main_profile
        if not accounts:
            return {main}
        owners: set[int] = set()
        for account in sorted(set(accounts)):
            conn.execute(
                """INSERT INTO accounts (id, provider, seen_at) VALUES (?, ?, ?)
                   ON CONFLICT (id) DO UPDATE SET seen_at = excluded.seen_at""",
                (account, account.split("--")[0], now),
            )
            row = conn.execute("SELECT profile_id FROM accounts WHERE id = ?", (account,)).fetchone()
            owners.add(row["profile_id"] if row["profile_id"] is not None else main)
        return owners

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
        # 3: by name, only among songs that are not in the backend's library right now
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
        """Whether the backend has each song, and every library that comes from an account with it.

        A song leaves a profile's library when no present entry of an account of that profile holds it
        any more. Songs a person put into a library in Mixtape stay.
        """
        present = "EXISTS (SELECT 1 FROM backend_items b WHERE b.song_id = songs.id AND b.present = 1)"
        conn.execute(f"UPDATE songs SET in_library = {present} WHERE in_library != {present}")
        main = self.main_profile
        conn.execute(
            f"""UPDATE profile_songs SET in_library = 0, via_account = 0, removed_at = :now
                WHERE in_library = 1 AND via_account = 1 AND NOT EXISTS (
                    SELECT 1 FROM backend_items b WHERE b.song_id = profile_songs.song_id AND b.present = 1
                    AND {_OWNED_BY.format(profile="profile_songs.profile_id")})""",
            {"now": int(self._clock()), "main": main},
        )

    # ------------------------------------------------------------------- ratings

    def set_rating(self, song_id: int, rating: int | None, actor: Actor | None = None) -> list[FavoritePush]:
        """Rate a song up to 100, or clear the rating with None. Zero clears it too.

        Heart and stars always agree, whatever the rating mode shows: the favorite follows the rating,
        so clearing it also clears the heart. Returns what the backend must be told.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        if rating is not None:
            rating = min(RATING_MAX, int(rating))
            if rating <= 0:
                rating = None
        now = int(self._clock())
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            favorite = rating is not None and rating >= self.threshold_for(pid)
            self._store(conn, pid, song, rating, favorite, now, actor)
            return self._pushes(conn, song_id) if pid == self.main_profile else []

    def set_favorite(self, song_id: int, favorite: bool, actor: Actor | None = None) -> list[FavoritePush]:
        """Set or clear the heart. The stars follow, in both rating modes."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        now = int(self._clock())
        with self.db.transaction() as conn:
            song = self._require(conn, song_id)
            self._apply_favorite(conn, pid, song, bool(favorite), now, actor, self.threshold_for(pid))
            return self._pushes(conn, song_id) if pid == self.main_profile else []

    def favorite_push_failed(self, push: FavoritePush) -> None:
        """The backend did not take a favorite. The next comparison tries again."""
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE backend_items SET favorite_seen = ?, push_run = NULL WHERE backend = ? AND item_id = ?",
                (int(not push.favorite), self.backend, push.item_id),
            )

    def _state(self, conn: sqlite3.Connection, pid: int, song_id: int) -> dict[str, Any]:
        """What a profile knows about a song; empty values where it knows nothing."""
        row = conn.execute(
            "SELECT * FROM profile_songs WHERE profile_id = ? AND song_id = ?", (pid, song_id)
        ).fetchone()
        if row is not None:
            return dict(row)
        return {
            "profile_id": pid,
            "song_id": song_id,
            "in_library": 0,
            "rating": None,
            "rating_at": None,
            "favorite": 0,
            "favorite_at": None,
            "added_at": None,
            "added_source": None,
            "removed_at": None,
        }

    def _apply_favorite(
        self,
        conn: sqlite3.Connection,
        pid: int,
        song: sqlite3.Row,
        favorite: bool,
        now: int,
        actor: Actor,
        threshold: int,
        parent: int | None = None,
    ) -> None:
        """A heart lifts the stars to the threshold, taking it away drops them just below."""
        state = self._state(conn, pid, song["id"])
        rating = _stars_for_heart(state["rating"], favorite, threshold)
        self._store(conn, pid, song, rating, favorite, now, actor, parent, state)

    def _store(
        self,
        conn: sqlite3.Connection,
        pid: int,
        song: sqlite3.Row,
        rating: int | None,
        favorite: bool,
        now: int,
        actor: Actor,
        parent: int | None = None,
        state: dict[str, Any] | None = None,
    ) -> bool:
        """Write rating and heart of one profile, with an entry in the change log. Returns whether anything changed."""
        if state is None:
            state = self._state(conn, pid, song["id"])
        rating_changed = rating != state["rating"]
        favorite_changed = favorite != bool(state["favorite"])
        if not rating_changed and not favorite_changed:
            return False
        conn.execute(
            """INSERT INTO profile_songs (profile_id, song_id, rating, rating_at, favorite, favorite_at)
               VALUES (?, ?, ?, ?, ?, ?)
               ON CONFLICT (profile_id, song_id) DO UPDATE SET rating = excluded.rating, rating_at = excluded.rating_at,
               favorite = excluded.favorite, favorite_at = excluded.favorite_at""",
            (
                pid,
                song["id"],
                rating,
                now if rating_changed else state["rating_at"],
                int(favorite),
                now if favorite_changed else state["favorite_at"],
            ),
        )
        conn.execute("UPDATE songs SET updated_at = ? WHERE id = ?", (now, song["id"]))
        self._log(
            conn,
            actor,
            CHANGE_RATING,
            f"song:{song['id']}",
            _song_label(song),
            {"rating": state["rating"], "favorite": bool(state["favorite"])},
            {"rating": rating, "favorite": favorite},
            parent,
            pid,
        )
        return True

    def _pushes(self, conn: sqlite3.Connection, song_id: int, exclude: str | None = None) -> list[FavoritePush]:
        """Backend entries of a song whose favorite differs from the main profile's. They count as told."""
        favorite = int(self._state(conn, self.main_profile, song_id)["favorite"])
        rows = conn.execute(
            f"""SELECT item_id FROM backend_items b
                WHERE backend = :backend AND song_id = :song AND present = 1 AND favorite_seen IS NOT NULL
                AND favorite_seen != :favorite AND {_OWNED_BY.format(profile=":main")}""",
            {"backend": self.backend, "song": song_id, "favorite": favorite, "main": self.main_profile},
        ).fetchall()
        pushes = [FavoritePush(row["item_id"], bool(favorite)) for row in rows if row["item_id"] != exclude]
        run = int(self.get_setting(SETTING_SYNC_RUN, 0))
        conn.executemany(
            "UPDATE backend_items SET favorite_seen = ?, push_run = ? WHERE backend = ? AND item_id = ?",
            [(favorite, run, self.backend, push.item_id) for push in pushes],
        )
        return pushes

    def link(self, song_id: int, target_id: int, actor: Actor | None = None) -> list[FavoritePush]:
        """Join a song that is not in the library with one that is: ratings, hearts, dates and plays move over.

        This happens for every profile. The target keeps what it has where the moved song knows nothing.
        Returns what the backend must be told.
        """
        if song_id == target_id:
            raise ValueError("A song cannot be linked to itself")
        actor = actor or Actor()
        now = int(self._clock())
        with self.db.transaction() as conn:
            source = self._require(conn, song_id)
            target = self._require(conn, target_id)
            if source["in_library"]:
                raise ValueError("Only a song outside the library can be linked")
            if not target["in_library"]:
                raise ValueError("Songs can only be linked to one in the library")
            self._merge_songs(conn, source, target, actor, now)
            return self._pushes(conn, target_id)

    def _merge_songs(
        self, conn: sqlite3.Connection, source: sqlite3.Row, target: sqlite3.Row, actor: Actor, now: int
    ) -> None:
        """Make one song of two: everything the source has moves to the target, then the source goes."""
        song_id, target_id = source["id"], target["id"]
        for row in conn.execute("SELECT * FROM profile_songs WHERE song_id = ?", (song_id,)).fetchall():
            self._merge_profile_song(conn, row["profile_id"], dict(row), target_id, now)
        released, released_source = target["released"], target["released_source"]
        if not released and source["released"]:
            released, released_source = source["released"], source["released_source"]
        conn.execute(
            "UPDATE songs SET released = ?, released_source = ?, updated_at = ? WHERE id = ?",
            (released, released_source, now, target_id),
        )
        for table in ("identifiers", "plays", "backend_items", "playlist_songs"):
            conn.execute(f"UPDATE {table} SET song_id = ? WHERE song_id = ?", (target_id, song_id))
        for table in ("song_tags", "album_songs", "song_artists"):
            conn.execute(f"UPDATE OR IGNORE {table} SET song_id = ? WHERE song_id = ?", (target_id, song_id))
        for table in ("account_songs", "saved_library", "pending_pushes", "catalog_checks", "song_lights"):
            conn.execute(f"UPDATE OR IGNORE {table} SET song_id = ? WHERE song_id = ?", (target_id, song_id))
        conn.execute("UPDATE match_rules SET song_id = ? WHERE song_id = ?", (target_id, song_id))
        conn.execute("UPDATE match_rules SET other_id = ? WHERE other_id = ?", (target_id, song_id))
        conn.execute("DELETE FROM match_rules WHERE song_id = other_id")
        conn.execute("UPDATE profile_titles SET preferred_song = ? WHERE preferred_song = ?", (target_id, song_id))
        # The history of the song that goes is the history of the one that stays
        conn.execute("UPDATE changes SET subject = ? WHERE subject = ?", (f"song:{target_id}", f"song:{song_id}"))
        self._log(
            conn,
            actor,
            CHANGE_LINK,
            f"song:{target_id}",
            _song_label(target),
            {"song_id": song_id, "label": _song_label(source)},
            {"song_id": target_id},
            self._merge_parent,
        )
        conn.execute("DELETE FROM songs WHERE id = ?", (song_id,))

    def _merge_profile_song(
        self, conn: sqlite3.Connection, pid: int, source: dict[str, Any], target_id: int, now: int
    ) -> None:
        target = self._state(conn, pid, target_id)
        threshold = self.threshold_for(pid)
        rating, rating_at = target["rating"], target["rating_at"]
        if source["rating"] is not None and (rating is None or (source["rating_at"] or 0) > (rating_at or 0)):
            rating, rating_at = source["rating"], source["rating_at"]
        favorite = bool(source["favorite"]) or bool(target["favorite"])
        # Heart and stars stay in step: the newer rating leads, a heart without stars gets the threshold
        if rating is not None:
            favorite = rating >= threshold
        elif favorite:
            rating, rating_at = threshold, now
        added_at, added_source = target["added_at"], target["added_source"]
        if source["added_at"] is not None and (
            added_at is None
            or _SOURCE_RANK.get(source["added_source"], 0) > _SOURCE_RANK.get(added_source, 0)
            or (source["added_source"] == added_source and source["added_at"] < added_at)
        ):
            added_at, added_source = source["added_at"], source["added_source"]
        conn.execute(
            """INSERT INTO profile_songs (profile_id, song_id, in_library, rating, rating_at, favorite, favorite_at,
               added_at, added_source, removed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = excluded.in_library,
               rating = excluded.rating, rating_at = excluded.rating_at, favorite = excluded.favorite,
               favorite_at = excluded.favorite_at, added_at = excluded.added_at, added_source = excluded.added_source,
               removed_at = excluded.removed_at""",
            (
                pid,
                target_id,
                int(bool(target["in_library"]) or bool(source["in_library"])),
                rating,
                rating_at,
                int(favorite),
                now if favorite != bool(target["favorite"]) else target["favorite_at"],
                added_at,
                added_source,
                None if target["in_library"] or source["in_library"] else target["removed_at"],
            ),
        )

    def _require(self, conn: sqlite3.Connection, song_id: int) -> sqlite3.Row:
        song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
        if song is None:
            raise KeyError(f"Unknown song {song_id}")
        return song

    # ------------------------------------------------------------ own libraries

    def set_in_library(self, song_id: int, in_library: bool, actor: Actor | None = None) -> bool:
        """Put a song into a profile's own library or take it out. Returns whether that changed anything.

        Only for profiles whose library is not the backend's: the backend tells what is in the main library.
        """
        return bool(self.set_many_in_library([song_id], in_library, actor))

    def set_many_in_library(
        self, song_ids: Iterable[int], in_library: bool, actor: Actor | None = None, label: str = ""
    ) -> list[int]:
        """Put songs into a profile's own library or take them out, e.g. a whole album. Returns the songs that moved.

        Several songs are one entry in the change log, named by `label`, with each song as a part.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        if self.backend_leads(pid):
            raise ValueError("The main library is the backend's")
        song_ids = list(dict.fromkeys(song_ids))
        now = int(self._clock())
        with self.db.transaction() as conn:
            songs = [self._require(conn, song_id) for song_id in song_ids]
            moving = [song for song in songs if bool(self._state(conn, pid, song["id"])["in_library"]) != in_library]
            if not moving:
                return []
            group = None
            if len(song_ids) > 1:
                group = self._log(
                    conn,
                    actor,
                    CHANGE_LIBRARY,
                    "songs",
                    label,
                    {"in_library": not in_library, "songs": len(moving)},
                    {"in_library": in_library, "songs": len(moving)},
                    pid=pid,
                )
            for song in moving:
                self._put_in_library(conn, pid, song, in_library, now, actor, group)
            return [song["id"] for song in moving]

    def _put_in_library(
        self,
        conn: sqlite3.Connection,
        pid: int,
        song: sqlite3.Row,
        in_library: bool,
        now: int,
        actor: Actor,
        parent: int | None,
    ) -> None:
        if in_library:
            conn.execute(
                """INSERT INTO profile_songs (profile_id, song_id, in_library, added_at, added_source)
                   VALUES (?, ?, 1, ?, ?)
                   ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1, removed_at = NULL,
                   removed_reason = NULL, added_at = COALESCE(profile_songs.added_at, excluded.added_at),
                   added_source = COALESCE(profile_songs.added_source, excluded.added_source)""",
                (pid, song["id"], now, SOURCE_SEEN),
            )
        else:
            conn.execute(
                "UPDATE profile_songs SET in_library = 0, removed_at = ? WHERE profile_id = ? AND song_id = ?",
                (now, pid, song["id"]),
            )
        self._log(
            conn,
            actor,
            CHANGE_LIBRARY,
            f"song:{song['id']}",
            _song_label(song),
            {"in_library": not in_library},
            {"in_library": in_library},
            parent,
            pid,
        )

    # ---------------------------------------------------------------------- tags

    def tags(self, profile: int | None = None) -> list[dict[str, Any]]:
        """The tags a profile can use: its own and those others share, by name.

        `songs` counts the songs of its library with an own tag, and every song with a shared one.
        """
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT t.*, p.name AS owner_name, CASE WHEN t.shared = 1
                       THEN (SELECT COUNT(*) FROM song_tags st WHERE st.tag_id = t.id)
                       ELSE (SELECT COUNT(*) FROM song_tags st
                             JOIN profile_songs ps ON ps.song_id = st.song_id AND ps.profile_id = t.profile_id
                             WHERE st.tag_id = t.id AND ps.in_library = 1) END AS songs
                   FROM tags t LEFT JOIN profiles p ON p.id = t.profile_id
                   WHERE {_VISIBLE} ORDER BY t.name COLLATE NOCASE, t.id""",
                (pid,),
            ).fetchall()
        return [_tag_dict(row, pid) for row in rows]

    def get_tag(self, tag_id: int, profile: int | None = None) -> dict[str, Any] | None:
        return next((tag for tag in self.tags(profile) if tag["id"] == tag_id), None)

    def save_tag(
        self,
        name: str,
        color: str = "",
        tag_id: int | None = None,
        actor: Actor | None = None,
        shared: bool | None = None,
        editable: bool | None = None,
    ) -> dict[str, Any]:
        """Create a tag, or rename it, give it another colour, share it with everybody or stop sharing it.

        Names are unique among the tags of the profile a tag belongs to, whatever the case. Its owner changes
        everything; a shared tag that is `editable` can be renamed and recoloured by everybody. Raises KeyError
        for an unknown tag, PermissionError for a change that is not one's to make, and ValueError for an empty
        name or one that is taken.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        name = " ".join(str(name or "").split())[:TAG_NAME_MAX]
        color = color if color in TAG_COLORS else ""
        if not name:
            raise ValueError("A tag needs a name")
        with self.db.transaction() as conn:
            row = None
            owner = pid
            if tag_id is not None:
                row = conn.execute("SELECT * FROM tags WHERE id = ?", (tag_id,)).fetchone()
                if row is None or (row["profile_id"] != pid and not row["shared"]):
                    raise KeyError(f"Unknown tag {tag_id}")
                owner = row["profile_id"]
            taken = conn.execute(
                "SELECT id FROM tags WHERE profile_id = ? AND name = ? COLLATE NOCASE", (owner, name)
            ).fetchone()
            if taken is not None and taken["id"] != tag_id:
                raise ValueError("tag_exists")
            if row is None:
                after = {
                    "name": name,
                    "color": color,
                    "shared": bool(shared),
                    "editable": True if editable is None else bool(editable),
                }
                cursor = conn.execute(
                    """INSERT INTO tags (profile_id, name, color, shared, editable, created_at)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (pid, name, color, int(after["shared"]), int(after["editable"]), int(self._clock())),
                )
                tag_id = int(cursor.lastrowid)
                self._log(conn, actor, CHANGE_TAG, f"tag:{tag_id}", name, None, after, pid=pid)
            else:
                before = _tag_values(row)
                after = {
                    "name": name,
                    "color": color,
                    "shared": before["shared"] if shared is None else bool(shared),
                    "editable": before["editable"] if editable is None else bool(editable),
                }
                if owner != pid and (not before["editable"] or not after["shared"] or not after["editable"]):
                    raise PermissionError("Only its owner changes this tag")
                if before != after:
                    conn.execute(
                        "UPDATE tags SET name = ?, color = ?, shared = ?, editable = ? WHERE id = ?",
                        (name, color, int(after["shared"]), int(after["editable"]), tag_id),
                    )
                    if before["shared"] and not after["shared"]:
                        self._forget_tag_in_mixes(conn, tag_id, others_of=owner)
                    self._log(conn, actor, CHANGE_TAG, f"tag:{tag_id}", name, before, after, pid=pid)
        tag = self.get_tag(tag_id, pid)
        assert tag is not None
        return tag

    def delete_tag(self, tag_id: int, actor: Actor | None = None) -> int:
        """Delete a tag of a profile. The songs lose it, as parts of one entry that brings all back. Returns how many."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            row = conn.execute("SELECT * FROM tags WHERE id = ?", (tag_id,)).fetchone()
            if row is None or (row["profile_id"] != pid and not row["shared"]):
                raise KeyError(f"Unknown tag {tag_id}")
            if row["profile_id"] != pid:
                raise PermissionError("Only its owner deletes a tag")
            marks = conn.execute(
                "SELECT song_id, profile_id FROM song_tags WHERE tag_id = ? ORDER BY song_id", (tag_id,)
            ).fetchall()
            group = self._log(
                conn,
                actor,
                CHANGE_TAG,
                f"tag:{tag_id}",
                row["name"],
                {**_tag_values(row), "songs": len(marks)},
                None,
                pid=pid,
            )
            names = self._tag_names(conn, pid)
            for mark in marks:
                song = conn.execute("SELECT * FROM songs WHERE id = ?", (mark["song_id"],)).fetchone()
                before = self._song_tag_ids(conn, pid, mark["song_id"])
                self._log(
                    conn,
                    actor,
                    CHANGE_TAG,
                    f"song:{mark['song_id']}",
                    _song_label(song),
                    {"tags": sorted(before)},
                    {"tags": sorted(before - {tag_id}), "added": [], "removed": [names.get(tag_id, "")]},
                    group,
                    pid,
                )
            conn.execute("DELETE FROM tags WHERE id = ?", (tag_id,))
            self._forget_tag_in_mixes(conn, tag_id)
            return len(marks)

    def _forget_tag_in_mixes(self, conn: sqlite3.Connection, tag_id: int, others_of: int | None = None) -> None:
        """Presets that pick by a tag forget it: all of them, or only those of profiles other than its owner."""
        query, args = "SELECT id, settings FROM presets", ()
        if others_of is not None:
            query, args = "SELECT id, settings FROM presets WHERE profile_id != ?", (others_of,)
        for preset in conn.execute(query, args).fetchall():
            settings = json.loads(preset["settings"])
            kept = {key: [tag for tag in settings.get(key) or [] if tag != tag_id] for key in ("tags", "tags_without")}
            if any(kept[key] != (settings.get(key) or []) for key in kept):
                conn.execute(
                    "UPDATE presets SET settings = ? WHERE id = ?", (json.dumps({**settings, **kept}), preset["id"])
                )

    def tag_state(self, song_ids: Iterable[int], profile: int | None = None) -> dict[str, Any]:
        """How many of some songs carry each tag a profile can use."""
        pid = self._pid(profile)
        song_ids = list(dict.fromkeys(song_ids))
        counts: dict[int, int] = {}
        with self.db.lock:
            for chunk in _chunks(song_ids):
                marks = ",".join("?" * len(chunk))
                for row in self.db.conn.execute(
                    f"""SELECT st.tag_id, COUNT(*) AS songs FROM song_tags st JOIN tags t ON t.id = st.tag_id
                        WHERE {_VISIBLE} AND st.song_id IN ({marks}) GROUP BY st.tag_id""",
                    (pid, *chunk),
                ):
                    counts[row["tag_id"]] = counts.get(row["tag_id"], 0) + row["songs"]
        return {"songs": len(song_ids), "tags": counts}

    def set_tags(
        self,
        song_ids: Iterable[int],
        add: Iterable[int] = (),
        remove: Iterable[int] = (),
        actor: Actor | None = None,
        label: str = "",
    ) -> int:
        """Put tags on songs and take others off: own tags and shared ones. Returns how many songs changed.

        A shared tag is on a song once, for everybody, whoever put it there; whoever takes it off takes it off
        for everybody. Several songs are one entry in the change log with each song as a part.
        Raises KeyError for a tag the profile cannot use.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        add, remove = set(add), set(remove) - set(add)
        song_ids = list(dict.fromkeys(song_ids))
        now = int(self._clock())
        with self.db.transaction() as conn:
            names = self._tag_names(conn, pid)
            unknown = (add | remove) - set(names)
            if unknown:
                raise KeyError(f"Unknown tag {min(unknown)}")
            changes: list[tuple[sqlite3.Row, set[int], set[int]]] = []
            for song_id in song_ids:
                song = self._require(conn, song_id)
                before = self._song_tag_ids(conn, pid, song_id)
                after = (before | add) - remove
                if after != before:
                    changes.append((song, before, after))
            if not changes:
                return 0
            group = None
            if len(song_ids) > 1:
                group = self._log(
                    conn,
                    actor,
                    CHANGE_TAG,
                    "songs",
                    label,
                    {"songs": len(changes)},
                    {
                        "songs": len(changes),
                        "added": sorted(names[tag] for tag in add),
                        "removed": sorted(names[tag] for tag in remove),
                    },
                    pid=pid,
                )
            for song, before, after in changes:
                self._put_tags(conn, pid, song, before, after, names, now, actor, group)
            return len(changes)

    def _put_tags(
        self,
        conn: sqlite3.Connection,
        pid: int,
        song: sqlite3.Row,
        before: set[int],
        after: set[int],
        names: dict[int, str],
        now: int,
        actor: Actor,
        parent: int | None,
    ) -> None:
        for tag_id in after - before:
            conn.execute(
                "INSERT OR IGNORE INTO song_tags (tag_id, song_id, profile_id, added_at) VALUES (?, ?, ?, ?)",
                (tag_id, song["id"], pid, now),
            )
        for tag_id in before - after:
            conn.execute("DELETE FROM song_tags WHERE tag_id = ? AND song_id = ?", (tag_id, song["id"]))
        conn.execute("UPDATE songs SET updated_at = ? WHERE id = ?", (now, song["id"]))
        self._log(
            conn,
            actor,
            CHANGE_TAG,
            f"song:{song['id']}",
            _song_label(song),
            {"tags": sorted(before)},
            {
                "tags": sorted(after),
                "added": sorted(names.get(tag, "") for tag in after - before),
                "removed": sorted(names.get(tag, "") for tag in before - after),
            },
            parent,
            pid,
        )

    def _tag_names(self, conn: sqlite3.Connection, pid: int) -> dict[int, str]:
        """The tags a profile can use, by id."""
        return {
            int(row["id"]): row["name"] for row in conn.execute(f"SELECT id, name FROM tags t WHERE {_VISIBLE}", (pid,))
        }

    def _song_tag_ids(self, conn: sqlite3.Connection, pid: int, song_id: int) -> set[int]:
        return {
            int(row["tag_id"])
            for row in conn.execute(
                f"""SELECT st.tag_id FROM song_tags st JOIN tags t ON t.id = st.tag_id
                    WHERE st.song_id = ? AND {_VISIBLE}""",
                (song_id, pid),
            )
        }

    def song_tags(self, song_ids: Iterable[int], profiles: Iterable[int]) -> dict[tuple[int, int], list[int]]:
        """The tags of some songs as some profiles see them, by (profile, song). Songs without tags are left out."""
        song_ids, profiles = list(dict.fromkeys(song_ids)), list(dict.fromkeys(profiles))
        found: dict[tuple[int, int], list[int]] = {}
        if not song_ids or not profiles:
            return found
        with self.db.lock:
            for chunk in _chunks(song_ids):
                marks, pmarks = ",".join("?" * len(chunk)), ",".join("?" * len(profiles))
                for row in self.db.conn.execute(
                    f"""SELECT t.profile_id, t.shared, st.song_id, st.tag_id FROM song_tags st
                        JOIN tags t ON t.id = st.tag_id
                        WHERE st.song_id IN ({marks}) AND (t.profile_id IN ({pmarks}) OR t.shared = 1)
                        ORDER BY t.name COLLATE NOCASE""",
                    (*chunk, *profiles),
                ):
                    seeing = profiles if row["shared"] else [row["profile_id"]]
                    for pid in seeing:
                        found.setdefault((pid, row["song_id"]), []).append(int(row["tag_id"]))
        return found

    def _tags_by_song(
        self, conn: sqlite3.Connection, pid: int, song_ids: Iterable[int] | None = None
    ) -> dict[int, list[int]]:
        """Tags a profile can use, by song: of some songs, or of all."""
        found: dict[int, list[int]] = {}
        query = f"""SELECT st.song_id, st.tag_id FROM song_tags st JOIN tags t ON t.id = st.tag_id
                    WHERE {_VISIBLE}"""
        if song_ids is None:
            for row in conn.execute(f"{query} ORDER BY t.name COLLATE NOCASE", (pid,)):
                found.setdefault(int(row["song_id"]), []).append(int(row["tag_id"]))
            return found
        for chunk in _chunks(list(dict.fromkeys(song_ids))):
            marks = ",".join("?" * len(chunk))
            for row in conn.execute(
                f"{query} AND st.song_id IN ({marks}) ORDER BY t.name COLLATE NOCASE", (pid, *chunk)
            ):
                found.setdefault(int(row["song_id"]), []).append(int(row["tag_id"]))
        return found

    def shared_tag_songs(self, tag_ids: Iterable[int]) -> set[int]:
        """Songs with any of these tags that are shared, whoever put them there."""
        tag_ids = list(dict.fromkeys(tag_ids))
        if not tag_ids:
            return set()
        marks = ",".join("?" * len(tag_ids))
        with self.db.lock:
            return {
                int(row["song_id"])
                for row in self.db.conn.execute(
                    f"""SELECT st.song_id FROM song_tags st JOIN tags t ON t.id = st.tag_id
                        WHERE t.shared = 1 AND st.tag_id IN ({marks})""",
                    tag_ids,
                )
            }

    # ------------------------------------------------------------- former songs

    def former(
        self,
        profile: int | None = None,
        sort: str = FORMER_SORT_REMOVED,
        which: str = FORMER_ALL,
        search: str | None = None,
        rated: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> dict[str, Any]:
        """A page of the songs a profile knows that are not in its library: removed ones and others it rated or tagged.

        Returns the page with the whole count.
        """
        pid = self._pid(profile)
        where, args = self._former_where(pid, which, search, rated)
        order = _FORMER_ORDER.get(sort, _FORMER_ORDER[FORMER_SORT_REMOVED])
        with self.db.lock:
            conn = self.db.conn
            total = conn.execute(f"SELECT COUNT(*) {where}", args).fetchone()[0]
            rows = conn.execute(
                f"""SELECT s.*, ps.rating AS p_rating, COALESCE(ps.favorite, 0) AS p_favorite, ps.added_at AS p_added,
                    ps.removed_at AS p_removed, ps.removed_reason AS p_reason, {_PLAY_URI} AS play_uri,
                    (SELECT COUNT(*) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ?) AS plays,
                    (SELECT MAX(played_at) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ?) AS last_played
                    {where} ORDER BY {order} LIMIT ? OFFSET ?""",
                (self.backend, pid, pid, *args, limit, offset),
            ).fetchall()
            tags = self._tags_by_song(conn, pid, [row["id"] for row in rows])
        items = [
            {
                "song_id": row["id"],
                "title": row["title"],
                "artists": json.loads(row["artists"]),
                "album": row["album"],
                "image": row["image"],
                "duration": row["duration"],
                "uri": row["play_uri"],
                "rating": row["p_rating"],
                "favorite": bool(row["p_favorite"]),
                "tags": tags.get(row["id"], []),
                "added_at": row["p_added"],
                "removed_at": row["p_removed"],
                "removed_reason": row["p_reason"],
                "plays": row["plays"],
                "last_played": row["last_played"],
            }
            for row in rows
        ]
        return {"items": items, "total": total, "offset": offset, "more": offset + len(items) < total}

    def _former_where(
        self, pid: int, which: str, search: str | None = None, rated: bool = False, before: int | None = None
    ) -> tuple[str, list[Any]]:
        """FROM and WHERE of the former songs of a profile, with their arguments."""
        conditions = [
            "COALESCE(ps.in_library, 0) = 0",
            """(ps.removed_at IS NOT NULL OR ps.rating IS NOT NULL OR ps.favorite = 1 OR ps.added_source = 'apple'
               OR EXISTS (SELECT 1 FROM song_tags st WHERE st.song_id = s.id AND st.profile_id = ?))""",
        ]
        args: list[Any] = [pid, pid]
        if which == FORMER_REMOVED:
            conditions.append("ps.removed_at IS NOT NULL")
        elif which == FORMER_NEVER:
            conditions.append("ps.removed_at IS NULL")
        elif which in (FORMER_OLD_LIBRARY, FORMER_MIXTAPE_LIBRARY):
            conditions.append("ps.removed_reason = ?")
            args.append(which)
        if before is not None:
            conditions.append("ps.removed_at IS NOT NULL AND ps.removed_at < ?")
            args.append(before)
        if rated:
            conditions.append("(ps.rating IS NOT NULL OR ps.favorite = 1)")
        for word in search_words(search or ""):
            conditions.append(f"({_SEARCHED} LIKE ? OR {_SPELLED} LIKE ?)")
            args.extend((f"%{word}%", f"%{spelled_key(word)}%"))
        return (
            f"""FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                WHERE {" AND ".join(conditions)}""",
            args,
        )

    def former_ids(self, profile: int | None = None, removed_days: int = 0, which: str = FORMER_ALL) -> list[int]:
        """The former songs of a profile, all of them, of one filter, or those removed more than some days ago."""
        pid = self._pid(profile)
        before = int(self._clock()) - removed_days * 86400 if removed_days > 0 else None
        where, args = self._former_where(pid, which, before=before)
        with self.db.lock:
            return [int(row["id"]) for row in self.db.conn.execute(f"SELECT s.id {where} ORDER BY s.id", args)]

    def purge(self, song_ids: Iterable[int], actor: Actor | None = None, preview: bool = False) -> dict[str, int]:
        """Forget for good what a profile knows about songs outside its library: ratings, dates, plays, tags, history.

        A song nobody knows anything about any more and the backend does not have goes altogether.
        Songs in the library are left alone. This cannot be taken back; it is noted in the change log.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        song_ids = list(dict.fromkeys(int(song_id) for song_id in song_ids))
        result = {"songs": 0, "rated": 0, "plays": 0}
        with self.db.transaction() as conn:
            chosen: list[int] = []
            for chunk in _chunks(song_ids):
                marks = ",".join("?" * len(chunk))
                chosen.extend(
                    int(row["id"])
                    for row in conn.execute(
                        f"""SELECT s.id FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                            WHERE s.id IN ({marks}) AND COALESCE(ps.in_library, 0) = 0""",
                        (pid, *chunk),
                    )
                )
            for chunk in _chunks(chosen):
                marks = ",".join("?" * len(chunk))
                result["songs"] += len(chunk)
                result["rated"] += conn.execute(
                    f"""SELECT COUNT(*) FROM profile_songs WHERE profile_id = ? AND song_id IN ({marks})
                        AND (rating IS NOT NULL OR favorite = 1)""",
                    (pid, *chunk),
                ).fetchone()[0]
                result["plays"] += conn.execute(
                    f"SELECT COUNT(*) FROM plays WHERE profile_id = ? AND song_id IN ({marks})", (pid, *chunk)
                ).fetchone()[0]
            if preview or not chosen:
                return result
            for chunk in _chunks(chosen):
                marks = ",".join("?" * len(chunk))
                conn.execute(f"DELETE FROM profile_songs WHERE profile_id = ? AND song_id IN ({marks})", (pid, *chunk))
                conn.execute(f"DELETE FROM plays WHERE profile_id = ? AND song_id IN ({marks})", (pid, *chunk))
                conn.execute(f"DELETE FROM song_tags WHERE song_id IN ({marks}) AND profile_id = ?", (*chunk, pid))
                conn.execute(
                    f"DELETE FROM changes WHERE profile_id = ? AND subject IN ({marks})",
                    (pid, *(f"song:{song_id}" for song_id in chunk)),
                )
                conn.execute(
                    f"""DELETE FROM songs WHERE id IN ({marks}) AND in_library = 0
                        AND NOT EXISTS (SELECT 1 FROM profile_songs ps WHERE ps.song_id = songs.id)
                        AND NOT EXISTS (SELECT 1 FROM plays p WHERE p.song_id = songs.id)
                        AND NOT EXISTS (SELECT 1 FROM song_tags st WHERE st.song_id = songs.id)
                        AND NOT EXISTS (SELECT 1 FROM changes c WHERE c.subject = 'song:' || songs.id)""",
                    chunk,
                )
            self._log(conn, actor, CHANGE_PURGE, "songs", "", None, dict(result), pid=pid)
            return result

    # -------------------------------------------------------------------- lookup

    def get_song(self, song_id: int, profile: int | None = None) -> dict[str, Any] | None:
        """A song with what a profile knows about it. `in_library` is the profile's, `in_backend` the backend's."""
        pid = self._pid(profile)
        with self.db.lock:
            row = self.db.conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            if row is None:
                return None
            state = self._state(self.db.conn, pid, song_id)
        return _song_dict(row, state)

    def song_states(self, song_ids: Iterable[int], profiles: Iterable[int]) -> dict[tuple[int, int], dict[str, Any]]:
        """Rating, heart and library of some songs for some profiles, by (profile, song)."""
        song_ids, profiles = list(dict.fromkeys(song_ids)), list(dict.fromkeys(profiles))
        found: dict[tuple[int, int], dict[str, Any]] = {
            (pid, song_id): {"rating": None, "favorite": False, "in_library": False}
            for pid in profiles
            for song_id in song_ids
        }
        if not song_ids or not profiles:
            return found
        with self.db.lock:
            for chunk in _chunks(song_ids):
                marks = ",".join("?" * len(chunk))
                pmarks = ",".join("?" * len(profiles))
                for row in self.db.conn.execute(
                    f"""SELECT profile_id, song_id, rating, favorite, in_library FROM profile_songs
                        WHERE song_id IN ({marks}) AND profile_id IN ({pmarks})""",
                    (*chunk, *profiles),
                ):
                    found[(row["profile_id"], row["song_id"])] = {
                        "rating": row["rating"],
                        "favorite": bool(row["favorite"]),
                        "in_library": bool(row["in_library"]),
                    }
        return found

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
        """Songs with a rating, a heart or an import date of the main profile that the backend no longer has."""
        main = self.main_profile
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT s.*, ps.rating, ps.rating_at, ps.favorite, ps.favorite_at, ps.added_at, ps.added_source,
                    ps.in_library AS profile_library, ps.removed_at
                    FROM songs s JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                    WHERE {_UNLINKED} ORDER BY s.artist_key, s.title_key LIMIT ?""",
                (main, limit),
            ).fetchall()
        return [_joined_song_dict(row) for row in rows]

    def stats(self) -> LibraryStats:
        """Numbers of the backend's library, which is the main profile's."""
        main = self.main_profile
        with self.db.lock:
            conn = self.db.conn
            songs, in_backend = conn.execute("SELECT COUNT(*), COALESCE(SUM(in_library), 0) FROM songs").fetchone()
            row = conn.execute(
                f"""SELECT COALESCE(SUM(ps.favorite), 0) AS favorites,
                    COALESCE(SUM(ps.rating IS NOT NULL), 0) AS rated,
                    COALESCE(SUM({_UNLINKED}), 0) AS unlinked
                    FROM profile_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.profile_id = ?""",
                (main,),
            ).fetchone()
            plays = conn.execute("SELECT COUNT(*) FROM plays WHERE profile_id = ?", (main,)).fetchone()[0]
        return LibraryStats(songs, in_backend, row["favorites"], row["rated"], row["unlinked"], plays)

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
                       album_key, released, released_source, image, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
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
                        track.image,
                        now,
                        now,
                    ),
                )
                song_id = int(cursor.lastrowid)
                # A version of its title right away, with its artists, as a song from the library would be
                self._place_in_title(conn, song_id, track.title, track.version, track.artists, track.album, now)
                self._take_artists(conn, song_id, track)
            else:
                song_id = int(song["id"])
            if create:
                conn.executemany(
                    "INSERT OR IGNORE INTO identifiers (kind, value, song_id) VALUES (?, ?, ?)",
                    [(kind, value, song_id) for kind, value in identifiers],
                )
            return song_id

    def lookup(self, uris: Iterable[str], profile: int | None = None) -> dict[str, dict[str, Any]]:
        """Rating, heart and library of one profile for a list of backend URIs, for rows in a queue or a list.

        A few queries for the whole list, however long it is.
        """
        pid = self._pid(profile)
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
                    f"""SELECT s.id, ps.rating, COALESCE(ps.favorite, 0) AS favorite,
                        COALESCE(ps.in_library, 0) AS in_library, COALESCE(ps.blocked, 0) AS blocked,
                        s.title_id, s.version_kind, s.version_label
                        FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                        WHERE s.id IN ({marks})""",
                    (pid, *chunk),
                ):
                    details[row["id"]] = row
            tags = self._tags_by_song(conn, pid, details)
            versions = self._version_counts(conn, pid, details)
            fixed = self._corrections(conn, details)
        found: dict[str, dict[str, Any]] = {}
        for uri, song_id in songs.items():
            row = details.get(song_id)
            if row is not None:
                title_id, count, title_rating = versions.get(row["id"], (row["title_id"], 1, None))
                found[uri] = {
                    "song_id": row["id"],
                    "rating": row["rating"],
                    "favorite": bool(row["favorite"]),
                    "in_library": bool(row["in_library"]),
                    "tags": tags.get(row["id"], []),
                    "title_id": title_id,
                    "version_kind": row["version_kind"],
                    "version_label": row["version_label"],
                    "versions": count,
                    "title_rating": title_rating,
                    "blocked": bool(row["blocked"]),
                    "corrections": fixed.get(row["id"], {}),
                }
        return found

    def _version_counts(
        self, conn: sqlite3.Connection, pid: int, details: dict[int, Any]
    ) -> dict[int, tuple[int | None, int, int | None]]:
        """Per song: its title in the profile's view, how many versions of it are in the library, the title's rating."""
        level = self.grouping_for(pid)
        moved = self._titles_for(conn, pid)
        titles = {
            song_id: moved.get(song_id, row["title_id"])
            for song_id, row in details.items()
            if moved.get(song_id, row["title_id"]) is not None
        }
        wanted = sorted({title for title in titles.values() if title is not None and title > 0})
        members: dict[int, int] = {}
        ratings: dict[int, int | None] = {}
        for chunk in _chunks(wanted):
            marks = ",".join("?" * len(chunk))
            for row in conn.execute(
                f"""SELECT s.id, s.title_id, s.version_kind FROM songs s
                    JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ? AND ps.in_library = 1
                    WHERE s.title_id IN ({marks})""",
                (pid, *chunk),
            ):
                title = moved.get(row["id"], row["title_id"])
                if title == row["title_id"] and groups_at(row["version_kind"], level):
                    members[title] = members.get(title, 0) + 1
            for row in conn.execute(
                f"SELECT title_id, rating FROM profile_titles WHERE profile_id = ? AND title_id IN ({marks})",
                (pid, *chunk),
            ):
                ratings[row["title_id"]] = row["rating"]
        result: dict[int, tuple[int | None, int, int | None]] = {}
        for song_id, title in titles.items():
            joins = groups_at(details[song_id]["version_kind"], level)
            count = members.get(title, 1) if joins and title > 0 else 1
            result[song_id] = (title, max(count, 1), ratings.get(title) if title > 0 else None)
        return result

    # -------------------------------------------------------------- rating mode

    def rating_mode_changes(self, mode: str, threshold: int, profile: int | None = None) -> int:
        """How many songs would get heart and stars brought into line. No rating is lost either way.

        Heart and stars agree in both modes, so this only finds what older versions left behind
        or what a new threshold puts on the other side.
        """
        pid = self._pid(profile)
        with self.db.lock:
            return len(self._mismatches(self.db.conn, pid, threshold, self.threshold_for(pid)))

    def set_rating_mode(
        self, mode: str, threshold: int, actor: Actor | None = None, half_stars: bool | None = None
    ) -> list[FavoritePush]:
        """Choose hearts or stars for a profile. The mode only changes what the card shows and how Rotation weighs.

        Songs whose heart and stars disagree are brought into line: if the heart changed last,
        the stars follow it, otherwise the heart follows the stars. With a new threshold the stars lead.
        Unrated favorites get the threshold. It is one entry in the change log, with the songs as its parts.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        mode = mode if mode in (RATING_MODE_HEART, RATING_MODE_STARS) else RATING_MODE_HEART
        threshold = threshold if threshold in FAVORITE_THRESHOLDS else DEFAULT_FAVORITE_THRESHOLD
        now = int(self._clock())
        pushes: list[FavoritePush] = []
        with self.db.transaction() as conn:
            previous = self.threshold_for(pid)
            old = {"rating_mode": self.rating_mode_for(pid), "favorite_threshold": previous}
            new = {"rating_mode": mode, "favorite_threshold": threshold}
            if half_stars is not None:
                old["half_stars"] = self.half_stars_for(pid)
                new["half_stars"] = bool(half_stars)
            mismatches = self._mismatches(conn, pid, threshold, previous)
            if old == new and not mismatches:
                return []
            group = self._log(conn, actor, CHANGE_SETTING, "setting:rating", "", old, new, pid=pid)
            self._put_profile_setting(conn, pid, SETTING_RATING_MODE, mode)
            self._put_profile_setting(conn, pid, SETTING_FAVORITE_THRESHOLD, threshold)
            if half_stars is not None:
                self._put_profile_setting(conn, pid, SETTING_HALF_STARS, bool(half_stars))
            for song, rating, favorite in mismatches:
                self._store(conn, pid, song, rating, favorite, now, actor, group)
                if pid == self.main_profile:
                    pushes.extend(self._pushes(conn, song["id"]))
        return pushes

    def _mismatches(
        self, conn: sqlite3.Connection, pid: int, threshold: int, previous: int
    ) -> list[tuple[sqlite3.Row, int | None, bool]]:
        """Songs whose heart and stars disagree at this threshold, each with the rating and heart it gets."""
        rows = conn.execute(
            """SELECT s.*, ps.rating AS p_rating, ps.rating_at AS p_rating_at, ps.favorite AS p_favorite,
               ps.favorite_at AS p_favorite_at
               FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
               WHERE ps.profile_id = ? AND ((ps.rating IS NOT NULL AND ps.favorite != (ps.rating >= ?))
               OR (ps.rating IS NULL AND ps.favorite = 1))""",
            (pid, threshold),
        ).fetchall()
        result: list[tuple[sqlite3.Row, int | None, bool]] = []
        for song in rows:
            favorite = bool(song["p_favorite"])
            rating = song["p_rating"]
            if rating is None:
                result.append((song, threshold, True))
                continue
            # Songs that agreed at the old threshold only moved because the threshold did: the stars lead
            agreed_before = favorite == (rating >= previous)
            heart_newer = (song["p_favorite_at"] or 0) > (song["p_rating_at"] or 0)
            if heart_newer and not (agreed_before and threshold != previous):
                result.append((song, _stars_for_heart(rating, favorite, threshold), favorite))
            else:
                result.append((song, rating, rating >= threshold))
        return result

    # ------------------------------------------------------------------ rotation

    def candidates(self, profile: int | None = None, tags: Iterable[int] = ()) -> list[Candidate]:
        """All songs of a profile's library with what Rotation needs to weigh them.

        A song the backend has plays from there; one only a profile has plays from a provider's catalog.
        Shared tags among `tags` bring their songs too, also those outside the library.
        """
        pid = self._pid(profile)
        outside = sorted(self.shared_tag_songs(tags)) if tags else []
        columns = f"""SELECT s.id, s.artist_key, ps.rating, COALESCE(ps.favorite, 0) AS favorite, ps.added_at,
                   s.released, s.genres, {_PLAY_URI} AS uri,
                   COALESCE(p.completed, 0) + COALESCE(ps.imported_plays, 0) AS completed,
                   MAX(COALESCE(p.last_played, 0), COALESCE(ps.imported_last_played, 0)) AS last_played,
                   COALESCE(p.skipped, 0) + COALESCE(ps.imported_skips, 0) AS skipped,
                   s.title_id, s.version_kind, COALESCE(ps.blocked, 0) AS blocked, pt.rating AS title_rating"""
        played = """LEFT JOIN (SELECT song_id, SUM(completed) AS completed, MAX(played_at) AS last_played,
                                  SUM(1 - completed) AS skipped
                           FROM plays WHERE profile_id = ? GROUP BY song_id) p ON p.song_id = s.id
                    LEFT JOIN profile_titles pt ON pt.title_id = s.title_id AND pt.profile_id = """ + str(int(pid))
        query = f"""{columns} FROM profile_songs ps JOIN songs s ON s.id = ps.song_id {played}
                    WHERE ps.profile_id = ? AND ps.in_library = 1"""
        args: list[Any] = [self.backend, pid, pid]
        if outside:
            query += f""" UNION ALL {columns}
                FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ? {played}
                WHERE s.id IN ({",".join("?" * len(outside))}) AND COALESCE(ps.in_library, 0) = 0"""
            args += [self.backend, pid, pid, *outside]
        with self.db.lock:
            rows = self.db.conn.execute(query, args).fetchall()
            tags = self._tags_by_song(self.db.conn, pid)
            titles = self._titles_for(self.db.conn, pid)
            genres = {
                row["song_id"]: json.loads(row["value"])
                for row in self.db.conn.execute("SELECT song_id, value FROM corrections WHERE field = 'genres'")
            }
            released = {
                row["song_id"]: json.loads(row["value"])
                for row in self.db.conn.execute("SELECT song_id, value FROM corrections WHERE field = 'released'")
            }
        threshold = self.threshold_for(pid)
        backend_leads = self.backend_leads(pid)
        # A library Mixtape leads plays from the accounts the profile may use, in its order
        sources = {} if backend_leads else self.play_sources(pid, [row["id"] for row in rows])
        return [
            Candidate(
                row["id"],
                row["uri"] if backend_leads else (sources.get(row["id"]) or ""),
                row["artist_key"],
                row["rating"],
                # A version without a rating of its own inherits the title's heart too
                bool(row["favorite"])
                or (row["rating"] is None and row["title_rating"] is not None and row["title_rating"] >= threshold),
                row["added_at"],
                released.get(row["id"], row["released"]),
                genres.get(row["id"]) or json.loads(row["genres"]),
                row["completed"],
                row["last_played"] or None,
                row["skipped"],
                frozenset(tags.get(row["id"], ())),
                titles.get(row["id"], row["title_id"]),
                row["version_kind"],
                bool(row["blocked"]),
                row["title_rating"],
                available=bool(row["uri"] if backend_leads else sources.get(row["id"])),
            )
            for row in rows
            if row["uri"] or not backend_leads
        ]

    def _titles_for(self, conn: sqlite3.Connection, pid: int) -> dict[int, int | None]:
        """Where a profile's own rules put songs: a title of its own (a number no title has) or another's title."""
        moved: dict[int, int | None] = {}
        for row in conn.execute(
            """SELECT r.kind, r.song_id, o.title_id AS other_title FROM match_rules r
               LEFT JOIN songs o ON o.id = r.other_id
               WHERE r.profile_id = ? AND r.kind IN (?, ?) ORDER BY r.id""",
            (pid, RULE_OWN_TITLE, RULE_JOIN_TITLE),
        ):
            moved[row["song_id"]] = -row["song_id"] if row["kind"] == RULE_OWN_TITLE else row["other_title"]
        return moved

    def grouping_for(self, profile: int | None = None) -> str:
        """Which versions a profile sees as one title: none, edits or all (the default)."""
        value = self.get_profile_setting(profile, SETTING_GROUPING, GROUP_ALL)
        return value if value in (GROUP_NONE, GROUP_EDITS, GROUP_ALL) else GROUP_ALL

    def recent_plays(self, limit: int, profile: int | None = None) -> list[tuple[int, str]]:
        """The last songs a profile played, newest first, as (song id, artist key)."""
        if limit <= 0:
            return []
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT p.song_id, s.artist_key FROM plays p JOIN songs s ON s.id = p.song_id
                   WHERE p.origin = 'live' AND p.profile_id = ? ORDER BY p.played_at DESC, p.id DESC LIMIT ?""",
                (self._pid(profile), limit),
            ).fetchall()
        return [(row["song_id"], row["artist_key"]) for row in rows]

    def plays_per_day(self, days: int = 30, default: float = 30.0, profile: int | None = None) -> float:
        """How many songs a day a profile heard lately."""
        now = int(self._clock())
        with self.db.lock:
            row = self.db.conn.execute(
                """SELECT COUNT(*) AS plays, MIN(played_at) AS first FROM plays
                   WHERE origin = 'live' AND played_at >= ? AND profile_id = ?""",
                (now - days * 86400, self._pid(profile)),
            ).fetchone()
        if not row["plays"] or row["first"] is None:
            return default
        span = max(1.0, (now - row["first"]) / 86400)
        return row["plays"] / span

    def statistics(self, top: int = 10, profile: int | None = None) -> dict[str, Any]:
        """Numbers about a profile's library and what it heard."""
        pid = self._pid(profile)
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

        played = """SELECT s.id, s.title, s.artists, ps.rating, COALESCE(ps.favorite, 0) AS favorite,
                    COUNT(p.id) AS plays, MAX(p.played_at) AS last_played
                    FROM plays p JOIN songs s ON s.id = p.song_id
                    LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = p.profile_id
                    WHERE p.profile_id = ? AND p.completed = 1 AND p.played_at >= ? GROUP BY s.id
                    ORDER BY plays DESC, last_played DESC LIMIT ?"""
        with self.db.lock:
            conn = self.db.conn
            totals = conn.execute(
                """SELECT COUNT(*) AS songs, COALESCE(SUM(rating IS NOT NULL), 0) AS rated,
                   COALESCE(SUM(favorite), 0) AS favorites FROM profile_songs WHERE profile_id = ? AND in_library = 1""",
                (pid,),
            ).fetchone()
            heard = conn.execute(
                """SELECT COUNT(*) AS plays, COALESCE(SUM(completed), 0) AS completed,
                   COALESCE(SUM(seconds), 0) AS seconds, COUNT(DISTINCT song_id) AS songs FROM plays
                   WHERE profile_id = ?""",
                (pid,),
            ).fetchone()
            ratings = {
                row["stars"]: row["songs"]
                for row in conn.execute(
                    """SELECT (rating + 10) / 20 AS stars, COUNT(*) AS songs FROM profile_songs
                       WHERE profile_id = ? AND in_library = 1 AND rating IS NOT NULL GROUP BY stars""",
                    (pid,),
                )
            }
            days = {
                row["day"]: row["plays"]
                for row in conn.execute(
                    """SELECT (? - played_at) / 86400 AS day, COUNT(*) AS plays FROM plays
                       WHERE profile_id = ? AND played_at >= ? GROUP BY day""",
                    (now, pid, now - 14 * 86400),
                )
            }
            top_month = songs(conn.execute(played, (pid, month, top)))
            top_ever = songs(conn.execute(played, (pid, 0, top)))
            forgotten = songs(
                conn.execute(
                    """SELECT s.id, s.title, s.artists, ps.rating, ps.favorite, COUNT(p.id) AS plays,
                       MAX(p.played_at) AS last_played FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                       LEFT JOIN plays p ON p.song_id = s.id AND p.profile_id = ps.profile_id
                       WHERE ps.profile_id = ? AND ps.in_library = 1 AND (ps.favorite = 1 OR ps.rating >= 80)
                       GROUP BY s.id HAVING plays > 0 ORDER BY last_played ASC LIMIT ?""",
                    (pid, top),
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

    def export_songs(self, profile: int | None = None) -> list[dict[str, Any]]:
        """Every song a profile knows, with ratings, dates, identifiers and play counts, for a file outside Mixtape."""
        pid = self._pid(profile)
        with self.db.lock:
            conn = self.db.conn
            identifiers: dict[int, dict[str, list[str]]] = {}
            for row in conn.execute("SELECT song_id, kind, value FROM identifiers ORDER BY kind, value"):
                identifiers.setdefault(row["song_id"], {}).setdefault(row["kind"], []).append(row["value"])
            plays = {
                row["song_id"]: row
                for row in conn.execute(
                    "SELECT song_id, COUNT(*) AS plays, SUM(completed) AS completed, MAX(played_at) AS last_played"
                    " FROM plays WHERE profile_id = ? GROUP BY song_id",
                    (pid,),
                )
            }
            songs = conn.execute(
                """SELECT s.*, ps.rating, ps.rating_at, ps.favorite, ps.favorite_at, ps.added_at, ps.added_source,
                   ps.in_library AS profile_library, ps.removed_at
                   FROM profile_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.profile_id = ?
                   ORDER BY s.artists, s.title, s.id""",
                (pid,),
            ).fetchall()
            names = self._tag_names(conn, pid)
            tags = self._tags_by_song(conn, pid)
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
                    "in_library": bool(song["profile_library"]),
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
                    "tags": [names[tag] for tag in tags.get(song["id"], []) if tag in names],
                }
            )
        return result

    def genres(self, profile: int | None = None) -> list[str]:
        """All genres of a profile's library."""
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT DISTINCT s.genres FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                   WHERE ps.profile_id = ? AND ps.in_library = 1""",
                (self._pid(profile),),
            ).fetchall()
        return sorted({genre for row in rows for genre in json.loads(row["genres"])}, key=str.casefold)

    # ------------------------------------------------------- browsing own ones

    def own_items(
        self,
        media_type: str,
        profile: int | None = None,
        search: str | None = None,
        favorite: bool = False,
        limit: int = 50,
        offset: int = 0,
        sort: str = SORT_NAME,
        reverse: bool = False,
    ) -> list[dict[str, Any]]:
        """A page of tracks, albums or artists of a profile's library, as lists show them.

        Albums and artists are made from the songs: an album is its title with its first artist.
        `sort` orders by name (A to Z), when added, when released or by rating (each the newest or best
        first); `reverse` turns that round. What has no date or rating comes last either way.
        """
        if sort not in SORTS:
            sort = SORT_NAME
        pid = self._pid(profile)
        where = ["ps.profile_id = ?", "ps.in_library = 1"]
        args: list[Any] = [pid]
        for word in search_words(search or ""):
            where.append(f"({_SEARCHED} LIKE ? OR {_SPELLED} LIKE ?)")
            args.extend((f"%{word}%", f"%{spelled_key(word)}%"))
        joined = f"FROM profile_songs ps JOIN songs s ON s.id = ps.song_id WHERE {' AND '.join(where)}"
        with self.db.lock:
            conn = self.db.conn
            if media_type == "track":
                rows = conn.execute(
                    f"""SELECT s.*, ps.rating AS p_rating, ps.favorite AS p_favorite, ps.added_at AS p_added,
                        {_PLAY_URI} AS play_uri {joined}
                        {"AND ps.favorite = 1" if favorite else ""}
                        ORDER BY {_order(sort, reverse, "s.title_key, s.artist_key, s.id", "ps.added_at", "NULLIF(s.released, '')", "ps.rating")}
                        LIMIT ? OFFSET ?""",
                    (self.backend, *args, limit, offset),
                ).fetchall()
                return self._with_tags(conn, pid, [_own_track(row) for row in rows if row["play_uri"]])
            if media_type == "album":
                rows = conn.execute(
                    f"""SELECT s.album_key AS album_key, {_FIRST_ARTIST_KEY} AS artist_key, MIN(s.album) AS album,
                        MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image, MIN(substr(s.released, 1, 4)) AS year
                        {joined} AND s.album_key != '' GROUP BY 1, 2 {"HAVING MAX(ps.favorite) = 1" if favorite else ""}
                        ORDER BY {_order(sort, reverse, "1, 2", "MAX(ps.added_at)", "MIN(NULLIF(s.released, ''))", "AVG(ps.rating)")}
                        LIMIT ? OFFSET ?""",
                    (*args, limit, offset),
                ).fetchall()
                return [_own_album(row) for row in rows]
            if media_type == "artist":
                rows = conn.execute(
                    f"""SELECT {_FIRST_ARTIST_KEY} AS artist_key, MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image
                        {joined} AND {_FIRST_ARTIST} != '' GROUP BY 1
                        {"HAVING MAX(ps.favorite) = 1" if favorite else ""}
                        ORDER BY {_order(sort, reverse, "1", "MAX(ps.added_at)", "MAX(NULLIF(s.released, ''))", "AVG(ps.rating)")}
                        LIMIT ? OFFSET ?""",
                    (*args, limit, offset),
                ).fetchall()
                return [_own_artist(row) for row in rows]
        return []

    def recent_albums(self, profile: int | None = None, limit: int = 8) -> list[dict[str, Any]]:
        """The albums a profile listened to lately, newest first, from its own plays.

        Only albums with songs in its library, so they open like the others of `own_items`.
        """
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT s.album_key AS album_key, {_FIRST_ARTIST_KEY} AS artist_key, MIN(s.album) AS album,
                    MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image, MIN(substr(s.released, 1, 4)) AS year,
                    MAX(p.played_at) AS last
                    FROM plays p JOIN songs s ON s.id = p.song_id
                    JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = p.profile_id AND ps.in_library = 1
                    WHERE p.profile_id = ? AND p.origin = 'live' AND s.album_key != ''
                    GROUP BY 1, 2 ORDER BY last DESC LIMIT ?""",
                (pid, limit),
            ).fetchall()
        return [_own_album(row) for row in rows]

    def own_related(self, song_id: int, profile: int | None = None) -> dict[str, Any]:
        """The album and the artists of a song in a profile's library, as entries to open like `own_items` gives them.

        Albums and artists exist only through the songs of the library, so an artist shows when one of
        its songs there has it first, and the album when it holds songs of the library.
        """
        pid = self._pid(profile)
        found: dict[str, Any] = {"album": None, "artists": []}
        select = f"""SELECT s.album_key AS album_key, {_FIRST_ARTIST_KEY} AS artist_key, MIN(s.album) AS album,
            MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image, MIN(substr(s.released, 1, 4)) AS year
            FROM profile_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.profile_id = ? AND ps.in_library = 1"""
        with self.db.lock:
            conn = self.db.conn
            # The keys come from the database itself, so they match its own grouping
            song = conn.execute(
                f"SELECT s.album_key AS album_key, {_FIRST_ARTIST_KEY} AS artist_key, s.artists FROM songs s WHERE s.id = ?",
                (song_id,),
            ).fetchone()
            if song is None:
                return found
            if song["album_key"] and song["artist_key"]:
                row = conn.execute(
                    f"{select} AND s.album_key = ? AND {_FIRST_ARTIST_KEY} = ? GROUP BY 1, 2",
                    (pid, song["album_key"], song["artist_key"]),
                ).fetchone()
                if row is not None:
                    found["album"] = _own_album(row)
            try:
                names = [name for name in json.loads(song["artists"] or "[]") if isinstance(name, str) and name]
            except ValueError:
                names = []
            for name in dict.fromkeys(names):
                row = conn.execute(
                    f"""SELECT {_FIRST_ARTIST_KEY} AS artist_key, MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image
                        FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                        WHERE ps.profile_id = ? AND ps.in_library = 1 AND {_FIRST_ARTIST_KEY} = lower(?) GROUP BY 1""",
                    (pid, name),
                ).fetchone()
                if row is not None:
                    found["artists"].append(_own_artist(row))
        return found

    def own_children(
        self, media_type: str, item_id: str, profile: int | None = None
    ) -> dict[str, list[dict[str, Any]]]:
        """The songs of an album of a profile's library, or the albums and songs of an artist in it."""
        pid = self._pid(profile)
        try:
            key = json.loads(item_id)
        except ValueError:
            key = None
        if media_type == "album" and isinstance(key, list) and len(key) == 2:
            condition, args = f"s.album_key = ? AND {_FIRST_ARTIST_KEY} = ?", [key[0], key[1]]
        elif media_type == "artist" and isinstance(key, str):
            condition, args = f"{_FIRST_ARTIST_KEY} = ?", [key]
        elif media_type == "tag" and isinstance(key, int) and not isinstance(key, bool):
            return {"tracks": self._tag_tracks(key, pid)}
        elif media_type == "playlist" and isinstance(key, int) and not isinstance(key, bool):
            return {"tracks": self._playlist_tracks(key, pid)}
        else:
            return {"tracks": []}
        with self.db.lock:
            conn = self.db.conn
            rows = conn.execute(
                f"""SELECT s.*, ps.rating AS p_rating, ps.favorite AS p_favorite, {_PLAY_URI} AS play_uri
                    FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                    WHERE ps.profile_id = ? AND ps.in_library = 1 AND {condition}
                    ORDER BY {"s.title_key, s.artist_key" if media_type == "tag" else "s.album_key, s.id"}""",
                (self.backend, pid, *args),
            ).fetchall()
            tracks = self._with_tags(conn, pid, [_own_track(row) for row in rows if row["play_uri"]])
            found: dict[str, list[dict[str, Any]]] = {"tracks": tracks}
            if media_type == "artist":
                albums = conn.execute(
                    f"""SELECT s.album_key AS album_key, {_FIRST_ARTIST_KEY} AS artist_key, MIN(s.album) AS album,
                        MIN({_FIRST_ARTIST}) AS artist, MAX(s.image) AS image, MIN(substr(s.released, 1, 4)) AS year
                        FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                        WHERE ps.profile_id = ? AND ps.in_library = 1 AND {condition} AND s.album_key != ''
                        GROUP BY 1, 2 ORDER BY year, 1""",
                    (pid, *args),
                ).fetchall()
                found["albums"] = [_own_album(row) for row in albums]
        return found

    def _tag_tracks(self, tag_id: int, pid: int) -> list[dict[str, Any]]:
        """The songs of a tag: of an own one those in the library, of a shared one all, whoever tagged them."""
        with self.db.lock:
            conn = self.db.conn
            tag = conn.execute(f"SELECT * FROM tags t WHERE t.id = ? AND {_VISIBLE}", (tag_id, pid)).fetchone()
            if tag is None:
                return []
            rows = conn.execute(
                f"""SELECT s.*, ps.rating AS p_rating, COALESCE(ps.favorite, 0) AS p_favorite, ps.added_at AS p_added,
                    COALESCE(ps.in_library, 0) AS p_library, {_PLAY_URI} AS play_uri
                    FROM song_tags st JOIN songs s ON s.id = st.song_id
                    LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                    WHERE st.tag_id = ? {"" if tag["shared"] else "AND ps.in_library = 1"}
                    ORDER BY s.title_key, s.artist_key""",
                (self.backend, pid, tag_id),
            ).fetchall()
            tracks = []
            for row in rows:
                if not row["play_uri"]:
                    continue
                track = _own_track(row)
                track["in_library"] = bool(row["p_library"])
                tracks.append(track)
            return self._with_tags(conn, pid, tracks)

    def _playlist_tracks(self, playlist_id: int, pid: int) -> list[dict[str, Any]]:
        """The songs of one of a profile's own playlists, in their order, each with its position."""
        with self.db.lock:
            conn = self.db.conn
            if (
                conn.execute(
                    "SELECT 1 FROM playlists WHERE id = ? AND (profile_id = ? OR shared = 1)", (playlist_id, pid)
                ).fetchone()
                is None
            ):
                return []
            rows = conn.execute(
                f"""SELECT s.*, ps.rating AS p_rating, COALESCE(ps.favorite, 0) AS p_favorite,
                    COALESCE(ps.in_library, 0) AS p_library, {_PLAY_URI} AS play_uri, pl.position AS position
                    FROM playlist_songs pl JOIN songs s ON s.id = pl.song_id
                    LEFT JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = ?
                    WHERE pl.playlist_id = ? ORDER BY pl.position""",
                (self.backend, pid, playlist_id),
            ).fetchall()
            tracks = []
            for row in rows:
                track = _own_track(row)
                track["in_library"] = bool(row["p_library"])
                track["position"] = row["position"]
                track["available"] = bool(row["play_uri"])
                tracks.append(track)
            return self._with_tags(conn, pid, tracks)

    def playlist_items(self, profile: int | None = None) -> list[dict[str, Any]]:
        """A profile's own playlists as entries of a list."""
        return [
            {
                "media_type": "playlist",
                "uri": own_uri("playlist", str(entry["id"])),
                "item_id": str(entry["id"]),
                "provider": OWN_PROVIDER,
                "title": entry["name"],
                "songs": entry["songs"],
                "mirror": entry["mirror"],
                "version": "",
                "artists": [],
                "album": "",
                "duration": 0,
                "year": None,
                "owner": "",
                "image": entry["image"],
                "favorite": False,
                "in_library": True,
                "editable": entry["can_edit"],
                "own": entry["own"],
                "shared": entry["shared"],
                "others_edit": entry["editable"],
                "owner_name": "" if entry["own"] else entry["owner_name"],
            }
            for entry in self.own_playlists(profile)
        ]

    def _with_tags(self, conn: sqlite3.Connection, pid: int, tracks: list[dict[str, Any]]) -> list[dict[str, Any]]:
        tags = self._tags_by_song(conn, pid, [track["song_id"] for track in tracks])
        for track in tracks:
            track["tags"] = tags.get(track["song_id"], [])
        return tracks

    def tag_items(self, profile: int | None = None) -> list[dict[str, Any]]:
        """A profile's tags as entries of a list, to open like a playlist."""
        return [
            {
                "media_type": "tag",
                "uri": own_uri("tag", str(tag["id"])),
                "item_id": str(tag["id"]),
                "provider": OWN_PROVIDER,
                "title": tag["name"],
                "color": tag["color"],
                "songs": tag["songs"],
                "shared": tag["shared"],
                "own": tag["own"],
                "owner_name": tag["owner_name"],
                "version": "",
                "artists": [],
                "album": "",
                "duration": 0,
                "year": None,
                "owner": "",
                "image": None,
                "favorite": False,
                "in_library": True,
            }
            for tag in self.tags(profile)
        ]

    def songs_of(self, uri: str, profile: int | None = None) -> list[int]:
        """The songs behind an address of Mixtape's own: an album or artist of a profile's library, or a list."""
        provider, _, rest = (uri or "").partition("://")
        media_type, _, item_id = rest.partition("/")
        if provider != OWN_PROVIDER:
            return []
        item_id = unquote(item_id)
        if media_type == "songs":
            return [int(part) for part in item_id.split(",") if part.isdigit()]
        return [entry["song_id"] for entry in self.own_children(media_type, item_id, profile)["tracks"]]

    def play_uris(self, song_ids: Iterable[int], profile: int | None = None) -> list[str]:
        """Where songs play from, in the order given; songs without a way to play are left out.

        For a library Mixtape leads, from the accounts the profile may use, in its order.
        """
        song_ids = list(song_ids)
        if profile is not None and not self.backend_leads(profile):
            sources = self.play_sources(profile, song_ids)
            return [uri for song_id in song_ids if (uri := sources.get(song_id))]
        found: dict[int, str] = {}
        with self.db.lock:
            for chunk in _chunks(song_ids):
                marks = ",".join("?" * len(chunk))
                for row in self.db.conn.execute(
                    f"SELECT s.id, {_PLAY_URI} AS play_uri FROM songs s WHERE s.id IN ({marks})", (self.backend, *chunk)
                ):
                    if row["play_uri"]:
                        found[row["id"]] = row["play_uri"]
        return [found[song_id] for song_id in song_ids if song_id in found]

    def run_uris(self, uris: Iterable[str], profile: int | None = None, titles: bool = False) -> list[str]:
        """Where the songs of a list play from when it plays on from one of them, in the list's order.

        With `titles`, each title comes once, where it stands first: as the version the profile prefers, else as
        the version the list has there; blocked songs are left out, except the first, which was asked for.
        Without, an album or a playlist plays just as it stands.
        """
        uris = [uri for uri in uris if uri]
        pid = self._pid(profile)
        known = self.lookup(uris, pid)
        songs: list[tuple[int | None, str]] = []  # song, and its address in the list
        if titles:
            preferred = self._preferred_versions(
                pid, {row["title_id"] for row in known.values() if row["versions"] > 1}
            )
            seen: set[Any] = set()
            for index, uri in enumerate(uris):
                row = known.get(uri)
                if row is None:
                    if uri not in seen:
                        seen.add(uri)
                        songs.append((None, uri))
                    continue
                grouped = row["versions"] > 1
                chosen = preferred.get(row["title_id"], row["song_id"]) if grouped else row["song_id"]
                key = ("title", row["title_id"]) if grouped else ("song", row["song_id"])
                if key in seen or (chosen == row["song_id"] and row["blocked"] and index > 0):
                    continue
                seen.add(key)
                songs.append((chosen, uri if chosen == row["song_id"] else ""))
        else:
            songs = [(known[uri]["song_id"] if uri in known else None, uri) for uri in uris]
        wanted = [song_id for song_id, _ in songs if song_id is not None]
        sources = self.play_sources(pid, wanted)
        if self.backend_leads(pid):
            # The rows are the backend's own entries: they play as they are
            return [found for song_id, uri in songs if (found := uri or (sources.get(song_id) if song_id else None))]
        return [found for song_id, uri in songs if (found := uri if song_id is None else sources.get(song_id))]

    def _preferred_versions(self, pid: int, titles: Iterable[int | None]) -> dict[int, int]:
        """The version a profile prefers per title, where it is in the library, not blocked and joins the title."""
        level = self.grouping_for(pid)
        found: dict[int, int] = {}
        with self.db.lock:
            for chunk in _chunks([title for title in titles if title is not None and title > 0]):
                marks = ",".join("?" * len(chunk))
                for row in self.db.conn.execute(
                    f"""SELECT pt.title_id, s.id, s.version_kind FROM profile_titles pt
                        JOIN songs s ON s.id = pt.preferred_song
                        JOIN profile_songs ps ON ps.song_id = s.id AND ps.profile_id = pt.profile_id
                        WHERE pt.profile_id = ? AND ps.in_library = 1 AND COALESCE(ps.blocked, 0) = 0
                        AND pt.title_id IN ({marks})""",
                    (pid, *chunk),
                ):
                    if groups_at(row["version_kind"], level):
                        found[row["title_id"]] = row["id"]
        playable = self.play_sources(pid, found.values())
        return {title: song_id for title, song_id in found.items() if playable.get(song_id)}

    # ---------------------------------------------------------- followed artists

    def follows(self, profile: int | None = None) -> list[dict[str, Any]]:
        """The artists a profile follows, each with how many new releases it has."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT f.*, (SELECT COUNT(*) FROM artist_releases r WHERE r.artist_uri = f.uri AND r.new = 1)
                       AS new_releases
                   FROM followed_artists f WHERE f.profile_id = ? AND f.active = 1
                   ORDER BY f.name COLLATE NOCASE""",
                (pid,),
            ).fetchall()
        return [_follow_dict(row) for row in rows]

    def follow(
        self,
        name: str,
        uri: str,
        source_uri: str = "",
        image: str | None = None,
        auto: bool = False,
        profile: int | None = None,
    ) -> dict[str, Any]:
        """Follow an artist, known by its address at a provider. Following again brings a taken-away one back."""
        pid = self._pid(profile)
        key = follow_key(name)
        with self.db.transaction() as conn:
            row = conn.execute(
                "SELECT * FROM followed_artists WHERE profile_id = ? AND artist_key = ?", (pid, key)
            ).fetchone()
            if row is None:
                conn.execute(
                    """INSERT INTO followed_artists (profile_id, name, artist_key, uri, source_uri, image, auto, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (pid, name, key, uri, source_uri, image, int(auto), int(self._clock())),
                )
            elif not auto:
                conn.execute(
                    """UPDATE followed_artists SET active = 1, auto = 0, uri = ?, source_uri = ?,
                       image = COALESCE(?, image) WHERE id = ?""",
                    (uri, source_uri or row["source_uri"], image, row["id"]),
                )
        found = next((entry for entry in self.follows(pid) if entry["artist_key"] == key), None)
        return found or {}

    def unfollow(self, follow_id: int, profile: int | None = None) -> None:
        """Stop following. One that was followed automatically is remembered, so it does not come back."""
        pid = self._pid(profile)
        with self.db.transaction() as conn:
            row = conn.execute(
                "SELECT * FROM followed_artists WHERE id = ? AND profile_id = ?", (follow_id, pid)
            ).fetchone()
            if row is None:
                raise KeyError(f"Unknown follow {follow_id}")
            if row["auto"]:
                conn.execute("UPDATE followed_artists SET active = 0 WHERE id = ?", (follow_id,))
            else:
                conn.execute("DELETE FROM followed_artists WHERE id = ?", (follow_id,))

    def follow_state(self, uri: str, name: str = "", profile: int | None = None) -> dict[str, Any] | None:
        """The follow of an artist by its address or name, if the profile follows it."""
        pid = self._pid(profile)
        with self.db.lock:
            row = self.db.conn.execute(
                """SELECT * FROM followed_artists WHERE profile_id = ? AND active = 1
                   AND (uri = ? OR source_uri = ? OR artist_key = ?)""",
                (pid, uri, uri, follow_key(name) if name else "\0"),
            ).fetchone()
        return None if row is None else dict(row)

    def followed_artist_uris(self) -> list[str]:
        """Every artist somebody follows, once."""
        with self.db.lock:
            return [
                row["uri"]
                for row in self.db.conn.execute(
                    "SELECT DISTINCT uri FROM followed_artists WHERE active = 1 ORDER BY uri"
                )
            ]

    def record_releases(self, artist_uri: str, albums: list[dict[str, Any]], year: int) -> list[dict[str, Any]]:
        """Note what a provider lists for an artist. Returns the releases that came after the first look.

        On the first look everything counts as known, except releases of this year (or last year in January):
        they show as new, but nobody is told.
        """
        now = int(self._clock())
        with self.db.transaction() as conn:
            first_look = (
                conn.execute("SELECT 1 FROM artist_releases WHERE artist_uri = ? LIMIT 1", (artist_uri,)).fetchone()
                is None
            )
            recent = {year, year - 1} if datetime.fromtimestamp(now, UTC).month == 1 else {year}
            fresh = []
            for album in albums:
                if conn.execute(
                    "SELECT 1 FROM artist_releases WHERE artist_uri = ? AND uri = ?", (artist_uri, album["uri"])
                ).fetchone():
                    continue
                new = not first_look or album.get("year") in recent
                conn.execute(
                    """INSERT INTO artist_releases (artist_uri, uri, name, album_type, year, image, first_seen, new, announced)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        artist_uri,
                        album["uri"],
                        album["name"],
                        album.get("album_type") or "",
                        album.get("year"),
                        album.get("image"),
                        now,
                        int(new),
                        int(not first_look),
                    ),
                )
                if not first_look:
                    fresh.append({**album, "artist_uri": artist_uri})
            return fresh

    def new_releases(self, profile: int | None = None, days: int = 120) -> list[dict[str, Any]]:
        """New releases of the artists a profile follows, newest first."""
        pid = self._pid(profile)
        since = int(self._clock()) - days * 86400
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT r.*, f.name AS artist FROM artist_releases r
                   JOIN followed_artists f ON f.uri = r.artist_uri AND f.profile_id = ? AND f.active = 1
                   WHERE r.new = 1 AND r.first_seen >= ?
                   ORDER BY r.first_seen DESC, r.year DESC, r.name""",
                (pid, since),
            ).fetchall()
        return [dict(row) for row in rows]

    def announced_since(self, profile: int, since: int) -> list[dict[str, Any]]:
        """Releases a profile has not been told about yet."""
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT r.*, f.name AS artist FROM artist_releases r
                   JOIN followed_artists f ON f.uri = r.artist_uri AND f.profile_id = ? AND f.active = 1
                   WHERE r.announced = 1 AND r.first_seen > ? AND r.first_seen >= f.created_at
                   ORDER BY r.first_seen DESC, r.name""",
                (profile, since),
            ).fetchall()
        return [dict(row) for row in rows]

    def hearted_artists(
        self, profile: int | None = None, minimum: int = 3, rating: int | None = None
    ) -> list[dict[str, Any]]:
        """First artists with at least `minimum` hearts in a profile's library that it never followed, with a song.

        With a rating, songs count from that many stars on instead of by their heart.
        """
        pid = self._pid(profile)
        liked = "ps.rating >= ?" if rating else "ps.favorite = 1"
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT {_FIRST_ARTIST} AS name, s.id, {_PLAY_URI} AS play_uri
                    FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                    WHERE ps.profile_id = ? AND ps.in_library = 1 AND {liked} AND {_FIRST_ARTIST} != ''""",
                (self.backend, pid, *((rating,) if rating else ())),
            ).fetchall()
            known = {
                row["artist_key"]
                for row in self.db.conn.execute("SELECT artist_key FROM followed_artists WHERE profile_id = ?", (pid,))
            }
        groups: dict[str, dict[str, Any]] = {}
        for row in rows:
            key = follow_key(row["name"])
            group = groups.setdefault(key, {"name": row["name"], "artist_key": key, "hearts": 0, "uri": None})
            group["hearts"] += 1
            group["uri"] = group["uri"] or row["play_uri"]
        return sorted(
            (
                group
                for key, group in groups.items()
                if group["hearts"] >= minimum and key not in known and group["uri"]
            ),
            key=lambda group: (-group["hearts"], group["name"].casefold()),
        )

    def taste_artists(self, profile: int | None = None, limit: int = 10) -> list[dict[str, Any]]:
        """The first artists a profile likes most: by hearts, ratings and plays, each with a song to start from."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                f"""SELECT {_FIRST_ARTIST} AS name, ps.favorite, ps.rating, {_PLAY_URI} AS play_uri,
                    (SELECT COUNT(*) FROM plays p WHERE p.song_id = s.id AND p.profile_id = ps.profile_id
                     AND p.completed = 1) AS plays
                    FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                    WHERE ps.profile_id = ? AND ps.in_library = 1 AND {_FIRST_ARTIST} != ''
                    AND (ps.favorite = 1 OR ps.rating >= 60 OR EXISTS
                         (SELECT 1 FROM plays p WHERE p.song_id = s.id AND p.profile_id = ps.profile_id))""",
                (self.backend, pid),
            ).fetchall()
        groups: dict[str, dict[str, Any]] = {}
        for row in rows:
            key = follow_key(row["name"])
            group = groups.setdefault(key, {"name": row["name"], "artist_key": key, "score": 0.0, "uri": None})
            group["score"] += 3 * bool(row["favorite"]) + (row["rating"] or 0) / 20 + min(row["plays"], 10)
            group["uri"] = group["uri"] or row["play_uri"]
        ranked = sorted((group for group in groups.values() if group["uri"]), key=lambda group: -group["score"])
        return ranked[:limit]

    def library_artist_keys(self, profile: int | None = None) -> set[str]:
        """Every artist of a profile's library, as follow keys."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT DISTINCT s.artists FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
                   WHERE ps.profile_id = ? AND ps.in_library = 1""",
                (pid,),
            ).fetchall()
        return {follow_key(name) for row in rows for name in json.loads(row["artists"])}

    # ------------------------------------------------------------------- presets

    def presets(self, profile: int | None = None) -> list[dict[str, Any]]:
        with self.db.lock:
            rows = self.db.conn.execute(
                "SELECT * FROM presets WHERE profile_id = ? ORDER BY position, id", (self._pid(profile),)
            ).fetchall()
        return [{"id": row["id"], "name": row["name"], "settings": json.loads(row["settings"])} for row in rows]

    def get_preset(self, preset: int | str, profile: int | None = None) -> dict[str, Any] | None:
        """A preset of a profile by id or by name."""
        wanted = str(preset).strip().casefold()
        for entry in self.presets(profile):
            if str(entry["id"]) == wanted or entry["name"].casefold() == wanted:
                return entry
        return None

    def save_preset(
        self, name: str, settings: dict[str, Any], preset_id: int | None = None, actor: Actor | None = None
    ) -> int:
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            if preset_id is not None:
                before = conn.execute(
                    "SELECT * FROM presets WHERE id = ? AND profile_id = ?", (preset_id, pid)
                ).fetchone()
                if before is not None:
                    conn.execute(
                        "UPDATE presets SET name = ?, settings = ? WHERE id = ?",
                        (name, json.dumps(settings), preset_id),
                    )
                    old = {"name": before["name"], "settings": json.loads(before["settings"])}
                    new = {"name": name, "settings": settings}
                    if old != new:
                        self._log(conn, actor, CHANGE_PRESET, f"preset:{preset_id}", name, old, new, pid=pid)
                    return preset_id
            position = conn.execute(
                "SELECT COALESCE(MAX(position), 0) + 1 FROM presets WHERE profile_id = ?", (pid,)
            ).fetchone()[0]
            cursor = conn.execute(
                "INSERT INTO presets (name, settings, position, profile_id) VALUES (?, ?, ?, ?)",
                (name, json.dumps(settings), position, pid),
            )
            created = int(cursor.lastrowid)
            self._log(
                conn,
                actor,
                CHANGE_PRESET,
                f"preset:{created}",
                name,
                None,
                {"name": name, "settings": settings, "position": position},
                pid=pid,
            )
            return created

    def delete_preset(self, preset_id: int, actor: Actor | None = None) -> None:
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            before = conn.execute("SELECT * FROM presets WHERE id = ? AND profile_id = ?", (preset_id, pid)).fetchone()
            if before is None:
                return
            conn.execute("DELETE FROM presets WHERE id = ?", (preset_id,))
            self._log(
                conn,
                actor,
                CHANGE_PRESET,
                f"preset:{preset_id}",
                before["name"],
                {"name": before["name"], "settings": json.loads(before["settings"]), "position": before["position"]},
                None,
                pid=pid,
            )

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
                "profile_id": row["profile_id"] if row["profile_id"] is not None else self.main_profile,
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
        profile: int | None = None,
    ) -> None:
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT INTO sessions (queue_id, settings, preset_id, auto_items, autoplay_before, started_at,
                   profile_id) VALUES (?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT (queue_id) DO UPDATE SET settings = excluded.settings, preset_id = excluded.preset_id,
                   auto_items = excluded.auto_items, autoplay_before = excluded.autoplay_before,
                   profile_id = excluded.profile_id""",
                (
                    queue_id,
                    json.dumps(settings),
                    preset_id,
                    json.dumps(auto_items),
                    None if autoplay_before is None else int(autoplay_before),
                    int(self._clock()),
                    self._pid(profile),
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
        self,
        song_id: int,
        played_at: int,
        player: str,
        seconds: int,
        completed: bool,
        origin: str = "live",
        profile: int | None = None,
        uri: str | None = None,
        once: bool = False,
    ) -> bool:
        """Note a listen; `uri` is the entry it played through, so a recording split later keeps its plays apart.

        With `once`, a listen of the song on the same player that started within `SAME_LISTEN`
        seconds is the same listen: reported again, or once in part by the backend and then whole by
        the phone. It keeps the longer report and is not noted twice. Returns whether a new one was noted.
        """
        with self.db.transaction() as conn:
            if once:
                known = conn.execute(
                    """SELECT id, seconds, completed FROM plays
                       WHERE song_id = ? AND player = ? AND ABS(played_at - ?) <= ?
                       ORDER BY ABS(played_at - ?) LIMIT 1""",
                    (song_id, player, int(played_at), SAME_LISTEN, int(played_at)),
                ).fetchone()
                if known is not None:
                    conn.execute(
                        "UPDATE plays SET played_at = ?, seconds = ?, completed = ? WHERE id = ?",
                        (
                            int(played_at),
                            max(int(known["seconds"]), int(seconds)),
                            int(bool(known["completed"]) or bool(completed)),
                            known["id"],
                        ),
                    )
                    return False
            conn.execute(
                """INSERT INTO plays (song_id, played_at, player, seconds, completed, origin, profile_id, uri)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (song_id, int(played_at), player, int(seconds), int(completed), origin, self._pid(profile), uri),
            )
            return True


# Where a song plays from: the backend's library, else a provider's catalog. Takes the backend as a parameter.
_PLAY_URI = """COALESCE(
    (SELECT MIN(b.uri) FROM backend_items b INDEXED BY backend_items_song
     WHERE b.song_id = s.id AND b.backend = ? AND b.present = 1),
    (SELECT substr(i.kind, 4) || '://track/' || i.value FROM identifiers i
     INDEXED BY identifiers_song WHERE i.song_id = s.id AND i.kind LIKE 'id:%' ORDER BY i.kind LIMIT 1))"""

# The first artist of a song, as a name and as a key to group by
_FIRST_ARTIST = "COALESCE(json_extract(s.artists, '$[0]'), '')"
_FIRST_ARTIST_KEY = f"lower({_FIRST_ARTIST})"

OWN_PROVIDER = "mixtape"  # albums and artists of a library that lives in Mixtape


# Where an added date comes from, the better first
_SOURCE_RANK = {SOURCE_IMPORT: 3, SOURCE_BACKEND: 2, SOURCE_SEEN: 1}

# Tags a profile can use: its own and the shared ones (needs t. and the profile as argument)
_VISIBLE = "(t.profile_id = ? OR t.shared = 1)"

_FORMER_ORDER = {
    "removed": "ps.removed_at IS NULL, ps.removed_at DESC, s.title_key",
    "added": "ps.added_at IS NULL, ps.added_at DESC, s.title_key",
    "rating": "ps.rating IS NULL, ps.rating DESC, ps.favorite DESC, s.title_key",
    "plays": "plays DESC, s.title_key",
    "title": "s.title_key, s.artist_key, s.id",
}

# Songs the backend no longer has, with something of the main profile worth keeping (needs s. and ps.)
_UNLINKED = "(s.in_library = 0 AND (ps.rating IS NOT NULL OR ps.favorite = 1 OR ps.added_source = 'apple'))"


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


def _song_dict(row: sqlite3.Row, state: dict[str, Any]) -> dict[str, Any]:
    song = dict(row)
    song["artists"] = json.loads(song["artists"])
    song["genres"] = json.loads(song["genres"])
    song["in_backend"] = bool(song["in_library"])
    song["in_library"] = bool(state["in_library"])
    song["rating"] = state["rating"]
    song["rating_at"] = state["rating_at"]
    song["favorite"] = bool(state["favorite"])
    song["favorite_at"] = state["favorite_at"]
    song["added_at"] = state["added_at"]
    song["added_source"] = state["added_source"]
    song["removed_at"] = state["removed_at"]
    return song


def _joined_song_dict(row: sqlite3.Row) -> dict[str, Any]:
    """A song read together with one profile's row (columns of profile_songs joined in)."""
    song = dict(row)
    song["artists"] = json.loads(song["artists"])
    song["genres"] = json.loads(song["genres"])
    song["in_backend"] = bool(song["in_library"])
    song["in_library"] = bool(song.pop("profile_library") or 0)
    song["favorite"] = bool(song["favorite"])
    return song


def own_uri(media_type: str, item_id: str) -> str:
    return f"{OWN_PROVIDER}://{media_type}/{quote(item_id, safe='')}"


def _order(sort: str, reverse: bool, names: str, added: str, released: str, rating: str) -> str:
    """The ORDER BY terms for a sort of `own_items`. The expressions come from the code, never from a caller."""
    keys = [name.strip() for name in names.split(",")]
    if sort == SORT_NAME:
        return ", ".join(f"{key} {'DESC' if reverse else 'ASC'}" for key in keys)
    value = {SORT_ADDED: added, SORT_RELEASED: released, SORT_RATING: rating}[sort]
    return f"{value} IS NULL, {value} {'ASC' if reverse else 'DESC'}, " + ", ".join(keys)


def _own_track(row: sqlite3.Row) -> dict[str, Any]:
    released = row["released"] or ""
    return {
        "media_type": "track",
        "uri": row["play_uri"],
        "item_id": str(row["id"]),
        "provider": OWN_PROVIDER,
        "title": row["title"],
        "version": row["version"],
        "artists": json.loads(row["artists"]),
        "album": row["album"],
        "duration": row["duration"],
        "year": int(released[:4]) if released[:4].isdigit() else None,
        "owner": "",
        "image": row["image"],
        "favorite": bool(row["p_favorite"]),
        "in_library": True,
        "song_id": row["id"],
        "rating": row["p_rating"],
        "released": released or None,
        "added": row["p_added"] if "p_added" in row.keys() else None,  # noqa: SIM118 (a Row has no __contains__ for names)
    }


def _own_album(row: sqlite3.Row) -> dict[str, Any]:
    item_id = json.dumps([row["album_key"], row["artist_key"]], ensure_ascii=False)
    year = row["year"] or ""
    return {
        "media_type": "album",
        "uri": own_uri("album", item_id),
        "item_id": item_id,
        "provider": OWN_PROVIDER,
        "title": row["album"],
        "version": "",
        "artists": [row["artist"]] if row["artist"] else [],
        "album": "",
        "duration": 0,
        "year": int(year) if year.isdigit() else None,
        "owner": "",
        "image": row["image"],
        "favorite": False,
        "in_library": True,
    }


def _own_artist(row: sqlite3.Row) -> dict[str, Any]:
    item_id = json.dumps(row["artist_key"], ensure_ascii=False)
    return {
        "media_type": "artist",
        "uri": own_uri("artist", item_id),
        "item_id": item_id,
        "provider": OWN_PROVIDER,
        "title": row["artist"],
        "version": "",
        "artists": [],
        "album": "",
        "duration": 0,
        "year": None,
        "owner": "",
        "image": row["image"],
        "favorite": False,
        "in_library": True,
    }


def follow_key(name: str) -> str:
    """How followed artists are told apart: the name without case and extra spaces."""
    return " ".join(str(name or "").split()).casefold()


def _follow_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "artist_key": row["artist_key"],
        "uri": row["uri"],
        "source_uri": row["source_uri"],
        "image": row["image"],
        "auto": bool(row["auto"]),
        "new_releases": row["new_releases"],
    }


def _tag_values(source: Any) -> dict[str, Any]:
    """What can change about a tag, from a row or from an entry of the change log."""
    keys = set(source.keys())
    return {
        "name": source["name"],
        "color": source["color"] if "color" in keys else "",
        "shared": bool(source["shared"]) if "shared" in keys else False,
        "editable": bool(source["editable"]) if "editable" in keys else True,
    }


def _tag_dict(row: sqlite3.Row, pid: int) -> dict[str, Any]:
    own = row["profile_id"] == pid
    return {
        "id": row["id"],
        "name": row["name"],
        "color": row["color"],
        "shared": bool(row["shared"]),
        "editable": bool(row["editable"]),
        "can_edit": own or bool(row["shared"] and row["editable"]),
        "own": own,
        "owner": row["profile_id"],
        "owner_name": row["owner_name"] or "",
        "songs": row["songs"],
    }


def _change_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "at": row["at"],
        "user_id": row["user_id"],
        "profile_id": row["profile_id"],
        "origin": row["origin"],
        "kind": row["kind"],
        "subject": row["subject"],
        "label": row["label"],
        "old": None if row["old"] is None else json.loads(row["old"]),
        "new": None if row["new"] is None else json.loads(row["new"]),
        "parent_id": row["parent_id"],
        "undone_by": row["undone_by"],
        "parts": row["parts"],
    }


def _brief(entry: dict[str, Any], reason: str) -> dict[str, Any]:
    """What a result says about a change: which one, about what, and why."""
    return {
        "id": entry["id"],
        "kind": entry["kind"],
        "label": entry["label"],
        "profile_id": entry["profile_id"],
        "reason": reason,
    }


def _undid(found: list[dict[str, Any]], undo_id: int) -> bool:
    """Whether an entry that took something back is matched together with what it took back."""
    return any(entry["undone_by"] == undo_id for entry in found)


def _clean_correction(field: str, value: Any) -> Any:
    """A correction in the shape its field has; empty means none."""
    if value is None:
        return None
    if field in ("artists", "genres"):
        items = [str(item).strip() for item in (value if isinstance(value, list) else str(value).split(";"))]
        items = [item for item in items if item]
        return items or None
    text = " ".join(str(value).split())
    if field == "released" and text and not re.fullmatch(r"\d{4}(-\d{2}(-\d{2})?)?", text):
        raise ValueError(text)
    if field == "version_kind" and text not in VERSION_KINDS:
        raise ValueError(text)
    return text or None


def _song_label(song: sqlite3.Row) -> str:
    """How a song is named in the change log: first artist and title."""
    try:
        artists = json.loads(song["artists"])
    except (TypeError, ValueError):
        artists = []
    first = artists[0] if artists else ""
    return f"{first} – {song['title']}" if first else str(song["title"])


def _clip(name: str) -> str:
    return " ".join(str(name or "").split())[:PROFILE_NAME_MAX]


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
