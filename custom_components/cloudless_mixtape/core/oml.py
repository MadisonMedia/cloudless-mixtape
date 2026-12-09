"""OML - Open Media Library: an open JSON format for a library, its values, plays, tags and playlists.

This module writes it, and the other formats Mixtape exports (CSV of songs, CSV of plays, playlists
as JSPF, M3U8 and XSPF), from the database. Plain Python, no Home Assistant.

The document always has the same shape. What was not chosen is left out, and `contents` says what
was chosen, so a reader can tell "not exported" from "empty", and a part from the whole.
"""

from __future__ import annotations

import csv
from datetime import UTC, datetime
import io
import json
import sqlite3
from typing import Any
from xml.sax.saxutils import escape

FORMAT = "oml/1.0"
MEDIA_TYPE = "application/oml+json"
EXTENSION = ".oml.json"
# Our own data inside JSPF playlists lives under this extension URI
JSPF_EXTENSION = "https://github.com/MadisonMedia/openmedialibrary/jspf"

PLAYS_NONE = "none"
PLAYS_SUM = "sum"
PLAYS_ALL = "all"

DEFAULT_CONTENTS: dict[str, Any] = {
    "library": True,  # what is in the library, with its values
    "known": False,  # also songs that left the library or were never in it but are rated, tagged or played
    "ratings": True,  # ratings, hearts, "do not play"
    "tags": True,
    "plays": PLAYS_SUM,  # none, sum (counts per song) or all (every play)
    "presets": True,
    "followed": True,  # followed artists
    "rules": True,  # a profile's own decisions about titles and recordings
    "settings": False,
}

# Columns that Soundiiz writes and reads, first and in this order, then ours
SOUNDIIZ_COLUMNS = [
    "title",
    "artist",
    "album",
    "isrc",
    "platform",
    "trackId",
    "duration",
    "addedDate",
    "addedBy",
    "url",
]
OWN_COLUMNS = [
    "version",
    "rating",
    "loved",
    "blocked",
    "plays",
    "skips",
    "lastPlayed",
    "released",
    "genres",
    "tags",
    "musicbrainz",
    "inLibrary",
    "mixtapeId",
]
PLAY_COLUMNS = [
    "ts",
    "artist",
    "title",
    "album",
    "ms_played",
    "completed",
    "skipped",
    "isrc",
    "uri",
    "player",
    "profile",
]


def iso(seconds: int | float | None) -> str | None:
    """Unix seconds as ISO 8601 in UTC."""
    if seconds is None:
        return None
    return datetime.fromtimestamp(int(seconds), UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def normalize_contents(raw: dict[str, Any] | None) -> dict[str, Any]:
    """Complete the choice of what to export with the defaults; unknown keys fall away."""
    contents = dict(DEFAULT_CONTENTS)
    for key, value in (raw or {}).items():
        if key not in contents:
            continue
        if key == "plays":
            contents[key] = value if value in (PLAYS_NONE, PLAYS_SUM, PLAYS_ALL) else PLAYS_SUM
        else:
            contents[key] = bool(value)
    return contents


def _ids(rows: list[sqlite3.Row]) -> dict[str, list[str]]:
    """Identifiers of a song as OML writes them: isrc, musicbrainz and one list per service."""
    ids: dict[str, list[str]] = {}
    for row in rows:
        kind = row["kind"]
        key = "musicbrainz" if kind == "mbid" else kind[3:] if kind.startswith("id:") else kind
        ids.setdefault(key, []).append(row["value"])
    return ids


def build(
    conn: sqlite3.Connection,
    profiles: list[dict[str, Any]],
    contents: dict[str, Any],
    *,
    generator: str = "",
    now: float | None = None,
    backend: str = "music_assistant",
) -> dict[str, Any]:
    """The OML document for some profiles. `profiles` are dicts with id and name, as the library lists them."""
    contents = normalize_contents(contents)
    now = now if now is not None else datetime.now(UTC).timestamp()
    pids = [int(profile["id"]) for profile in profiles]
    ref = {pid: f"p{pid}" for pid in pids}
    marks = ",".join("?" * len(pids))

    # Which songs the document is about
    songs: set[int] = set()
    library_rows: list[sqlite3.Row] = []
    if contents["library"]:
        where = "1" if contents["known"] else "ps.in_library = 1"
        library_rows = conn.execute(
            f"""SELECT ps.* FROM profile_songs ps WHERE ps.profile_id IN ({marks}) AND {where}
                ORDER BY ps.profile_id, ps.song_id""",
            pids,
        ).fetchall()
        songs.update(row["song_id"] for row in library_rows)
    play_rows: list[sqlite3.Row] = []
    if contents["plays"] == PLAYS_ALL:
        play_rows = conn.execute(
            f"SELECT * FROM plays WHERE profile_id IN ({marks}) ORDER BY played_at, id", pids
        ).fetchall()
        songs.update(row["song_id"] for row in play_rows)
    tag_rows: list[sqlite3.Row] = []
    song_tags: list[sqlite3.Row] = []
    if contents["tags"]:
        tag_rows = conn.execute(
            f"SELECT * FROM tags WHERE profile_id IN ({marks}) OR shared = 1 ORDER BY id", pids
        ).fetchall()
        tag_ids = [row["id"] for row in tag_rows]
        if tag_ids:
            song_tags = conn.execute(
                f"""SELECT * FROM song_tags WHERE tag_id IN ({",".join("?" * len(tag_ids))})
                    AND (profile_id IN ({marks}) OR profile_id IS NULL)""",
                (*tag_ids, *pids),
            ).fetchall()
        if not contents["library"]:
            songs.update(row["song_id"] for row in song_tags)
        else:
            song_tags = [row for row in song_tags if row["song_id"] in songs]

    song_list = sorted(songs)
    song_rows: dict[int, sqlite3.Row] = {}
    identifiers: dict[int, list[sqlite3.Row]] = {}
    artists_of: dict[int, list[int]] = {}
    albums_of: dict[int, list[int]] = {}
    uris_of: dict[int, list[str]] = {}
    for chunk in _chunks(song_list):
        chunk_marks = ",".join("?" * len(chunk))
        for row in conn.execute(f"SELECT * FROM songs WHERE id IN ({chunk_marks})", chunk):
            song_rows[row["id"]] = row
        for row in conn.execute(
            f"SELECT * FROM identifiers WHERE song_id IN ({chunk_marks}) ORDER BY kind, value", chunk
        ):
            identifiers.setdefault(row["song_id"], []).append(row)
        for row in conn.execute(
            f"SELECT * FROM song_artists WHERE song_id IN ({chunk_marks}) ORDER BY position", chunk
        ):
            artists_of.setdefault(row["song_id"], []).append(row["artist_id"])
        for row in conn.execute(f"SELECT * FROM album_songs WHERE song_id IN ({chunk_marks})", chunk):
            albums_of.setdefault(row["song_id"], []).append(row["album_id"])
        for row in conn.execute(
            f"""SELECT song_id, uri FROM backend_items WHERE backend = ? AND present = 1
                AND song_id IN ({chunk_marks}) ORDER BY item_id""",
            (backend, *chunk),
        ):
            uris_of.setdefault(row["song_id"], []).append(row["uri"])

    artist_ids = sorted({a for ids in artists_of.values() for a in ids})
    album_ids = sorted({a for ids in albums_of.values() for a in ids})
    title_ids = sorted({row["title_id"] for row in song_rows.values() if row["title_id"]})
    artists = _rows_by_id(conn, "artists", artist_ids)
    albums = _rows_by_id(conn, "albums", album_ids)
    titles = _rows_by_id(conn, "titles", title_ids)

    document: dict[str, Any] = {
        "format": FORMAT,
        "exported_at": iso(now),
        "generator": generator,
        "contents": {**contents, "complete": contents["library"] and contents["known"]},
        "profiles": [{"id": ref[int(p["id"])], "name": p.get("name") or ""} for p in profiles],
        "artists": [
            {"id": f"a{row['id']}", "name": row["name"], "ids": {"musicbrainz": [row["mbid"]]} if row["mbid"] else {}}
            for row in artists.values()
        ],
        "albums": [
            {
                "id": f"al{row['id']}",
                "title": row["title"],
                "artist": row["artist"],
                "released": row["released"],
                "label": row["label"],
                "image": row["image"],
                "ids": {
                    key: [value] for key, value in (("barcode", row["barcode"]), ("musicbrainz", row["mbid"])) if value
                },
            }
            for row in albums.values()
        ],
        "titles": [{"id": f"t{row['id']}", "name": row["name"], "work": row["work"]} for row in titles.values()],
        "items": [],
    }
    for song_id in song_list:
        row = song_rows.get(song_id)
        if row is None:
            continue
        document["items"].append(
            {
                "id": f"s{song_id}",
                "type": "recording",
                "title": row["title"],
                "version": row["version"],
                "version_kind": row["version_kind"],
                "artist_names": json.loads(row["artists"]),
                "artists": [f"a{a}" for a in artists_of.get(song_id, [])],
                "album_name": row["album"],
                "albums": [f"al{a}" for a in albums_of.get(song_id, [])],
                "title_id": f"t{row['title_id']}" if row["title_id"] else None,
                "duration_ms": int(row["duration"]) * 1000 if row["duration"] else None,
                "released": row["released"],
                "genres": json.loads(row["genres"]),
                "image": row["image"],
                "ids": _ids(identifiers.get(song_id, [])),
                "uris": uris_of.get(song_id, []),
            }
        )

    if contents["library"]:
        sums = _play_sums(conn, pids) if contents["plays"] != PLAYS_NONE else {}
        tags_by = _tags_by(song_tags)
        library: dict[str, list[dict[str, Any]]] = {}
        for row in library_rows:
            entry: dict[str, Any] = {
                "item": f"s{row['song_id']}",
                "in_library": bool(row["in_library"]),
                "added": iso(row["added_at"]),
                "added_source": row["added_source"],
                "removed": iso(row["removed_at"]),
            }
            if contents["ratings"]:
                entry["rating"] = row["rating"]
                entry["rated"] = iso(row["rating_at"])
                entry["loved"] = bool(row["favorite"])
                entry["blocked"] = bool(row["blocked"])
            if contents["plays"] != PLAYS_NONE:
                done, skipped, last = sums.get((row["profile_id"], row["song_id"]), (0, 0, None))
                entry["plays"], entry["skips"], entry["last_played"] = done, skipped, iso(last)
            if contents["tags"]:
                entry["tags"] = tags_by.get(row["song_id"], [])
            library.setdefault(ref[row["profile_id"]], []).append(entry)
        document["library"] = library
        if contents["ratings"]:
            values: dict[str, list[dict[str, Any]]] = {}
            for row in conn.execute(
                f"SELECT * FROM profile_titles WHERE profile_id IN ({marks}) ORDER BY profile_id, title_id", pids
            ):
                values.setdefault(ref[row["profile_id"]], []).append(
                    {
                        "title": f"t{row['title_id']}",
                        "rating": row["rating"],
                        "preferred_item": f"s{row['preferred_song']}" if row["preferred_song"] else None,
                        "always_preferred": bool(row["always_preferred"]),
                    }
                )
            document["title_values"] = values
    if contents["plays"] == PLAYS_ALL:
        document["plays"] = [
            {
                "profile": ref[row["profile_id"]],
                "item": f"s{row['song_id']}",
                "listened_at": iso(row["played_at"]),
                "ms_played": int(row["seconds"] or 0) * 1000,
                "completed": bool(row["completed"]),
                "skipped": not row["completed"],
                "player": row["player"],
                "source": row["origin"],
                "uri": row["uri"],
            }
            for row in play_rows
        ]
    if contents["tags"]:
        document["tags"] = [
            {
                "id": f"tg{row['id']}",
                "owner": ref.get(row["profile_id"], f"p{row['profile_id']}"),
                "name": row["name"],
                "color": row["color"],
                "shared": bool(row["shared"]),
                "editable": bool(row["editable"]),
            }
            for row in tag_rows
        ]
    if contents["presets"]:
        document["presets"] = [
            {"owner": ref[row["profile_id"]], "name": row["name"], "settings": json.loads(row["settings"])}
            for row in conn.execute(
                f"SELECT * FROM presets WHERE profile_id IN ({marks}) ORDER BY profile_id, position, id", pids
            )
        ]
    if contents["followed"]:
        document["followed_artists"] = [
            {"owner": ref[row["profile_id"]], "name": row["name"], "uri": row["uri"], "auto": bool(row["auto"])}
            for row in conn.execute(
                f"SELECT * FROM followed_artists WHERE profile_id IN ({marks}) AND active = 1 ORDER BY id", pids
            )
        ]
    if contents["rules"]:
        document["rules"] = [
            {
                "profile": ref[row["profile_id"]],
                "kind": row["kind"],
                "item": f"s{row['song_id']}",
                "other": f"s{row['other_id']}" if row["other_id"] else None,
            }
            for row in conn.execute(f"SELECT * FROM match_rules WHERE profile_id IN ({marks}) ORDER BY id", pids)
        ]
    corrections = []
    for chunk in _chunks(song_list):
        chunk_marks = ",".join("?" * len(chunk))
        corrections += [
            {
                "item": f"s{row['song_id']}",
                "field": row["field"],
                "value": json.loads(row["value"]),
                "at": iso(row["at"]),
            }
            for row in conn.execute(f"SELECT * FROM corrections WHERE song_id IN ({chunk_marks})", chunk)
        ]
    if corrections:
        document["corrections"] = corrections
    if contents["settings"]:
        settings: dict[str, dict[str, Any]] = {}
        for row in conn.execute(
            f"SELECT * FROM profile_settings WHERE profile_id IN ({marks}) ORDER BY profile_id, key", pids
        ):
            settings.setdefault(ref[row["profile_id"]], {})[row["key"]] = json.loads(row["value"])
        document["settings"] = settings
    document["extensions"] = {}
    return document


def _chunks(values: list[int], size: int = 500) -> list[list[int]]:
    return [values[index : index + size] for index in range(0, len(values), size)] or []


def _rows_by_id(conn: sqlite3.Connection, table: str, ids: list[int]) -> dict[int, sqlite3.Row]:
    found: dict[int, sqlite3.Row] = {}
    for chunk in _chunks(ids):
        for row in conn.execute(f"SELECT * FROM {table} WHERE id IN ({','.join('?' * len(chunk))})", chunk):
            found[row["id"]] = row
    return dict(sorted(found.items()))


def _play_sums(conn: sqlite3.Connection, pids: list[int]) -> dict[tuple[int, int], tuple[int, int, int | None]]:
    marks = ",".join("?" * len(pids))
    return {
        (row["profile_id"], row["song_id"]): (row["done"] or 0, row["skipped"] or 0, row["last"])
        for row in conn.execute(
            f"""SELECT profile_id, song_id, SUM(completed) AS done, SUM(1 - completed) AS skipped,
                MAX(played_at) AS last FROM plays WHERE profile_id IN ({marks}) GROUP BY profile_id, song_id""",
            pids,
        )
    }


def _tags_by(song_tags: list[sqlite3.Row]) -> dict[int, list[str]]:
    found: dict[int, list[str]] = {}
    for row in song_tags:
        found.setdefault(row["song_id"], []).append(f"tg{row['tag_id']}")
    return found


# ------------------------------------------------------------------ other formats


def songs_csv(document: dict[str, Any], platform: str = "apple_music") -> str:
    """One row per song of each profile's library: the Soundiiz columns first, then Mixtape's.

    Not everything fits: plays only as counts, tags only by name, several artists and ids in one cell.
    """
    items = {item["id"]: item for item in document.get("items", [])}
    tags = {tag["id"]: tag["name"] for tag in document.get("tags", [])}
    names = {profile["id"]: profile["name"] for profile in document.get("profiles", [])}
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow([*SOUNDIIZ_COLUMNS, *OWN_COLUMNS])
    for profile, entries in document.get("library", {}).items():
        for entry in entries:
            item = items.get(entry["item"])
            if item is None:
                continue
            ids = item.get("ids", {})
            service = next((key for key in ids if key not in ("isrc", "musicbrainz")), platform)
            uri = next(iter(item.get("uris") or []), "")
            writer.writerow(
                [
                    item["title"],
                    ", ".join(item.get("artist_names") or []),
                    item.get("album_name") or "",
                    ";".join(ids.get("isrc", [])),
                    service if service in ids else "",
                    ";".join(ids.get(service, [])),
                    round((item.get("duration_ms") or 0) / 1000),
                    entry.get("added") or "",
                    names.get(profile, ""),
                    uri,
                    item.get("version") or "",
                    "" if entry.get("rating") is None else entry["rating"],
                    _flag(entry.get("loved")),
                    _flag(entry.get("blocked")),
                    entry.get("plays", ""),
                    entry.get("skips", ""),
                    entry.get("last_played") or "",
                    item.get("released") or "",
                    ";".join(item.get("genres") or []),
                    ";".join(tags.get(tag, "") for tag in entry.get("tags", [])),
                    ";".join(ids.get("musicbrainz", [])),
                    _flag(entry.get("in_library")),
                    item["id"][1:],
                ]
            )
    return out.getvalue()


def plays_csv(document: dict[str, Any]) -> str:
    """One row per play, after the example of Spotify's streaming history."""
    items = {item["id"]: item for item in document.get("items", [])}
    names = {profile["id"]: profile["name"] for profile in document.get("profiles", [])}
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(PLAY_COLUMNS)
    for play in document.get("plays", []):
        item = items.get(play["item"], {})
        writer.writerow(
            [
                play["listened_at"],
                ", ".join(item.get("artist_names") or []),
                item.get("title", ""),
                item.get("album_name", ""),
                play["ms_played"],
                _flag(play["completed"]),
                _flag(play["skipped"]),
                ";".join(item.get("ids", {}).get("isrc", [])),
                play.get("uri") or "",
                play.get("player") or "",
                names.get(play["profile"], ""),
            ]
        )
    return out.getvalue()


def _flag(value: Any) -> str:
    if value is None or value == "":
        return ""
    return "1" if value else "0"


def tag_playlists(document: dict[str, Any]) -> list[tuple[str, list[dict[str, Any]]]]:
    """Each tag as a list of its songs: (name, items)."""
    items = {item["id"]: item for item in document.get("items", [])}
    members: dict[str, list[str]] = {}
    for entries in document.get("library", {}).values():
        for entry in entries:
            for tag in entry.get("tags", []):
                if entry["item"] not in members.setdefault(tag, []):
                    members[tag].append(entry["item"])
    return [
        (tag["name"], [items[item] for item in members.get(tag["id"], []) if item in items])
        for tag in document.get("tags", [])
    ]


def jspf(name: str, items: list[dict[str, Any]], creator: str = "") -> dict[str, Any]:
    """A playlist as JSPF, with Mixtape's ids under our extension URI."""
    return {
        "playlist": {
            "title": name,
            "creator": creator,
            "track": [
                {
                    "title": item["title"],
                    "creator": ", ".join(item.get("artist_names") or []),
                    "album": item.get("album_name") or "",
                    "duration": item.get("duration_ms") or 0,
                    "identifier": _identifier_uris(item),
                    "location": item.get("uris") or [],
                    "extension": {JSPF_EXTENSION: [{"item": item["id"], "ids": item.get("ids", {})}]},
                }
                for item in items
            ],
        }
    }


def _identifier_uris(item: dict[str, Any]) -> list[str]:
    """Identifiers as URIs, the way JSPF wants them."""
    ids = item.get("ids", {})
    uris = [f"https://musicbrainz.org/recording/{mbid}" for mbid in ids.get("musicbrainz", [])]
    uris += [f"isrc:{isrc}" for isrc in ids.get("isrc", [])]
    uris += [f"https://open.spotify.com/track/{value}" for value in ids.get("spotify", [])]
    uris += [f"https://music.apple.com/song/{value}" for value in ids.get("apple_music", [])]
    return uris


def m3u8(name: str, items: list[dict[str, Any]]) -> str:
    """A playlist as extended M3U, with the backend's URIs as locations."""
    lines = ["#EXTM3U", f"#PLAYLIST:{name}"]
    for item in items:
        seconds = round((item.get("duration_ms") or 0) / 1000)
        lines.append(f"#EXTINF:{seconds},{', '.join(item.get('artist_names') or [])} - {item['title']}")
        lines.append(next(iter(item.get("uris") or []), next(iter(_identifier_uris(item)), "")))
    return "\n".join(lines) + "\n"


def xspf(name: str, items: list[dict[str, Any]]) -> str:
    """A playlist as XSPF (XML)."""
    tracks = []
    for item in items:
        parts = [f"<title>{escape(item['title'])}</title>"]
        parts.append(f"<creator>{escape(', '.join(item.get('artist_names') or []))}</creator>")
        if item.get("album_name"):
            parts.append(f"<album>{escape(item['album_name'])}</album>")
        if item.get("duration_ms"):
            parts.append(f"<duration>{int(item['duration_ms'])}</duration>")
        parts += [f"<identifier>{escape(uri)}</identifier>" for uri in _identifier_uris(item)]
        parts += [f"<location>{escape(uri)}</location>" for uri in item.get("uris") or []]
        tracks.append("    <track>" + "".join(parts) + "</track>")
    body = "\n".join(tracks)
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<playlist version="1" xmlns="http://xspf.org/ns/0/">\n'
        f"  <title>{escape(name)}</title>\n  <trackList>\n{body}\n  </trackList>\n</playlist>\n"
    )
