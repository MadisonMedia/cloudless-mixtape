"""Playlists of a library Mixtape leads: its own, taken over from the services and mirrored back.

When Mixtape leads a library, the playlists a person can change at Music Assistant become
Mixtape's. At each comparison Mixtape looks at both sides: if only the service changed a playlist,
Mixtape takes the change; if Mixtape changed it, Mixtape's version goes back to the service (unless
mirroring is off for that playlist). Playlists Mixtape creates are created at the service too.
Automatic playlists of the services stay there and are only shown. Plain Python, no Home Assistant.
"""

from __future__ import annotations

from collections.abc import Iterable
import json
import sqlite3
from typing import TYPE_CHECKING, Any

from .models import Actor

if TYPE_CHECKING:
    from .library import Library

CHANGE_OWN_PLAYLIST = "own_playlist"
NAME_MAX = 120


class LibraryPlaylists:
    """The part of the library that keeps Mixtape's own playlists. Mixed into `Library`."""

    # ---------------------------------------------------------------- reading

    def own_playlists(self: Library, profile: int | None = None) -> list[dict[str, Any]]:
        """A profile's playlists and those others share, with how many songs they hold and who may change them."""
        pid = self._pid(profile)
        with self.db.lock:
            rows = self.db.conn.execute(
                """SELECT p.*, pr.name AS owner_name,
                   (SELECT COUNT(*) FROM playlist_songs s WHERE s.playlist_id = p.id) AS songs,
                   (SELECT so.image FROM playlist_songs s JOIN songs so ON so.id = s.song_id
                    WHERE s.playlist_id = p.id AND so.image IS NOT NULL ORDER BY s.position LIMIT 1) AS image
                   FROM playlists p LEFT JOIN profiles pr ON pr.id = p.profile_id
                   WHERE p.profile_id = ? OR p.shared = 1
                   ORDER BY p.profile_id != ?, p.name COLLATE NOCASE, p.id""",
                (pid, pid),
            ).fetchall()
        return [
            {
                "id": row["id"],
                "name": row["name"],
                "songs": row["songs"],
                "image": row["image"],
                "mirror": bool(row["mirror"]),
                "linked": row["backend_item"] is not None,
                "changed_at": row["changed_at"],
                "synced_at": row["synced_at"],
                "own": row["profile_id"] == pid,
                "owner": row["profile_id"],
                "owner_name": row["owner_name"] or "",
                "shared": bool(row["shared"]),
                "editable": bool(row["editable"]),
                "can_edit": row["profile_id"] == pid or bool(row["shared"] and row["editable"]),
            }
            for row in rows
        ]

    def playlist_song_ids(self: Library, playlist_id: int, profile: int | None = None) -> list[int]:
        pid = self._pid(profile)
        with self.db.lock:
            conn = self.db.conn
            self._own_playlist(conn, playlist_id, pid)
            return [
                int(row["song_id"])
                for row in conn.execute(
                    "SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position", (playlist_id,)
                )
            ]

    def _own_playlist(
        self: Library, conn: sqlite3.Connection, playlist_id: int, pid: int, need: str = "read"
    ) -> sqlite3.Row:
        """A playlist a profile may use: its own, or one shared with all.

        `need` is "read", "edit" (songs and name: shared ones only when others may change them)
        or "owner" (mirroring, sharing, deleting). KeyError if the profile cannot see it,
        PermissionError if it may not do that.
        """
        row = conn.execute("SELECT * FROM playlists WHERE id = ?", (playlist_id,)).fetchone()
        if row is None or (row["profile_id"] != pid and not row["shared"]):
            raise KeyError(playlist_id)
        if row["profile_id"] == pid or need == "read" or (need == "edit" and row["editable"]):
            return row
        raise PermissionError(playlist_id)

    # ---------------------------------------------------------------- editing

    def create_own_playlist(
        self: Library, name: str, song_ids: Iterable[int] = (), mirror: bool = True, actor: Actor | None = None
    ) -> int:
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        name = _clean_name(name)
        now = int(self._clock())
        with self.db.transaction() as conn:
            playlist_id = int(
                conn.execute(
                    """INSERT INTO playlists (profile_id, name, mirror, changed_at, dirty, created_at)
                       VALUES (?, ?, ?, ?, 1, ?)""",
                    (pid, name, int(mirror), now, now),
                ).lastrowid
            )
            self._put_songs(conn, playlist_id, list(song_ids))
            self._log(
                conn, actor, CHANGE_OWN_PLAYLIST, f"playlist:{playlist_id}", name, None, {"created": True}, pid=pid
            )
            return playlist_id

    def change_own_playlist(
        self: Library,
        playlist_id: int,
        actor: Actor | None = None,
        *,
        name: str | None = None,
        mirror: bool | None = None,
        add: Iterable[int] = (),
        remove_positions: Iterable[int] = (),
        order: list[int] | None = None,
        shared: bool | None = None,
        editable: bool | None = None,
    ) -> dict[str, Any]:
        """Rename, mirror or not, add songs at the end, take positions out (counted from 0), or set a new order.

        The owner also shares it with all profiles or not, and lets others change it or not. Others
        change a shared one only when allowed; the change log keeps it under the owner's profile.
        """
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        now = int(self._clock())
        remove_positions = list(remove_positions)
        add = list(add)
        with self.db.transaction() as conn:
            owner_only = mirror is not None or shared is not None or editable is not None
            row = self._own_playlist(conn, playlist_id, pid, "owner" if owner_only else "edit")
            pid = row["profile_id"]
            songs = [
                int(r["song_id"])
                for r in conn.execute(
                    "SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position", (playlist_id,)
                )
            ]
            before = list(songs)
            gone = set(remove_positions)
            songs = [song for index, song in enumerate(songs) if index not in gone]
            songs += list(add)
            if order is not None:
                if sorted(order) != sorted(songs):
                    raise ValueError("order")
                songs = list(order)
            fields: dict[str, Any] = {}
            if name is not None and _clean_name(name) != row["name"]:
                fields["name"] = _clean_name(name)
            if mirror is not None and bool(mirror) != bool(row["mirror"]):
                fields["mirror"] = int(mirror)
            if shared is not None and bool(shared) != bool(row["shared"]):
                fields["shared"] = int(shared)
            if editable is not None and bool(editable) != bool(row["editable"]):
                fields["editable"] = int(editable)
            if songs != before:
                self._put_songs(conn, playlist_id, songs)
            if songs != before or "name" in fields:
                fields["changed_at"] = now
                fields["dirty"] = 1
            if fields:
                conn.execute(
                    f"UPDATE playlists SET {', '.join(f'{key} = ?' for key in fields)} WHERE id = ?",
                    (*fields.values(), playlist_id),
                )
                self._log(
                    conn,
                    actor,
                    CHANGE_OWN_PLAYLIST,
                    f"playlist:{playlist_id}",
                    fields.get("name", row["name"]),
                    {
                        "songs": before,
                        "name": row["name"],
                        "mirror": bool(row["mirror"]),
                        "shared": bool(row["shared"]),
                        "editable": bool(row["editable"]),
                    },
                    {"songs": songs, **{k: v for k, v in fields.items() if k not in ("changed_at", "dirty")}},
                    pid=pid,
                )
            return {"songs": len(songs), "changed": bool(fields)}

    def delete_own_playlist(self: Library, playlist_id: int, actor: Actor | None = None) -> str | None:
        """Delete a playlist in Mixtape. Returns the backend's playlist it mirrored, which stays there."""
        actor = actor or Actor()
        pid = self._pid(actor.profile_id)
        with self.db.transaction() as conn:
            row = self._own_playlist(conn, playlist_id, pid, "owner")
            songs = [
                int(r["song_id"])
                for r in conn.execute(
                    "SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position", (playlist_id,)
                )
            ]
            conn.execute("DELETE FROM playlists WHERE id = ?", (playlist_id,))
            self._log(
                conn, actor, CHANGE_OWN_PLAYLIST, f"playlist:{playlist_id}", row["name"],
                {"songs": songs, "name": row["name"]}, {"deleted": True}, pid=pid,
            )  # fmt: skip
            return row["backend_item"]

    def _put_songs(self: Library, conn: sqlite3.Connection, playlist_id: int, song_ids: list[int]) -> None:
        conn.execute("DELETE FROM playlist_songs WHERE playlist_id = ?", (playlist_id,))
        conn.executemany(
            "INSERT INTO playlist_songs (playlist_id, position, song_id) VALUES (?, ?, ?)",
            [(playlist_id, position, song_id) for position, song_id in enumerate(song_ids)],
        )

    # ------------------------------------------------------------- comparing

    def take_backend_playlists(self: Library, profile: int, found: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Compare a profile's playlists with those the backend has: `found` holds item_id, name and songs.

        Returns what the backend must be told: playlists to create or to fill with Mixtape's songs, as
        dicts with playlist_id, item_id (None: create) and songs.
        """
        pid = self._pid(profile)
        now = int(self._clock())
        plans: list[dict[str, Any]] = []
        sync = Actor(pid, None, "sync")
        with self.db.transaction() as conn:
            rows = {
                row["backend_item"]: row
                for row in conn.execute(
                    "SELECT * FROM playlists WHERE profile_id = ? AND backend_item IS NOT NULL", (pid,)
                )
            }
            seen_items = set()
            for entry in found:
                item_id = str(entry["item_id"])
                seen_items.add(item_id)
                theirs = [int(song) for song in entry["songs"]]
                row = rows.get(item_id)
                if row is None:
                    playlist_id = int(
                        conn.execute(
                            """INSERT INTO playlists (profile_id, name, backend_item, mirror, seen, changed_at,
                               synced_at, created_at) VALUES (?, ?, ?, 1, ?, 0, ?, ?)""",
                            (pid, _clean_name(entry["name"]), item_id, json.dumps(theirs), now, now),
                        ).lastrowid
                    )
                    self._put_songs(conn, playlist_id, theirs)
                    self._log(conn, sync, CHANGE_OWN_PLAYLIST, f"playlist:{playlist_id}", entry["name"], None,
                              {"taken": item_id, "songs": len(theirs)}, pid=pid)  # fmt: skip
                    continue
                ours = [
                    int(r["song_id"])
                    for r in conn.execute(
                        "SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position", (row["id"],)
                    )
                ]
                seen = json.loads(row["seen"] or "[]")
                they_changed = theirs != seen
                we_changed = bool(row["dirty"])
                if we_changed and row["mirror"]:
                    if ours != theirs:
                        plans.append({"playlist_id": row["id"], "item_id": item_id, "songs": ours, "name": row["name"]})
                    else:
                        conn.execute(
                            "UPDATE playlists SET seen = ?, synced_at = ?, dirty = 0 WHERE id = ?",
                            (json.dumps(theirs), now, row["id"]),
                        )
                    continue
                if they_changed and not we_changed:
                    self._put_songs(conn, row["id"], theirs)
                    self._log(conn, sync, CHANGE_OWN_PLAYLIST, f"playlist:{row['id']}", row["name"],
                              {"songs": ours}, {"songs": theirs}, pid=pid)  # fmt: skip
                conn.execute(
                    "UPDATE playlists SET seen = ?, synced_at = ? WHERE id = ?",
                    (json.dumps(theirs), now, row["id"]),
                )
            # Deleted at the service: stays in Mixtape, no longer mirrored, so it is not made again
            for item_id, row in rows.items():
                if item_id not in seen_items:
                    conn.execute("UPDATE playlists SET backend_item = NULL, mirror = 0 WHERE id = ?", (row["id"],))
            for row in conn.execute(
                "SELECT * FROM playlists WHERE profile_id = ? AND backend_item IS NULL AND mirror = 1", (pid,)
            ).fetchall():
                ours = [
                    int(r["song_id"])
                    for r in conn.execute(
                        "SELECT song_id FROM playlist_songs WHERE playlist_id = ? ORDER BY position", (row["id"],)
                    )
                ]
                plans.append({"playlist_id": row["id"], "item_id": None, "songs": ours, "name": row["name"]})
        return plans

    def playlist_mirrored(self: Library, playlist_id: int, item_id: str, songs: list[int]) -> None:
        """The backend now holds a playlist as Mixtape has it."""
        now = int(self._clock())
        with self.db.transaction() as conn:
            conn.execute(
                "UPDATE playlists SET backend_item = ?, seen = ?, synced_at = ?, dirty = 0 WHERE id = ?",
                (item_id, json.dumps(songs), now, playlist_id),
            )


def _clean_name(name: str) -> str:
    cleaned = " ".join(str(name or "").split())[:NAME_MAX]
    if not cleaned:
        raise ValueError("no_name")
    return cleaned
