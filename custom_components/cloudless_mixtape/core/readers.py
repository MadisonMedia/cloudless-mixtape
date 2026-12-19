"""Readers for import files. Each turns one format into the same plain entries and plays.

Plain Python, no Home Assistant. Formats: OML, Apple Music / iTunes library XML, CSV and TXT with a
column mapping (found by itself where it can), Spotify's extended streaming history, ListenBrainz
exports and the .scrobbler.log of portable players.
"""

from __future__ import annotations

import csv
from dataclasses import dataclass, field
from datetime import UTC, datetime
import io
import json
import plistlib
import re
from typing import Any

FORMAT_OML = "oml"
FORMAT_ITUNES = "itunes_xml"
FORMAT_CSV = "csv"
FORMAT_SPOTIFY_HISTORY = "spotify_history"
FORMAT_LISTENBRAINZ = "listenbrainz"
FORMAT_SCROBBLER_LOG = "scrobbler_log"
FORMATS = (FORMAT_OML, FORMAT_ITUNES, FORMAT_CSV, FORMAT_SPOTIFY_HISTORY, FORMAT_LISTENBRAINZ, FORMAT_SCROBBLER_LOG)


@dataclass(slots=True)
class ImportEntry:
    """A song as an import file knows it, with what it says about it. None: the file does not say."""

    key: str  # unique within the file
    title: str
    artists: list[str] = field(default_factory=list)
    album: str = ""
    version: str = ""
    duration: int = 0  # seconds
    ids: dict[str, list[str]] = field(default_factory=dict)  # isrc, musicbrainz, apple_music, spotify, ...
    uris: list[str] = field(default_factory=list)
    in_library: bool | None = None
    added_at: int | None = None
    rating: int | None = None  # 0..100
    loved: bool | None = None
    disliked: bool | None = None
    plays: int | None = None
    skips: int | None = None
    last_played: int | None = None
    tags: list[str] = field(default_factory=list)
    playlists: list[str] = field(default_factory=list)


@dataclass(slots=True)
class ImportPlay:
    """One listen from a history."""

    entry: str  # key of its entry
    at: int  # unix seconds, start of the listen
    seconds: int = 0
    completed: bool = True


@dataclass(slots=True)
class ImportBatch:
    """What a reader found in a file."""

    format: str
    entries: dict[str, ImportEntry] = field(default_factory=dict)
    plays: list[ImportPlay] = field(default_factory=list)
    exported_at: int | None = None  # when the file was made, if it says
    complete: bool = False  # the whole library, so a missing song means it is not there
    profiles: list[dict[str, str]] = field(default_factory=list)  # OML: which profiles the file has
    warnings: list[str] = field(default_factory=list)

    def entry(self, entry: ImportEntry) -> ImportEntry:
        """Keep an entry; one with the same key adds what it knows to the first."""
        known = self.entries.get(entry.key)
        if known is None:
            self.entries[entry.key] = entry
            return entry
        return known


class ReaderError(Exception):
    """The file cannot be read in this format."""


# ------------------------------------------------------------------ helpers


def parse_time(value: Any) -> int | None:
    """Unix seconds from a number (seconds or milliseconds), ISO 8601 or a few common date forms."""
    if value is None or value == "":
        return None
    if isinstance(value, datetime):
        return int((value if value.tzinfo else value.replace(tzinfo=UTC)).timestamp())
    if isinstance(value, (int, float)):
        number = float(value)
        return int(number / 1000 if number > 10**11 else number)
    text = str(value).strip()
    if re.fullmatch(r"\d+(\.\d+)?", text):
        return parse_time(float(text))
    text = text.replace("Z", "+00:00")
    for candidate in (text, text.replace(" ", "T", 1)):
        try:
            moment = datetime.fromisoformat(candidate)
        except ValueError:
            continue
        return int((moment if moment.tzinfo else moment.replace(tzinfo=UTC)).timestamp())
    for pattern in ("%d.%m.%Y %H:%M:%S", "%d.%m.%Y %H:%M", "%d.%m.%Y", "%d %b %Y, %H:%M", "%d %b %Y %H:%M", "%m/%d/%Y"):
        try:
            return int(datetime.strptime(text, pattern).replace(tzinfo=UTC).timestamp())
        except ValueError:
            continue
    return None


def parse_duration(value: Any) -> int:
    """Seconds from "3:45", "1:02:03", seconds or milliseconds."""
    if value is None or value == "":
        return 0
    text = str(value).strip()
    if ":" in text:
        parts = [int(part) for part in text.split(":") if part.isdigit()]
        seconds = 0
        for part in parts:
            seconds = seconds * 60 + part
        return seconds
    try:
        number = float(text.replace(",", "."))
    except ValueError:
        return 0
    return round(number / 1000 if number > 3600 * 3 else number)


def parse_rating(value: Any) -> int | None:
    """0..100 from stars (0-5, also 4,5), tens (0-10) or a percent value. Empty or 0: unrated."""
    if value is None or value == "":
        return None
    try:
        number = float(str(value).strip().replace(",", "."))
    except ValueError:
        return None
    if number <= 0:
        return None
    if number <= 5:
        return round(number * 20)
    if number <= 10:
        return round(number * 10)
    return int(min(100, round(number)))


def parse_bool(value: Any) -> bool | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        return value
    text = str(value).strip().casefold()
    if text in ("1", "true", "yes", "ja", "y", "x", "♥", "loved", "favorite", "favourite"):
        return True
    if text in ("0", "false", "no", "nein", "n"):
        return False
    return None


def split_artists(value: str) -> list[str]:
    """Several artists in one cell: separated by ";" or ", " where that does not split a name."""
    text = (value or "").strip()
    if not text:
        return []
    if ";" in text:
        return [part.strip() for part in text.split(";") if part.strip()]
    return [text]


def _spotify_id(value: str) -> str | None:
    match = re.search(r"(?:spotify:track:|open\.spotify\.com/track/)([A-Za-z0-9]{22})", value or "")
    return match.group(1) if match else None


def _apple_id(value: str) -> str | None:
    match = re.search(r"music\.apple\.com/.*?(?:[?&]i=|/song/(?:[^/]+/)?)(\d+)", value or "")
    return match.group(1) if match else None


def _add_id(ids: dict[str, list[str]], kind: str, value: Any) -> None:
    text = str(value or "").strip()
    if text and text not in ids.setdefault(kind, []):
        ids[kind].append(text)


# ---------------------------------------------------------------------- OML


def read_oml(data: bytes | str, profile: str | None = None) -> ImportBatch:
    """An OML document; with several profiles, `profile` names the one to take (else the first)."""
    try:
        document = json.loads(data)
    except (ValueError, UnicodeDecodeError) as err:
        raise ReaderError("not_json") from err
    if not isinstance(document, dict) or not str(document.get("format", "")).startswith("oml/"):
        raise ReaderError("not_oml")
    batch = ImportBatch(FORMAT_OML, exported_at=parse_time(document.get("exported_at")))
    batch.profiles = [
        {"id": str(p.get("id")), "name": str(p.get("name") or "")} for p in document.get("profiles") or []
    ]
    chosen = profile or (batch.profiles[0]["id"] if batch.profiles else None)
    contents = document.get("contents") or {}
    batch.complete = bool(contents.get("complete"))
    tags = {tag.get("id"): tag.get("name") for tag in document.get("tags") or [] if isinstance(tag, dict)}
    for item in document.get("items") or []:
        if not isinstance(item, dict) or not item.get("id") or not item.get("title"):
            continue
        ids = {str(k): [str(v) for v in values] for k, values in (item.get("ids") or {}).items() if values}
        batch.entry(
            ImportEntry(
                key=str(item["id"]),
                title=str(item["title"]),
                artists=[str(a) for a in item.get("artist_names") or []],
                album=str(item.get("album_name") or ""),
                version=str(item.get("version") or ""),
                duration=int((item.get("duration_ms") or 0) / 1000),
                ids=ids,
                uris=[str(u) for u in item.get("uris") or []],
            )
        )
    for entry in (document.get("library") or {}).get(chosen, []) if chosen else []:
        known = batch.entries.get(str(entry.get("item")))
        if known is None:
            continue
        known.in_library = entry.get("in_library")
        known.added_at = parse_time(entry.get("added"))
        known.rating = entry.get("rating") if "rating" in entry else None
        known.loved = entry.get("loved") if "loved" in entry else None
        known.disliked = entry.get("blocked") if "blocked" in entry else None
        known.plays = entry.get("plays")
        known.skips = entry.get("skips")
        known.last_played = parse_time(entry.get("last_played"))
        known.tags = [tags[tag] for tag in entry.get("tags") or [] if tags.get(tag)]
    for play in document.get("plays") or []:
        if not isinstance(play, dict) or (chosen and play.get("profile") != chosen):
            continue
        at = parse_time(play.get("listened_at"))
        if at is None or str(play.get("item")) not in batch.entries:
            continue
        batch.plays.append(
            ImportPlay(
                str(play["item"]),
                at,
                int((play.get("ms_played") or 0) / 1000),
                bool(play.get("completed", not play.get("skipped"))),
            )
        )
    if not batch.complete:
        # Only songs the chosen profile knows; the rest of the catalog came along for the plays
        used = {play.entry for play in batch.plays}
        batch.entries = {
            key: entry
            for key, entry in batch.entries.items()
            if entry.in_library is not None or entry.rating is not None or key in used or entry.tags
        }
    return batch


# ----------------------------------------------------------- Apple Music XML


def read_itunes_xml(data: bytes) -> ImportBatch:
    """The library export of Apple Music on the Mac (File > Library > Export Library) or of iTunes."""
    try:
        library = plistlib.loads(data)
    except (plistlib.InvalidFileException, ValueError, Exception) as err:
        raise ReaderError("not_itunes") from err
    if not isinstance(library, dict) or "Tracks" not in library:
        raise ReaderError("not_itunes")
    batch = ImportBatch(FORMAT_ITUNES, exported_at=parse_time(library.get("Date")), complete=True)
    for track in (library.get("Tracks") or {}).values():
        if not isinstance(track, dict) or not track.get("Name"):
            continue
        if track.get("Podcast") or track.get("Movie") or track.get("TV Show") or track.get("Music Video"):
            continue
        ids: dict[str, list[str]] = {}
        if track.get("Persistent ID"):
            _add_id(ids, "apple_persistent", track["Persistent ID"])
        rating = track.get("Rating")
        if track.get("Rating Computed"):
            rating = None
        batch.entry(
            ImportEntry(
                key=str(track.get("Track ID")),
                title=str(track["Name"]),
                # Own files often name only the album artist
                artists=split_artists(str(track.get("Artist") or track.get("Album Artist") or "")),
                album=str(track.get("Album") or ""),
                duration=int((track.get("Total Time") or 0) / 1000),
                ids=ids,
                # A song added only to a playlist is in the file, but not in the library
                in_library=not track.get("Playlist Only"),
                added_at=parse_time(track.get("Date Added")),
                rating=parse_rating_percent(rating),
                loved=bool(track.get("Loved") or track.get("Favorited")) or None,
                disliked=bool(track.get("Disliked")) or None,
                plays=int(track.get("Play Count") or 0),
                skips=int(track.get("Skip Count") or 0),
                last_played=parse_time(track.get("Play Date UTC")),
            )
        )
    for playlist in library.get("Playlists") or []:
        if not isinstance(playlist, dict) or playlist.get("Master") or playlist.get("Distinguished Kind"):
            continue
        name = str(playlist.get("Name") or "")
        if not name or playlist.get("Smart Info"):
            continue
        for item in playlist.get("Playlist Items") or []:
            entry = batch.entries.get(str(item.get("Track ID")))
            if entry is not None and name not in entry.playlists:
                entry.playlists.append(name)
    return batch


def parse_rating_percent(value: Any) -> int | None:
    """Apple's 0..100 in steps of 20; 0 is unrated."""
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return min(100, number) if number > 0 else None


# ---------------------------------------------------------------------- CSV

# Which column means what, by name (folded: lower case, without spaces, dashes and underscores)
FIELDS = (
    "title",
    "artist",
    "album",
    "version",
    "duration",
    "isrc",
    "spotify",
    "apple_music",
    "url",
    "added",
    "rating",
    "loved",
    "plays",
    "skips",
    "last_played",
    "played_at",
    "ms_played",
    "playlist",
    "tags",
    "musicbrainz",
    "type",
    "platform",
    "track_id",
)
_SYNONYMS: dict[str, tuple[str, ...]] = {
    "title": ("title", "name", "trackname", "track", "song", "songname", "titel", "mastermetadatatrackname"),
    "artist": (
        "artist",
        "artists",
        "artistname",
        "artistnames",
        "interpret",
        "künstler",
        "kunstler",
        "creator",
        "mastermetadataalbumartistname",
    ),
    "album": ("album", "albumname", "release", "mastermetadataalbumalbumname"),
    "version": ("version", "fassung"),
    "duration": ("duration", "durationms", "length", "time", "dauer", "länge", "totaltime"),
    "isrc": ("isrc",),
    "spotify": ("spotifyid", "spotifytrackuri", "trackuri", "spotifyuri"),
    "apple_music": ("applemusicid", "appleid", "itunesid"),
    "url": ("url", "link", "uri"),
    "added": ("added", "addeddate", "addedat", "dateadded", "hinzugefügt", "hinzugefugt", "datumhinzugefügt"),
    "rating": ("rating", "stars", "bewertung", "sterne", "myrating"),
    "loved": ("loved", "favorite", "favourite", "liked", "herz", "favorit"),
    "plays": ("plays", "playcount", "wiedergaben", "count"),
    "skips": ("skips", "skipcount"),
    "last_played": ("lastplayed", "playdate", "zuletztgespielt"),
    "played_at": (
        "ts",
        "date",
        "datetime",
        "timestamp",
        "playedat",
        "listenedat",
        "uts",
        "endtime",
        "eventstarttimestamp",
        "utctime",
    ),
    "ms_played": ("msplayed", "playdurationmilliseconds"),
    "playlist": ("playlist", "playlistname"),
    "tags": ("tags", "tag"),
    "musicbrainz": ("musicbrainz", "mbid", "recordingmbid", "trackmbid"),
    "type": ("type",),
    "platform": ("platform",),
    "track_id": ("trackid",),
}


def _fold(name: str) -> str:
    return re.sub(r"[\s\-_()./]+", "", (name or "").strip().casefold())


def guess_mapping(columns: list[str]) -> dict[str, str]:
    """Which column is which field, by its name. Returns {field: column}."""
    mapping: dict[str, str] = {}
    folded = {_fold(column): column for column in columns}
    for name, synonyms in _SYNONYMS.items():
        for synonym in synonyms:
            if synonym in folded and folded[synonym] not in mapping.values():
                mapping[name] = folded[synonym]
                break
    # "<Service> - id" columns of TuneMyMusic
    for column in columns:
        folded_name = _fold(column)
        if folded_name.startswith("spotify") and folded_name.endswith("id") and "spotify" not in mapping:
            mapping["spotify"] = column
    return mapping


def sniff(text: str) -> tuple[list[str], list[list[str]], str]:
    """The columns, the rows and the delimiter of a CSV or TXT file."""
    sample = text[:20000]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
        delimiter = dialect.delimiter
    except csv.Error:
        delimiter = "," if sample.count(",") >= sample.count(";") else ";"
    rows = list(csv.reader(io.StringIO(text), delimiter=delimiter))
    rows = [row for row in rows if any(cell.strip() for cell in row)]
    if not rows:
        raise ReaderError("empty")
    return [cell.strip() for cell in rows[0]], rows[1:], delimiter


def decode(data: bytes) -> str:
    """Text from a file of unknown encoding: UTF-8 (with or without BOM), else Windows-1252."""
    for encoding in ("utf-8-sig", "utf-16"):
        try:
            text = data.decode(encoding)
        except UnicodeDecodeError:
            continue
        if encoding == "utf-16" and data[:2] not in (b"\xff\xfe", b"\xfe\xff"):
            continue
        return text
    return data.decode("cp1252", errors="replace")


def read_csv(data: bytes | str, mapping: dict[str, str] | None = None) -> tuple[ImportBatch, dict[str, Any]]:
    """A table of songs or plays. Returns the batch and what was found: columns, mapping, sample rows.

    Without title and artist columns the batch is empty and `needs_mapping` is set: the person maps them.
    A file with a time per row and no other values is a history of plays.
    """
    text = data if isinstance(data, str) else decode(data)
    lines = [line for line in text.splitlines() if line.strip()]
    if lines and " - " in lines[0] and "," not in lines[0] and ";" not in lines[0] and "\t" not in lines[0]:
        # A plain list "Artist - Title" per line
        text = "artist\ttitle\n" + "\n".join("\t".join(line.split(" - ", 1)) for line in lines if " - " in line)
    columns, rows, delimiter = sniff(text)
    found = dict(mapping) if mapping else guess_mapping(columns)
    info: dict[str, Any] = {
        "columns": columns,
        "mapping": found,
        "delimiter": delimiter,
        "sample": rows[:5],
        "rows": len(rows),
        "needs_mapping": not ({"title", "artist"} <= set(found)),
    }
    batch = ImportBatch(FORMAT_CSV)
    if info["needs_mapping"]:
        return batch, info
    index = {name: columns.index(column) for name, column in found.items() if column in columns}

    def cell(row: list[str], name: str) -> str:
        position = index.get(name)
        return row[position].strip() if position is not None and position < len(row) else ""

    history = "played_at" in index and not ({"rating", "plays", "added", "loved"} & set(index))
    for number, row in enumerate(rows):
        title, artist = cell(row, "title"), cell(row, "artist")
        if not title:
            continue
        ids: dict[str, list[str]] = {}
        for isrc in re.split(r"[;,\s]+", cell(row, "isrc")):
            _add_id(ids, "isrc", isrc.upper())
        for mbid in re.split(r"[;,\s]+", cell(row, "musicbrainz")):
            _add_id(ids, "musicbrainz", mbid.lower())
        url = cell(row, "url")
        spotify = _spotify_id(cell(row, "spotify")) or cell(row, "spotify") if cell(row, "spotify") else None
        spotify = spotify or _spotify_id(url)
        if spotify and re.fullmatch(r"[A-Za-z0-9]{22}", spotify):
            _add_id(ids, "spotify", spotify)
        apple = cell(row, "apple_music") or _apple_id(url)
        if apple:
            _add_id(ids, "apple_music", apple)
        platform, track_id = cell(row, "platform").casefold(), cell(row, "track_id")
        if track_id and platform:
            _add_id(
                ids,
                "spotify" if "spotify" in platform else "apple_music" if "apple" in platform else platform,
                track_id,
            )
        duration = parse_duration(cell(row, "duration"))
        key = "|".join((artist.casefold(), title.casefold(), cell(row, "album").casefold())) if history else str(number)
        entry = batch.entry(
            ImportEntry(
                key=key,
                title=title,
                artists=split_artists(artist),
                album=cell(row, "album"),
                version=cell(row, "version"),
                duration=duration,
                ids=ids,
                uris=[url] if url.startswith(("library://", "apple_music", "spotify")) else [],
                in_library=None if history else True,
                added_at=parse_time(cell(row, "added")),
                rating=parse_rating(cell(row, "rating")),
                loved=parse_bool(cell(row, "loved")),
                plays=int(cell(row, "plays")) if cell(row, "plays").isdigit() else None,
                skips=int(cell(row, "skips")) if cell(row, "skips").isdigit() else None,
                last_played=parse_time(cell(row, "last_played")),
                tags=[tag.strip() for tag in cell(row, "tags").split(";") if tag.strip()],
            )
        )
        if cell(row, "type").casefold() == "favorite" and entry.loved is None:
            entry.loved = True
        playlist = cell(row, "playlist")
        if playlist and playlist not in entry.playlists:
            entry.playlists.append(playlist)
        at = parse_time(cell(row, "played_at"))
        if at is not None and history:
            ms = cell(row, "ms_played")
            seconds = int(int(ms) / 1000) if ms.isdigit() else duration
            batch.plays.append(ImportPlay(entry.key, at, seconds, not duration or seconds >= min(30, duration // 2)))
    info["history"] = history
    return batch, info


# ------------------------------------------------------------------ histories


def read_spotify_history(files: list[bytes | str]) -> ImportBatch:
    """Spotify's extended streaming history: one or more Streaming_History_Audio_*.json files."""
    batch = ImportBatch(FORMAT_SPOTIFY_HISTORY)
    for data in files:
        try:
            rows = json.loads(data)
        except (ValueError, UnicodeDecodeError) as err:
            raise ReaderError("not_json") from err
        if not isinstance(rows, list):
            raise ReaderError("not_spotify_history")
        for row in rows:
            if not isinstance(row, dict):
                continue
            title = row.get("master_metadata_track_name") or row.get("trackName")
            artist = row.get("master_metadata_album_artist_name") or row.get("artistName")
            end = parse_time(row.get("ts") or row.get("endTime"))
            if not title or not artist or end is None:
                continue
            uri = str(row.get("spotify_track_uri") or "")
            spotify = _spotify_id(uri)
            key = spotify or f"{artist}|{title}".casefold()
            entry = batch.entry(
                ImportEntry(
                    key=key,
                    title=str(title),
                    artists=[str(artist)],
                    album=str(row.get("master_metadata_album_album_name") or ""),
                    ids={"spotify": [spotify]} if spotify else {},
                )
            )
            ms = int(row.get("ms_played") or row.get("msPlayed") or 0)
            skipped = bool(row.get("skipped")) or row.get("reason_end") in ("fwdbtn", "backbtn")
            # Spotify notes the end of a listen; the start is earlier by what was played
            batch.plays.append(ImportPlay(entry.key, end - ms // 1000, ms // 1000, not skipped and ms >= 30000))
    if not batch.plays:
        raise ReaderError("not_spotify_history")
    return batch


def read_listenbrainz(data: bytes | str) -> ImportBatch:
    """Listens exported from ListenBrainz: a JSON list or JSON lines."""
    text = data if isinstance(data, str) else decode(data)
    stripped = text.strip()
    try:
        rows = (
            json.loads(stripped) if stripped.startswith("[") else [json.loads(line) for line in stripped.splitlines()]
        )
    except ValueError as err:
        raise ReaderError("not_json") from err
    batch = ImportBatch(FORMAT_LISTENBRAINZ)
    for row in rows:
        if not isinstance(row, dict):
            continue
        meta = row.get("track_metadata") or {}
        extra = meta.get("additional_info") or {}
        mapping = meta.get("mbid_mapping") or {}
        title, artist = meta.get("track_name"), meta.get("artist_name")
        at = parse_time(row.get("listened_at"))
        if not title or not artist or at is None:
            continue
        ids: dict[str, list[str]] = {}
        _add_id(ids, "musicbrainz", extra.get("recording_mbid") or mapping.get("recording_mbid"))
        _add_id(ids, "isrc", extra.get("isrc"))
        spotify = _spotify_id(str(extra.get("spotify_id") or ""))
        if spotify:
            _add_id(ids, "spotify", spotify)
        key = (ids.get("musicbrainz") or [f"{artist}|{title}".casefold()])[0]
        entry = batch.entry(
            ImportEntry(
                key=key,
                title=str(title),
                artists=[str(artist)],
                album=str(meta.get("release_name") or ""),
                duration=int((extra.get("duration_ms") or 0) / 1000) or int(extra.get("duration") or 0),
                ids=ids,
            )
        )
        batch.plays.append(ImportPlay(entry.key, at, entry.duration, True))
    if not batch.plays:
        raise ReaderError("not_listenbrainz")
    return batch


def read_scrobbler_log(data: bytes | str) -> ImportBatch:
    """The .scrobbler.log of portable players (Audioscrobbler 1.1): tab separated, L = listened, S = skipped."""
    text = data if isinstance(data, str) else decode(data)
    batch = ImportBatch(FORMAT_SCROBBLER_LOG)
    utc = "#TZ/UTC" in text
    for line in text.splitlines():
        if not line or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) < 7:
            continue
        artist, album, title, _number, duration, rating, timestamp = parts[:7]
        mbid = parts[7] if len(parts) > 7 else ""
        at = parse_time(timestamp)
        if not title or at is None:
            continue
        if not utc:
            batch.warnings.append("local_time")
            utc = True
        key = mbid or f"{artist}|{title}".casefold()
        entry = batch.entry(
            ImportEntry(
                key=key,
                title=title,
                artists=[artist] if artist else [],
                album=album,
                duration=parse_duration(duration),
                ids={"musicbrainz": [mbid]} if mbid else {},
            )
        )
        batch.plays.append(ImportPlay(entry.key, at, entry.duration, rating.upper() != "S"))
    if not batch.plays:
        raise ReaderError("not_scrobbler_log")
    return batch


def detect(name: str, data: bytes) -> str:
    """The format of a file, by its name and its first bytes."""
    lowered = name.casefold()
    head = data[:4000].lstrip()
    if lowered.endswith((".oml.json", ".oml.json.gz")) or b'"format": "oml/' in head or b'"format":"oml/' in head:
        return FORMAT_OML
    if lowered.endswith(".xml") or (head.startswith(b"<?xml") and b"plist" in head):
        return FORMAT_ITUNES
    if lowered.endswith(".log") or head.startswith(b"#AUDIOSCROBBLER"):
        return FORMAT_SCROBBLER_LOG
    if head.startswith(b"[") and (b"ms_played" in head or b"msPlayed" in head):
        return FORMAT_SPOTIFY_HISTORY
    if (head.startswith(b"[") or head.startswith(b"{")) and b"listened_at" in head:
        return FORMAT_LISTENBRAINZ
    return FORMAT_CSV
