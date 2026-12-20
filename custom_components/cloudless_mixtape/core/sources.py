"""Where a song plays from: the accounts a profile may use, in the order it prefers, and what is not available.

A profile may use its own accounts, accounts shared with it, and the accounts of profiles whose
library Music Assistant leads (there the library is the household's, as it always was). A song
plays from the first account in the profile's order that has it: an entry of that account's
library, else the song's id in that service's catalog. Without any, the song is not available.

A library Music Assistant leads keeps playing as it always did: Music Assistant picks the source.
Plain Python, no Home Assistant.
"""

from __future__ import annotations

from collections.abc import Iterable
import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import Actor
from .modes import MODE_MIXTAPE, SETTING_LIBRARY_MODE, is_file_provider

if TYPE_CHECKING:
    from .library import Library

SETTING_SOURCE_ORDER = "source_order"
CHANGE_SHARING = "account_sharing"
_CHUNK = 500


class LibrarySources:
    """The part of the library that picks sources. Mixed into `Library`."""

    # ---------------------------------------------------------------- accounts

    def _usable_accounts(self: Library, conn: sqlite3.Connection, pid: int) -> list[dict[str, Any]]:
        """The accounts a profile may play from, in its order: by service as it ranks them, its own first."""
        main = self.main_profile
        led = {
            int(row["profile_id"])
            for row in conn.execute(
                "SELECT profile_id FROM profile_settings WHERE key = ? AND value = ?",
                (SETTING_LIBRARY_MODE, json.dumps(MODE_MIXTAPE)),
            )
        }
        shares = {
            row["account"] for row in conn.execute("SELECT account FROM account_shares WHERE profile_id = ?", (pid,))
        }
        rows = conn.execute(
            """SELECT a.*, (SELECT COUNT(*) FROM account_songs s WHERE s.account = a.id) AS songs
               FROM accounts a ORDER BY songs DESC, a.id"""
        ).fetchall()
        usable = []
        for row in rows:
            owner = row["profile_id"] if row["profile_id"] is not None else main
            own = owner == pid
            # Own files are a catalog for the household, like a service everybody may play from
            files = is_file_provider(row["provider"])
            if own or files or row["shared"] or row["id"] in shares or owner not in led:
                usable.append(
                    {"id": row["id"], "provider": row["provider"], "own": own, "owner": owner, "files": files}
                )
        order = self._source_order(conn, pid, usable)
        rank = {provider: index for index, provider in enumerate(order)}
        usable.sort(key=lambda entry: (rank.get(entry["provider"], len(rank)), not entry["own"]))
        return usable

    def _source_order(self: Library, conn: sqlite3.Connection, pid: int, usable: list[dict[str, Any]]) -> list[str]:
        """The services in the order a profile prefers them; services it did not rank follow, its own first."""
        row = conn.execute(
            "SELECT value FROM profile_settings WHERE profile_id = ? AND key = ?", (pid, SETTING_SOURCE_ORDER)
        ).fetchone()
        chosen = [str(p) for p in json.loads(row["value"])] if row is not None else []
        rest = [entry["provider"] for entry in sorted(usable, key=lambda entry: not entry["own"])]
        return list(dict.fromkeys([*chosen, *rest]))

    def source_settings(self: Library, profile: int | None = None) -> dict[str, Any]:
        """A profile's order of services, the accounts it may use, and with whom its own accounts are shared."""
        pid = self._pid(profile)
        main = self.main_profile
        with self.db.lock:
            conn = self.db.conn
            usable = self._usable_accounts(conn, pid)
            order = self._source_order(conn, pid, usable)
            chosen = conn.execute(
                "SELECT value FROM profile_settings WHERE profile_id = ? AND key = ?", (pid, SETTING_SOURCE_ORDER)
            ).fetchone()
            own = conn.execute(
                "SELECT * FROM accounts WHERE COALESCE(profile_id, ?) = ? ORDER BY id", (main, pid)
            ).fetchall()
            shares: dict[str, list[int]] = {}
            for row in conn.execute("SELECT * FROM account_shares ORDER BY profile_id"):
                shares.setdefault(row["account"], []).append(int(row["profile_id"]))
        return {
            "order": order,
            "custom_order": chosen is not None,
            "usable": [
                {"id": e["id"], "provider": e["provider"], "own": e["own"], "owner": e["owner"]} for e in usable
            ],
            "own": [
                {
                    "id": row["id"],
                    "provider": row["provider"],
                    "name": row["name"],
                    "everyone": bool(row["shared"]),
                    "profiles": shares.get(row["id"], []),
                }
                for row in own
            ],
        }

    def set_source_order(self: Library, profile: int | None, providers: list[str] | None) -> None:
        """Rank the services a profile plays from; None goes back to the default (its own accounts first)."""
        pid = self._pid(profile)
        with self.db.transaction() as conn:
            if providers is None:
                conn.execute(
                    "DELETE FROM profile_settings WHERE profile_id = ? AND key = ?", (pid, SETTING_SOURCE_ORDER)
                )
            else:
                self._put_profile_setting(conn, pid, SETTING_SOURCE_ORDER, list(dict.fromkeys(providers)))

    def set_account_sharing(
        self: Library, account: str, everyone: bool, profiles: Iterable[int], actor: Actor | None = None
    ) -> bool:
        """Let every profile, or some, play from an account. Returns whether that changed anything."""
        actor = actor or Actor()
        chosen = sorted({int(p) for p in profiles})
        with self.db.transaction() as conn:
            row = conn.execute("SELECT * FROM accounts WHERE id = ?", (account,)).fetchone()
            if row is None:
                raise KeyError(account)
            known = {int(r["id"]) for r in conn.execute("SELECT id FROM profiles")}
            if any(p not in known for p in chosen):
                raise KeyError("profile")
            before = sorted(
                int(r["profile_id"])
                for r in conn.execute("SELECT profile_id FROM account_shares WHERE account = ?", (account,))
            )
            if bool(row["shared"]) == everyone and before == chosen:
                return False
            conn.execute("UPDATE accounts SET shared = ? WHERE id = ?", (int(everyone), account))
            conn.execute("DELETE FROM account_shares WHERE account = ?", (account,))
            conn.executemany(
                "INSERT INTO account_shares (account, profile_id) VALUES (?, ?)", [(account, p) for p in chosen]
            )
            self._log(
                conn,
                actor,
                CHANGE_SHARING,
                f"account:{account}",
                row["name"] or account,
                {"everyone": bool(row["shared"]), "profiles": before},
                {"everyone": everyone, "profiles": chosen},
                pid=self._pid(actor.profile_id),
            )
            return True

    # ----------------------------------------------------------------- sources

    def _source_map(
        self: Library, conn: sqlite3.Connection, pid: int, song_ids: list[int]
    ) -> dict[int, tuple[str | None, set[str]]]:
        """For each song: the address it plays from for a profile (None: not available), and the services that have it."""
        usable = self._usable_accounts(conn, pid)
        # Entries no account names are the main profile's, and everybody's while Music Assistant leads it
        unnamed_usable = pid == self.main_profile or self.library_mode(self.main_profile) != MODE_MIXTAPE
        items: dict[int, list[tuple[str, set[str]]]] = {}
        ids: dict[int, dict[str, str]] = {}
        for start in range(0, len(song_ids), _CHUNK):
            chunk = song_ids[start : start + _CHUNK]
            marks = ",".join("?" * len(chunk))
            for row in conn.execute(
                f"""SELECT b.song_id, b.uri, GROUP_CONCAT(ia.account) AS accounts FROM backend_items b
                    LEFT JOIN item_accounts ia ON ia.backend = b.backend AND ia.item_id = b.item_id
                    WHERE b.backend = ? AND b.present = 1 AND b.song_id IN ({marks})
                    GROUP BY b.item_id ORDER BY b.item_id""",
                (self.backend, *chunk),
            ):
                accounts = set((row["accounts"] or "").split(",")) - {""}
                items.setdefault(int(row["song_id"]), []).append((row["uri"], accounts))
            for row in conn.execute(
                f"""SELECT song_id, kind, value FROM identifiers WHERE kind LIKE 'id:%' AND song_id IN ({marks})
                    ORDER BY kind, value""",
                chunk,
            ):
                ids.setdefault(int(row["song_id"]), {}).setdefault(row["kind"][3:], row["value"])
        providers_of = {entry["id"]: entry["provider"] for entry in usable}
        result: dict[int, tuple[str | None, set[str]]] = {}
        for song_id in song_ids:
            entries = items.get(song_id, [])
            own_ids = ids.get(song_id, {})
            services = {providers_of[a] for _, accounts in entries for a in accounts if a in providers_of}
            services |= {p for p in own_ids if p in providers_of.values()}
            uri: str | None = None
            for account in usable:
                held = next((u for u, accounts in entries if account["id"] in accounts), None)
                if held:
                    uri = held
                    break
                if account["provider"] in own_ids:
                    uri = f"{account['id']}://track/{own_ids[account['provider']]}"
                    break
            if uri is None and unnamed_usable:
                # While Music Assistant leads the main library, anything it has plays as it always did:
                # an entry no account names, any entry, or the song's id in a service's catalog
                uri = next((u for u, accounts in entries if not accounts), None) or min(
                    (u for u, _ in entries), default=None
                )
                if uri is None and own_ids:
                    provider = min(own_ids)
                    uri = f"{provider}://track/{own_ids[provider]}"
            result[song_id] = (uri, services)
        return result

    def play_sources(self: Library, profile: int | None, song_ids: Iterable[int]) -> dict[int, str | None]:
        """The address each song plays from for a profile; None where it is not available."""
        pid = self._pid(profile)
        with self.db.lock:
            return {song_id: uri for song_id, (uri, _) in self._source_map(self.db.conn, pid, list(song_ids)).items()}

    def unavailable(
        self: Library, profile: int | None = None, provider: str | None = None, limit: int = 50, offset: int = 0
    ) -> dict[str, Any]:
        """Songs of a profile's library that cannot play, or, with `provider`, that this service does not have.

        Returns a page of them, how many there are, and per usable service how many it lacks.
        """
        pid = self._pid(profile)
        with self.db.lock:
            conn = self.db.conn
            song_ids = [
                int(row["song_id"])
                for row in conn.execute(
                    "SELECT song_id FROM profile_songs WHERE profile_id = ? AND in_library = 1 ORDER BY song_id",
                    (pid,),
                )
            ]
            sources = self._source_map(conn, pid, song_ids)
            providers = list(dict.fromkeys(entry["provider"] for entry in self._usable_accounts(conn, pid)))
            missing = {p: [s for s, (_, services) in sources.items() if p not in services] for p in providers}
            nowhere = [song_id for song_id, (uri, _) in sources.items() if uri is None]
            chosen = missing.get(provider, []) if provider else nowhere
            page = chosen[offset : offset + limit]
            rows = (
                {
                    int(row["id"]): row
                    for row in conn.execute(f"SELECT * FROM songs WHERE id IN ({','.join('?' * len(page))})", page)
                }
                if page
                else {}
            )
        items = [
            {
                "song_id": song_id,
                "title": rows[song_id]["title"],
                "artists": json.loads(rows[song_id]["artists"]),
                "album": rows[song_id]["album"],
                "image": rows[song_id]["image"],
                "duration": rows[song_id]["duration"],
                "services": sorted(sources[song_id][1]),
            }
            for song_id in page
            if song_id in rows
        ]
        return {
            "items": items,
            "total": len(chosen),
            "offset": offset,
            "more": offset + len(items) < len(chosen),
            "nowhere": len(nowhere),
            "missing": {p: len(songs) for p, songs in missing.items()},
        }

    def not_playable(self: Library, profile: int | None, results: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Of songs found outside the services, those the profile cannot play: unknown, or known but unavailable.

        Known songs carry their song id, so the card can show what the library knows about them.
        """
        from .normalize import artist_key, normalize_isrc, title_key

        pid = self._pid(profile)
        kept = []
        with self.db.lock:
            conn = self.db.conn
            for result in results:
                song_id = None
                for isrc in result.get("isrcs") or []:
                    row = conn.execute(
                        "SELECT song_id FROM identifiers WHERE kind = 'isrc' AND value = ?", (normalize_isrc(isrc),)
                    ).fetchone()
                    if row is not None:
                        song_id = int(row["song_id"])
                        break
                if song_id is None:
                    row = conn.execute(
                        "SELECT id FROM songs WHERE title_key = ? AND artist_key = ? ORDER BY in_library DESC LIMIT 1",
                        (title_key(result["title"]), artist_key(result["artists"])),
                    ).fetchone()
                    song_id = int(row["id"]) if row is not None else None
                if song_id is not None and self._source_map(conn, pid, [song_id])[song_id][0] is not None:
                    continue
                kept.append({**result, "song_id": song_id})
        return kept
