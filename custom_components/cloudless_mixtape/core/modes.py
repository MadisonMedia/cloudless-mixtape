"""Who leads a profile's library: Music Assistant (the default) or Mixtape.

With Music Assistant leading, a profile's library is what its accounts hold there. With Mixtape
leading, Mixtape keeps the library itself and each account is a partner it compares with, in a
direction of the profile's choice: only read from it, both ways, or only mirror Mixtape onto it.

Changes at a service are found by comparing what each account held at the last look with what it
holds now. Only where Mixtape thinks otherwise does anything happen, so Mixtape's own changes,
which come back from the service a little later, cause nothing.

Whatever Music Assistant must be told goes into `pending_pushes`; the manager sends it and tries
again after the next comparison when it failed. Plain Python, no Home Assistant.
"""

from __future__ import annotations

from collections.abc import Iterable
import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import Actor

if TYPE_CHECKING:
    from .library import Library

SETTING_LIBRARY_MODE = "library_mode"
MODE_MA = "ma"
MODE_MIXTAPE = "mixtape"
MODES = (MODE_MA, MODE_MIXTAPE)

DIRECTION_READ = "read"  # take what the service has, tell it nothing
DIRECTION_BOTH = "both"
DIRECTION_MIRROR = "mirror"  # make the service look like Mixtape, take nothing from it
# Own files: everything there can be found and played, a library holds only what a person adds; nothing goes back
DIRECTION_CATALOG = "catalog"
DIRECTIONS = (DIRECTION_READ, DIRECTION_BOTH, DIRECTION_MIRROR, DIRECTION_CATALOG)
# Music Assistant's providers for own files: it puts every file into its library, so they are a catalog
FILE_PROVIDERS = ("filesystem_",)

REMOVED_REPORT = "report"  # ask in the open questions
REMOVED_REMOVE = "remove"  # take it out of Mixtape's library too
REMOVED_READD = "readd"  # put it back at the service
ON_REMOVED = (REMOVED_REPORT, REMOVED_REMOVE, REMOVED_READD)

# Why a song left a library, where the reason is a category of its own under former songs
REASON_OLD_LIBRARY = "old_library"  # started empty when Mixtape took over
REASON_MIXTAPE_LIBRARY = "mixtape_library"  # kept from Mixtape's library when going back
REASON_ACCOUNT = "account"  # the service dropped it

# Switching: to Mixtape
TAKE = "take"
EMPTY = "empty"
RESUME = "resume"
# Switching back: songs only in Mixtape's library
ONLY_MIXTAPE_ADD = "add"
ONLY_MIXTAPE_KEEP = "keep"
ONLY_MIXTAPE_DISCARD = "discard"
# Switching back: songs only at the service
ONLY_MA_SHOW = "show"
ONLY_MA_REMOVE = "remove"

PUSH_ADD = "add"
PUSH_REMOVE = "remove"
MAX_TRIES = 5

OPEN_ACCOUNT_REMOVED = "account_removed"
# Services Music Assistant cannot remove anything from: it only drops the song from its own library, and its
# next sync brings it back. Apple's interface has no way to delete from a library.
CANNOT_REMOVE = frozenset({"apple_music"})
CHANGE_MODE = "library_mode"
CHANGE_ACCOUNT_SYNC = "account_sync"
SOURCE_ACCOUNT = "account"


def default_on_removed(direction: str) -> str:
    return REMOVED_READD if direction == DIRECTION_MIRROR else REMOVED_REPORT


def is_file_provider(provider: str | None) -> bool:
    """Whether an account is a folder of own files rather than a service."""
    return bool(provider) and str(provider).startswith(FILE_PROVIDERS)


def _default_directions(rows: list[sqlite3.Row]) -> list[str]:
    """What each account of a profile is compared in unless set: own files are a catalog; of the services the
    biggest goes both ways, the others are mirrored."""
    found, first = [], True
    for row in rows:
        if is_file_provider(row["provider"]):
            found.append(DIRECTION_CATALOG)
        else:
            found.append(DIRECTION_BOTH if first else DIRECTION_MIRROR)
            first = False
    return found


class LibraryModes:
    """The part of the library that deals with who leads it. Mixed into `Library`."""

    # ----------------------------------------------------------------- reading

    def library_mode(self: Library, profile: int | None = None) -> str:
        mode = self.get_profile_setting(profile, SETTING_LIBRARY_MODE, MODE_MA)
        return mode if mode in MODES else MODE_MA

    def backend_leads(self: Library, profile: int | None = None) -> bool:
        """Whether a profile's library is the backend's: only the main profile's, and only while it leaves it there."""
        return self._pid(profile) == self.main_profile and self.library_mode(profile) == MODE_MA

    def _mixtape_led(self: Library, conn: sqlite3.Connection) -> set[int]:
        """Profiles that keep their library in Mixtape although they have accounts."""
        return {
            int(row["profile_id"])
            for row in conn.execute(
                "SELECT profile_id FROM profile_settings WHERE key = ? AND value = ?",
                (SETTING_LIBRARY_MODE, json.dumps(MODE_MIXTAPE)),
            )
        }

    def account_settings(self: Library, profile: int | None = None) -> list[dict[str, Any]]:
        """A profile's accounts with the direction they are compared in, as set and as it works out."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self._accounts_by_size(self.db.conn, pid)
            extra = self._extra_at_accounts(self.db.conn, pid)
            left = {
                row["account"]: row["songs"]
                for row in self.db.conn.execute(
                    """SELECT l.account, COUNT(*) AS songs FROM left_at_service l
                       JOIN account_songs s ON s.account = l.account AND s.song_id = l.song_id
                       GROUP BY l.account"""
                )
            }
            removing = {
                row["account"]: row["songs"]
                for row in self.db.conn.execute(
                    """SELECT account, COUNT(*) AS songs FROM pending_pushes WHERE action = ? AND tries < ?
                       GROUP BY account""",
                    (PUSH_REMOVE, MAX_TRIES),
                )
            }
        result = []
        for row, default in zip(rows, _default_directions(rows), strict=True):
            direction = row["direction"] if row["direction"] in DIRECTIONS else None
            effective = direction or default
            on_removed = row["on_removed"] if row["on_removed"] in ON_REMOVED else None
            result.append(
                {
                    "id": row["id"],
                    "provider": row["provider"],
                    "name": row["name"],
                    "songs": row["songs"],
                    "direction": direction,
                    "default_direction": default,
                    "effective_direction": effective,
                    "on_removed": on_removed,
                    "effective_on_removed": on_removed or default_on_removed(effective),
                    # What the account holds beyond the library, and what is on its way out at Music Assistant;
                    # a catalog holds more than any library by its nature
                    "extra": 0 if effective == DIRECTION_CATALOG else len(extra.get(row["id"], set())),
                    "removing": removing.get(row["id"], 0),
                    # Removed in Mixtape, but the service keeps it and Music Assistant cannot delete there
                    "left": left.get(row["id"], 0),
                    "can_remove": row["provider"] not in CANNOT_REMOVE,
                }
            )
        return result

    def _extra_at_accounts(self: Library, conn: sqlite3.Connection, pid: int) -> dict[str, set[int]]:
        """Per account of a profile: the songs it holds that are not in the profile's library nor being removed."""
        here = self._in_library(conn, pid)
        found: dict[str, set[int]] = {}
        for row in conn.execute(
            """SELECT DISTINCT ia.account, b.song_id FROM item_accounts ia
               JOIN backend_items b ON b.backend = ia.backend AND b.item_id = ia.item_id
               JOIN accounts a ON a.id = ia.account
               WHERE b.present = 1 AND b.song_id IS NOT NULL AND COALESCE(a.profile_id, ?) = ?
               AND NOT EXISTS (SELECT 1 FROM pending_pushes p WHERE p.account = ia.account
                               AND p.song_id = b.song_id AND p.action = ? AND p.tries < ?)
               AND NOT EXISTS (SELECT 1 FROM left_at_service l WHERE l.account = ia.account
                               AND l.song_id = b.song_id)""",
            (self.main_profile, pid, PUSH_REMOVE, MAX_TRIES),
        ):
            if int(row["song_id"]) not in here:
                found.setdefault(row["account"], set()).add(int(row["song_id"]))
        return found

    def kept_names(self: Library, profile: int | None = None) -> tuple[set[str], set[str]]:
        """The album and artist keys of a profile's library songs: what the backend's catalog should keep."""
        pid = self._pid(profile)
        with self.db.lock:
            conn = self.db.conn
            albums = {
                row[0]
                for row in conn.execute(
                    """SELECT DISTINCT s.album_key FROM songs s JOIN profile_songs ps ON ps.song_id = s.id
                       WHERE ps.profile_id = ? AND ps.in_library = 1 AND s.album_key != ''""",
                    (pid,),
                )
            }
            artists = {
                row[0]
                for row in conn.execute(
                    """SELECT DISTINCT a.artist_key FROM artists a JOIN song_artists sa ON sa.artist_id = a.id
                       JOIN profile_songs ps ON ps.song_id = sa.song_id WHERE ps.profile_id = ? AND ps.in_library = 1""",
                    (pid,),
                )
            }
        return albums, artists

    def aligns_backend(self: Library, profile: int | None = None) -> bool:
        """Whether aligning reaches Music Assistant's catalog: the main profile's Mixtape-led library, compared
        with at least one account both ways or mirrored. Music Assistant's library is the main account's."""
        pid = self._pid(profile)
        if pid != self.main_profile or self.library_mode(pid) != MODE_MIXTAPE:
            return False
        with self.db.lock:
            directions = self._directions(self.db.conn, pid)
        return any(direction not in (DIRECTION_READ, DIRECTION_CATALOG) for direction, _removed in directions.values())

    def align_accounts(self: Library, profile: int | None = None) -> int:
        """Make the accounts of a Mixtape-led library hold no more than the library: queue the removal of the rest.

        Accounts that are only read are left alone. Returns how many removals were queued.
        """
        pid = self._pid(profile)
        with self.db.transaction() as conn:
            if self.library_mode(pid) != MODE_MIXTAPE:
                raise ValueError("not_mixtape")
            extra = self._extra_at_accounts(conn, pid)
            queued = 0
            for account, (direction, _removed) in self._directions(conn, pid).items():
                if direction in (DIRECTION_READ, DIRECTION_CATALOG) or not extra.get(account):
                    continue
                queued += self._queue_pushes(conn, account, sorted(extra[account]), PUSH_REMOVE, now=None)
            return queued

    def _accounts_by_size(self: Library, conn: sqlite3.Connection, pid: int) -> list[sqlite3.Row]:
        return conn.execute(
            """SELECT a.*, (SELECT COUNT(*) FROM account_songs s WHERE s.account = a.id) AS songs
               FROM accounts a WHERE COALESCE(a.profile_id, ?) = ? ORDER BY songs DESC, a.id""",
            (self.main_profile, pid),
        ).fetchall()

    def _directions(self: Library, conn: sqlite3.Connection, pid: int) -> dict[str, tuple[str, str]]:
        """Each account of a profile: (direction, what to do when the service drops a song)."""
        found = {}
        rows = self._accounts_by_size(conn, pid)
        for row, default in zip(rows, _default_directions(rows), strict=True):
            direction = row["direction"] if row["direction"] in DIRECTIONS else None
            direction = direction or default
            on_removed = row["on_removed"] if row["on_removed"] in ON_REMOVED else default_on_removed(direction)
            found[row["id"]] = (direction, on_removed)
        return found

    # ---------------------------------------------------------------- settings

    def set_account_sync(
        self: Library,
        account: str,
        direction: str | None,
        on_removed: str | None,
        actor: Actor | None = None,
    ) -> bool:
        """Set how an account is compared; None goes back to the default. Returns whether that changed anything."""
        actor = actor or Actor()
        if direction is not None and direction not in DIRECTIONS:
            raise ValueError(direction)
        if on_removed is not None and on_removed not in ON_REMOVED:
            raise ValueError(on_removed)
        with self.db.transaction() as conn:
            row = conn.execute("SELECT * FROM accounts WHERE id = ?", (account,)).fetchone()
            if row is None:
                raise KeyError(account)
            if (row["direction"], row["on_removed"]) == (direction, on_removed):
                return False
            conn.execute(
                "UPDATE accounts SET direction = ?, on_removed = ? WHERE id = ?", (direction, on_removed, account)
            )
            self._log(
                conn,
                actor,
                CHANGE_ACCOUNT_SYNC,
                f"account:{account}",
                row["name"] or account,
                {"direction": row["direction"], "on_removed": row["on_removed"]},
                {"direction": direction, "on_removed": on_removed},
                pid=self._pid(actor.profile_id),
            )
            return True

    # --------------------------------------------------------------- switching

    def _at_accounts(self: Library, conn: sqlite3.Connection, pid: int) -> set[int]:
        """The songs the accounts of a profile hold right now."""
        return {
            int(row["song_id"])
            for row in conn.execute(
                """SELECT DISTINCT b.song_id FROM item_accounts ia
                   JOIN backend_items b ON b.backend = ia.backend AND b.item_id = ia.item_id
                   JOIN accounts a ON a.id = ia.account
                   WHERE b.present = 1 AND b.song_id IS NOT NULL AND COALESCE(a.profile_id, ?) = ?""",
                (self.main_profile, pid),
            )
        }

    def _in_library(self: Library, conn: sqlite3.Connection, pid: int) -> set[int]:
        return {
            int(row["song_id"])
            for row in conn.execute("SELECT song_id FROM profile_songs WHERE profile_id = ? AND in_library = 1", (pid,))
        }

    def mode_state(self: Library, profile: int | None = None) -> dict[str, Any]:
        """What switching would mean for a profile: its mode, its accounts, and the songs on each side."""
        pid = self._pid(profile)
        with self.db.lock:
            conn = self.db.conn
            accounts = self._accounts_by_size(conn, pid)
            here = self._in_library(conn, pid)
            there = self._at_accounts(conn, pid)
            saved = conn.execute("SELECT COUNT(*) FROM saved_library WHERE profile_id = ?", (pid,)).fetchone()[0]
            reasons = {
                row["removed_reason"]: row["songs"]
                for row in conn.execute(
                    """SELECT removed_reason, COUNT(*) AS songs FROM profile_songs
                       WHERE profile_id = ? AND in_library = 0 AND removed_reason IN (?, ?) GROUP BY removed_reason""",
                    (pid, REASON_OLD_LIBRARY, REASON_MIXTAPE_LIBRARY),
                )
            }
            old = sum(reasons.values())
        return {
            "mode": self.library_mode(pid),
            "can_switch": bool(accounts),
            "songs": len(here),
            "at_accounts": len(there),
            "only_mixtape": len(here - there),
            "only_backend": len(there - here),
            "saved": saved,
            "old": old,
            "old_library": reasons.get(REASON_OLD_LIBRARY, 0),
            "mixtape_library": reasons.get(REASON_MIXTAPE_LIBRARY, 0),
            "failed_pushes": self.failed_pushes(pid),
            "accounts": self.account_settings(pid),
        }

    def switch_mode(
        self: Library,
        profile: int | None,
        mode: str,
        how: str = TAKE,
        only_mixtape: str = ONLY_MIXTAPE_KEEP,
        only_backend: str = ONLY_MA_SHOW,
        actor: Actor | None = None,
    ) -> dict[str, Any]:
        """Hand a profile's library to Mixtape or give it back to the backend. Returns what moved.

        To Mixtape: take the library over as it is, start empty, or resume the library kept from the last time.
        Back: songs only in Mixtape go to the backend, stay as a category under former songs, or are dropped;
        songs only at the backend show up again or leave there too. Mixtape's library is kept for later.
        """
        actor = actor or Actor()
        pid = self._pid(profile)
        if mode not in MODES:
            raise ValueError(mode)
        now = int(self._clock())
        with self.db.transaction() as conn:
            if not self._accounts_by_size(conn, pid):
                raise ValueError("no_accounts")
            before = self.library_mode(pid)
            if before == mode:
                return {"changed": False}
            here = self._in_library(conn, pid)
            there = self._at_accounts(conn, pid)
            result: dict[str, Any] = {"changed": True, "mode": mode}
            # First the mode, so that rebuilding the libraries already sees it
            self._put_profile_setting(conn, pid, SETTING_LIBRARY_MODE, mode)
            if mode == MODE_MIXTAPE:
                result.update(self._to_mixtape(conn, pid, how, here, now))
                self._take_snapshot(conn, accounts=[row["id"] for row in self._accounts_by_size(conn, pid)])
            else:
                result.update(self._to_backend(conn, pid, only_mixtape, only_backend, here, there, now))
            self._log(
                conn,
                actor,
                CHANGE_MODE,
                f"profile:{pid}",
                "",
                {"mode": before},
                {"mode": mode, **{k: v for k, v in result.items() if k not in ("changed", "mode")}},
                pid=pid,
            )
            return result

    def _to_mixtape(self: Library, conn: sqlite3.Connection, pid: int, how: str, here: set[int], now: int) -> dict:
        # From now on nothing in the library follows an account by itself
        conn.execute("UPDATE profile_songs SET via_account = 0 WHERE profile_id = ?", (pid,))
        if how == TAKE:
            return {"how": how, "songs": len(here)}
        if how == EMPTY:
            conn.execute(
                """UPDATE profile_songs SET in_library = 0, removed_at = ?, removed_reason = ?
                   WHERE profile_id = ? AND in_library = 1""",
                (now, REASON_OLD_LIBRARY, pid),
            )
            return {"how": how, "songs": 0, "old": len(here)}
        if how != RESUME:
            raise ValueError(how)
        saved = {
            int(row["song_id"]): row["added_at"]
            for row in conn.execute("SELECT * FROM saved_library WHERE profile_id = ?", (pid,))
        }
        if not saved:
            raise ValueError("nothing_saved")
        gone = here - set(saved)
        conn.executemany(
            """UPDATE profile_songs SET in_library = 0, removed_at = ?, removed_reason = ?
               WHERE profile_id = ? AND song_id = ?""",
            [(now, REASON_OLD_LIBRARY, pid, song_id) for song_id in gone],
        )
        conn.executemany(
            """INSERT INTO profile_songs (profile_id, song_id, in_library, added_at, added_source)
               VALUES (?, ?, 1, ?, ?)
               ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1, removed_at = NULL,
               removed_reason = NULL, added_at = COALESCE(excluded.added_at, profile_songs.added_at)""",
            [(pid, song_id, added_at or now, SOURCE_ACCOUNT) for song_id, added_at in saved.items()],
        )
        conn.execute("DELETE FROM saved_library WHERE profile_id = ?", (pid,))
        return {"how": how, "songs": len(saved), "old": len(gone)}

    def _to_backend(
        self: Library,
        conn: sqlite3.Connection,
        pid: int,
        only_mixtape: str,
        only_backend: str,
        here: set[int],
        there: set[int],
        now: int,
    ) -> dict:
        if only_mixtape not in (ONLY_MIXTAPE_ADD, ONLY_MIXTAPE_KEEP, ONLY_MIXTAPE_DISCARD):
            raise ValueError(only_mixtape)
        if only_backend not in (ONLY_MA_SHOW, ONLY_MA_REMOVE):
            raise ValueError(only_backend)
        # Mixtape's library is kept, to be resumed later
        conn.execute("DELETE FROM saved_library WHERE profile_id = ?", (pid,))
        conn.execute(
            """INSERT INTO saved_library (profile_id, song_id, added_at)
               SELECT profile_id, song_id, added_at FROM profile_songs WHERE profile_id = ? AND in_library = 1""",
            (pid,),
        )
        mine = sorted(here - there)
        theirs = sorted(there - here)
        directions = self._directions(conn, pid)
        main_account = next((a for a, (d, _r) in directions.items() if d != DIRECTION_CATALOG), None)
        if only_mixtape == ONLY_MIXTAPE_ADD and main_account is not None:
            # They stay in the library until the backend has them, then they follow the account
            self._queue_pushes(conn, main_account, mine, PUSH_ADD, now)
        else:
            conn.executemany(
                """UPDATE profile_songs SET in_library = 0, removed_at = ?, removed_reason = ?
                   WHERE profile_id = ? AND song_id = ?""",
                [
                    (now, REASON_MIXTAPE_LIBRARY if only_mixtape == ONLY_MIXTAPE_KEEP else None, pid, song_id)
                    for song_id in mine
                ],
            )
        if only_backend == ONLY_MA_REMOVE:
            for account, (direction, _removed) in directions.items():
                if direction != DIRECTION_CATALOG:
                    self._queue_pushes(conn, account, theirs, PUSH_REMOVE, now)
        # The library follows the accounts again
        conn.executemany(
            "UPDATE profile_songs SET via_account = 1 WHERE profile_id = ? AND song_id = ? AND in_library = 1",
            [(pid, song_id) for song_id in here & there],
        )
        if only_backend == ONLY_MA_SHOW:
            self._rebuild_memberships(conn)
        return {"only_mixtape": only_mixtape, "moved": len(mine), "only_backend": only_backend, "theirs": len(theirs)}

    # ------------------------------------------------------- changes at services

    def _take_snapshot(self: Library, conn: sqlite3.Connection, accounts: Iterable[str] | None = None) -> None:
        """Remember what accounts hold now, so the next look sees only what changed after."""
        now = int(self._clock())
        chosen = (
            list(accounts) if accounts is not None else [row["id"] for row in conn.execute("SELECT id FROM accounts")]
        )
        for account in chosen:
            conn.execute("DELETE FROM account_songs WHERE account = ?", (account,))
            conn.execute(
                """INSERT OR IGNORE INTO account_songs (account, song_id)
                   SELECT DISTINCT ia.account, b.song_id FROM item_accounts ia
                   JOIN backend_items b ON b.backend = ia.backend AND b.item_id = ia.item_id
                   WHERE ia.account = ? AND b.present = 1 AND b.song_id IS NOT NULL""",
                (account,),
            )
            conn.execute("UPDATE accounts SET snapshot_at = ? WHERE id = ?", (now, account))

    def process_account_changes(self: Library) -> dict[str, int]:
        """After a look at the backend: act on what the services of Mixtape-led profiles added or dropped.

        Returns counts of what happened. What the backend must be told is queued in `pending_pushes`.
        """
        counts = {"added": 0, "removed": 0, "reported": 0, "readded": 0}
        now = int(self._clock())
        main = self.main_profile
        with self.db.transaction() as conn:
            led = self._mixtape_led(conn)
            for account in conn.execute("SELECT * FROM accounts").fetchall():
                if account["snapshot_at"] is None:
                    self._take_snapshot(conn, [account["id"]])
                    continue
                pid = account["profile_id"] if account["profile_id"] is not None else main
                if pid not in led:
                    # Switching to Mixtape takes a fresh look itself
                    continue
                before = {
                    int(row["song_id"])
                    for row in conn.execute("SELECT song_id FROM account_songs WHERE account = ?", (account["id"],))
                }
                self._take_snapshot(conn, [account["id"]])
                after = {
                    int(row["song_id"])
                    for row in conn.execute("SELECT song_id FROM account_songs WHERE account = ?", (account["id"],))
                }
                direction, on_removed = self._directions(conn, pid).get(account["id"], (DIRECTION_BOTH, REMOVED_REPORT))
                if direction == DIRECTION_CATALOG:
                    # Files coming and going change no library: a song without them has other sources or none
                    continue
                here = self._in_library(conn, pid)
                # What the profile once had and took out stays out when a service brings it back: Apple
                # keeps what Mixtape removes, and Music Assistant's next sync returns it
                gone = {
                    int(row["song_id"])
                    for row in conn.execute(
                        """SELECT song_id FROM profile_songs WHERE profile_id = ? AND in_library = 0
                           AND removed_at IS NOT NULL""",
                        (pid,),
                    )
                }
                came = sorted((after - before) - here - gone)
                went = sorted((before - after) & here)
                if direction in (DIRECTION_READ, DIRECTION_BOTH) and came:
                    self._account_brings(conn, pid, account, came, now)
                    counts["added"] += len(came)
                if not went:
                    continue
                if on_removed == REMOVED_REMOVE and direction != DIRECTION_MIRROR:
                    self._account_drops(conn, pid, account, went, now)
                    counts["removed"] += len(went)
                elif on_removed == REMOVED_READD and direction != DIRECTION_READ:
                    self._queue_pushes(conn, account["id"], went, PUSH_ADD, now)
                    counts["readded"] += len(went)
                else:
                    conn.executemany(
                        """INSERT INTO open_items (profile_id, kind, origin, song_id, other_id, data, created_at)
                           VALUES (?, ?, 'sync', ?, NULL, ?, ?)
                           ON CONFLICT (kind, song_id, other_id) DO UPDATE SET state = 'open',
                           profile_id = excluded.profile_id, data = excluded.data, created_at = excluded.created_at""",
                        [
                            (
                                pid,
                                OPEN_ACCOUNT_REMOVED,
                                song_id,
                                json.dumps({"account": account["id"], "name": account["name"]}),
                                now,
                            )
                            for song_id in went
                        ],
                    )
                    counts["reported"] += len(went)
        return counts

    def _account_brings(
        self: Library, conn: sqlite3.Connection, pid: int, account: sqlite3.Row, song_ids: list[int], now: int
    ) -> None:
        """Songs that turned up at a service go into a Mixtape-led library."""
        from .library import CHANGE_LIBRARY, _song_label

        sync = Actor(pid, None, "sync")
        group = self._log(
            conn,
            sync,
            CHANGE_LIBRARY,
            f"account:{account['id']}",
            account["name"] or account["id"],
            {"in_library": False, "songs": len(song_ids)},
            {"in_library": True, "songs": len(song_ids)},
            pid=pid,
        )
        for song_id in song_ids:
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            if song is None:
                continue
            conn.execute(
                """INSERT INTO profile_songs (profile_id, song_id, in_library, added_at, added_source)
                   VALUES (?, ?, 1, ?, ?)
                   ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1, removed_at = NULL,
                   removed_reason = NULL, added_at = COALESCE(profile_songs.added_at, excluded.added_at),
                   added_source = COALESCE(profile_songs.added_source, excluded.added_source)""",
                (pid, song_id, now, SOURCE_ACCOUNT),
            )
            self._log(
                conn, sync, CHANGE_LIBRARY, f"song:{song_id}", _song_label(song), {"in_library": False},
                {"in_library": True}, group, pid,
            )  # fmt: skip

    def _account_drops(
        self: Library, conn: sqlite3.Connection, pid: int, account: sqlite3.Row, song_ids: list[int], now: int
    ) -> None:
        """Songs a service dropped leave a Mixtape-led library, when the profile wants that."""
        from .library import CHANGE_LIBRARY, _song_label

        sync = Actor(pid, None, "sync")
        group = self._log(
            conn,
            sync,
            CHANGE_LIBRARY,
            f"account:{account['id']}",
            account["name"] or account["id"],
            {"in_library": True, "songs": len(song_ids)},
            {"in_library": False, "songs": len(song_ids)},
            pid=pid,
        )
        for song_id in song_ids:
            song = conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()
            conn.execute(
                """UPDATE profile_songs SET in_library = 0, removed_at = ?, removed_reason = ?
                   WHERE profile_id = ? AND song_id = ?""",
                (now, REASON_ACCOUNT, pid, song_id),
            )
            if song is not None:
                self._log(
                    conn, sync, CHANGE_LIBRARY, f"song:{song_id}", _song_label(song), {"in_library": True},
                    {"in_library": False}, group, pid,
                )  # fmt: skip

    def resolve_account_item(self: Library, conn: sqlite3.Connection, item: sqlite3.Row, action: str) -> None:
        """Answer "the service dropped this song": remove it here too, keep it, or put it back at the service."""
        data = json.loads(item["data"] or "{}")
        pid = item["profile_id"] if item["profile_id"] is not None else self.main_profile
        now = int(self._clock())
        if action == "remove":
            account = conn.execute("SELECT * FROM accounts WHERE id = ?", (data.get("account"),)).fetchone()
            if account is not None:
                self._account_drops(conn, pid, account, [item["song_id"]], now)
            else:
                conn.execute(
                    "UPDATE profile_songs SET in_library = 0, removed_at = ? WHERE profile_id = ? AND song_id = ?",
                    (now, pid, item["song_id"]),
                )
        elif action == "readd":
            if data.get("account"):
                self._queue_pushes(conn, data["account"], [item["song_id"]], PUSH_ADD, now)
        elif action != "keep":
            raise ValueError(action)
        # The answer stays: a mirrored account does not get back what the profile chose to keep out of it
        conn.execute(
            "UPDATE open_items SET state = 'done', data = ? WHERE id = ?",
            (json.dumps({**data, "answer": action}), item["id"]),
        )

    # ------------------------------------------------------------------ pushes

    def library_pushes(self: Library, pid: int, song_ids: Iterable[int], in_library: bool) -> int:
        """Queue what a Mixtape-led library's change means for accounts compared both ways or mirrored."""
        with self.db.transaction() as conn:
            if self.library_mode(pid) != MODE_MIXTAPE:
                return 0
            ids = list(song_ids)
            queued = 0
            for account, (direction, _removed) in self._directions(conn, pid).items():
                if direction in (DIRECTION_READ, DIRECTION_CATALOG):
                    continue
                queued += self._queue_pushes(conn, account, ids, PUSH_ADD if in_library else PUSH_REMOVE, now=None)
            return queued

    def _queue_pushes(
        self: Library, conn: sqlite3.Connection, account: str, song_ids: Iterable[int], action: str, now: int | None
    ) -> int:
        at = int(self._clock()) if now is None else now
        rows = [(account, song_id, action, at) for song_id in song_ids]
        conn.executemany(
            """INSERT INTO pending_pushes (account, song_id, action, tries, error, at) VALUES (?, ?, ?, 0, '', ?)
               ON CONFLICT (account, song_id) DO UPDATE SET action = excluded.action, tries = 0, error = '',
               at = excluded.at""",
            rows,
        )
        return len(rows)

    def pending_pushes(self: Library, limit: int = 200) -> list[dict[str, Any]]:
        """What the backend must still be told, with what it needs: the account's provider id or library entries."""
        with self.db.lock:
            conn = self.db.conn
            rows = conn.execute(
                """SELECT p.*, a.provider FROM pending_pushes p LEFT JOIN accounts a ON a.id = p.account
                   WHERE p.tries < ? ORDER BY p.at, p.song_id LIMIT ?""",
                (MAX_TRIES, limit),
            ).fetchall()
            result = []
            for row in rows:
                provider_ids = [
                    r["value"]
                    for r in conn.execute(
                        "SELECT value FROM identifiers WHERE song_id = ? AND kind = ? ORDER BY value",
                        (row["song_id"], f"id:{row['provider']}"),
                    )
                ]
                items = [
                    r["item_id"]
                    for r in conn.execute(
                        """SELECT b.item_id FROM backend_items b WHERE b.song_id = ? AND b.backend = ?
                           AND b.present = 1 ORDER BY b.item_id""",
                        (row["song_id"], self.backend),
                    )
                ]
                # An own file the library holds: a service has nothing to take when its catalog lacks the song
                own_file = any(
                    is_file_provider(r["kind"].removeprefix("id:"))
                    for r in conn.execute(
                        "SELECT kind FROM identifiers WHERE song_id = ? AND kind LIKE 'id:%'", (row["song_id"],)
                    )
                )
                result.append(
                    {
                        "account": row["account"],
                        "provider": row["provider"],
                        "song_id": row["song_id"],
                        "action": row["action"],
                        "provider_ids": provider_ids,
                        "library_items": items,
                        "tries": row["tries"],
                        "own_file": own_file,
                    }
                )
        return result

    def push_done(self: Library, account: str, song_id: int) -> None:
        """A change reached the backend. A removal at a service that keeps everything is remembered there."""
        with self.db.transaction() as conn:
            row = conn.execute(
                """SELECT p.action, a.provider FROM pending_pushes p LEFT JOIN accounts a ON a.id = p.account
                   WHERE p.account = ? AND p.song_id = ?""",
                (account, song_id),
            ).fetchone()
            conn.execute("DELETE FROM pending_pushes WHERE account = ? AND song_id = ?", (account, song_id))
            if row is None:
                return
            if row["action"] == PUSH_REMOVE and row["provider"] in CANNOT_REMOVE:
                conn.execute(
                    "INSERT OR REPLACE INTO left_at_service (account, song_id, at) VALUES (?, ?, ?)",
                    (account, song_id, int(self._clock())),
                )
            elif row["action"] == PUSH_ADD:
                conn.execute("DELETE FROM left_at_service WHERE account = ? AND song_id = ?", (account, song_id))

    def left_at_services(self: Library, profile: int | None = None) -> list[dict[str, Any]]:
        """Songs a profile's library removed that its accounts still hold, to delete in the service's own app."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT DISTINCT s.id, s.title, s.artists, s.album, a.id AS account, a.name, a.provider
                   FROM left_at_service l
                   JOIN account_songs x ON x.account = l.account AND x.song_id = l.song_id
                   JOIN accounts a ON a.id = l.account
                   JOIN songs s ON s.id = l.song_id
                   WHERE COALESCE(a.profile_id, ?) = ?
                   ORDER BY s.artist_key, s.title_key, s.id""",
                (self.main_profile, pid),
            ).fetchall()
        return [
            {
                "song_id": row["id"],
                "title": row["title"],
                "artists": json.loads(row["artists"]),
                "album": row["album"],
                "account": row["account"],
                "name": row["name"],
                "provider": row["provider"],
            }
            for row in rows
        ]

    def push_failed(self: Library, account: str, song_id: int, error: str, final: bool = False) -> None:
        """Note a failed push; a final failure (e.g. not in the service's catalog) is not tried again."""
        with self.db.transaction() as conn:
            conn.execute(
                """UPDATE pending_pushes SET tries = CASE WHEN ? THEN ? ELSE tries + 1 END, error = ?
                   WHERE account = ? AND song_id = ?""",
                (final, MAX_TRIES, error[:200], account, song_id),
            )

    def failed_pushes(self: Library, profile: int | None = None) -> int:
        """Changes Music Assistant did not take for good, for the accounts of a profile."""
        pid = self._pid(profile)
        with self.db.lock:
            return self.db.conn.execute(
                """SELECT COUNT(*) FROM pending_pushes p JOIN accounts a ON a.id = p.account
                   WHERE p.tries >= ? AND COALESCE(a.profile_id, ?) = ?""",
                (MAX_TRIES, self.main_profile, pid),
            ).fetchone()[0]
