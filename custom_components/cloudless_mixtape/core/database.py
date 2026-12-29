"""The SQLite file that holds everything Mixtape knows."""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
import sqlite3
import threading

from .normalize import spelled_key

SCHEMA_VERSION = 14

_SCHEMA_V1 = """
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artists TEXT NOT NULL DEFAULT '[]',      -- JSON list of names
    album TEXT NOT NULL DEFAULT '',
    version TEXT NOT NULL DEFAULT '',
    duration INTEGER NOT NULL DEFAULT 0,     -- seconds
    genres TEXT NOT NULL DEFAULT '[]',       -- JSON list
    title_key TEXT NOT NULL,
    artist_key TEXT NOT NULL,
    album_key TEXT NOT NULL DEFAULT '',
    in_library INTEGER NOT NULL DEFAULT 0,
    rating INTEGER,                          -- 10..100, NULL = not rated
    rating_at INTEGER,
    favorite INTEGER NOT NULL DEFAULT 0,
    favorite_at INTEGER,
    added_at INTEGER,                        -- unix seconds
    added_source TEXT,
    released TEXT,                           -- YYYY, YYYY-MM or YYYY-MM-DD
    released_source TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);
CREATE INDEX songs_title_key ON songs (title_key);
CREATE INDEX songs_in_library ON songs (in_library);

-- Stable ways to recognise a song: ISRCs, MusicBrainz id, provider catalog ids
CREATE TABLE identifiers (
    kind TEXT NOT NULL,
    value TEXT NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    PRIMARY KEY (kind, value)
);
CREATE INDEX identifiers_song ON identifiers (song_id);

-- The backend's own library entries. Their ids change when the backend is rebuilt.
CREATE TABLE backend_items (
    backend TEXT NOT NULL,
    item_id TEXT NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    uri TEXT NOT NULL DEFAULT '',
    favorite_seen INTEGER,                   -- the favorite the backend last reported
    push_run INTEGER,                        -- sync run in which we told the backend our favorite
    present INTEGER NOT NULL DEFAULT 1,
    sync_run INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (backend, item_id)
);
CREATE INDEX backend_items_song ON backend_items (song_id);

CREATE TABLE rating_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    at INTEGER NOT NULL,
    rating INTEGER,
    favorite INTEGER NOT NULL,
    origin TEXT NOT NULL                     -- user, backend, import, sync
);
CREATE INDEX rating_history_song ON rating_history (song_id);

CREATE TABLE albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    artist TEXT NOT NULL DEFAULT '',
    album_key TEXT NOT NULL,
    artist_key TEXT NOT NULL,
    rating INTEGER,
    rating_at INTEGER,
    UNIQUE (album_key, artist_key)
);

CREATE TABLE plays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    played_at INTEGER NOT NULL,
    player TEXT NOT NULL DEFAULT '',
    seconds INTEGER NOT NULL DEFAULT 0,
    completed INTEGER NOT NULL,              -- 0 = skipped
    origin TEXT NOT NULL DEFAULT 'live'      -- live, import
);
CREATE INDEX plays_song ON plays (song_id);
CREATE INDEX plays_at ON plays (played_at);
"""

_SCHEMA_V2 = """
CREATE TABLE presets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    settings TEXT NOT NULL,                  -- JSON
    position INTEGER NOT NULL DEFAULT 0
);

-- A running Rotation per queue
CREATE TABLE sessions (
    queue_id TEXT PRIMARY KEY,
    settings TEXT NOT NULL,                  -- JSON
    preset_id INTEGER,
    auto_items TEXT NOT NULL DEFAULT '[]',   -- JSON list of queue item ids Mixtape put in, in order
    autoplay_before INTEGER,
    started_at INTEGER NOT NULL
);
"""

# Zero stars are gone: the lowest rating is half a star, and zero means not rated.
_SCHEMA_V3 = """
UPDATE songs SET rating = NULL WHERE rating <= 0;
UPDATE albums SET rating = NULL WHERE rating <= 0;
"""

# Profiles: one person each. What a person knows about a song moves out of `songs` into
# `profile_songs`; plays, presets and running Rotations get an owner. Everything there is
# belongs to the first profile, the one whose account the backend's library is. Every lasting
# change is written into `changes`, the old rating history included.
_SCHEMA_V4 = """
CREATE TABLE profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'ha',       -- where its people come from: Home Assistant users
    created_at INTEGER NOT NULL
);

-- Who acts as which profile: Home Assistant user ids
CREATE TABLE profile_users (
    user_id TEXT PRIMARY KEY,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE
);
CREATE INDEX profile_users_profile ON profile_users (profile_id);

CREATE TABLE profile_settings (
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (profile_id, key)
);

-- What one person knows about a song. A row exists once there is something to know.
CREATE TABLE profile_songs (
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    in_library INTEGER NOT NULL DEFAULT 0,
    rating INTEGER,                          -- 10..100, NULL = not rated
    rating_at INTEGER,
    favorite INTEGER NOT NULL DEFAULT 0,
    favorite_at INTEGER,
    added_at INTEGER,
    added_source TEXT,
    removed_at INTEGER,
    PRIMARY KEY (profile_id, song_id)
);
CREATE INDEX profile_songs_song ON profile_songs (song_id);
CREATE INDEX profile_songs_library ON profile_songs (profile_id, in_library);

-- Every lasting change, to find and take back what went wrong
CREATE TABLE changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at INTEGER NOT NULL,
    user_id TEXT,                            -- Home Assistant user, none for the backend or automations
    profile_id INTEGER,                      -- whose data changed; kept when the profile goes
    origin TEXT NOT NULL,                    -- card, voice, action, automation, sync, undo, legacy, ...
    kind TEXT NOT NULL,                      -- rating, library, preset, link, setting, profile, ...
    subject TEXT NOT NULL DEFAULT '',        -- e.g. song:12, preset:3, setting:rating_mode
    label TEXT NOT NULL DEFAULT '',          -- what the subject was called then
    old TEXT,                                -- JSON
    new TEXT,                                -- JSON
    parent_id INTEGER REFERENCES changes (id) ON DELETE CASCADE,  -- the change this one is part of
    undone_by INTEGER
);
CREATE INDEX changes_at ON changes (at);
CREATE INDEX changes_profile ON changes (profile_id, at);
CREATE INDEX changes_subject ON changes (subject, at);
CREATE INDEX changes_parent ON changes (parent_id);

INSERT INTO profiles (id, name, source, created_at) VALUES (1, '', 'ha', CAST(strftime('%s', 'now') AS INTEGER));
INSERT INTO settings (key, value) VALUES ('main_profile', '1')
    ON CONFLICT (key) DO UPDATE SET value = excluded.value;

INSERT INTO profile_settings (profile_id, key, value)
    SELECT 1, key, value FROM settings WHERE key IN ('rating_mode', 'favorite_threshold', 'half_stars', 'presets_seeded');
DELETE FROM settings WHERE key IN ('rating_mode', 'favorite_threshold', 'half_stars', 'presets_seeded');

INSERT INTO profile_songs (profile_id, song_id, in_library, rating, rating_at, favorite, favorite_at, added_at, added_source)
    SELECT 1, id, in_library, rating, rating_at, favorite, favorite_at, added_at, added_source FROM songs
    WHERE in_library = 1 OR rating IS NOT NULL OR favorite = 1 OR added_at IS NOT NULL;

INSERT INTO changes (at, user_id, profile_id, origin, kind, subject, label, old, new)
    SELECT h.at, NULL, 1, 'legacy', 'rating', 'song:' || h.song_id,
           COALESCE((SELECT json_extract(s.artists, '$[0]') || ' – ' FROM songs s WHERE s.id = h.song_id), '')
               || COALESCE((SELECT s.title FROM songs s WHERE s.id = h.song_id), ''),
           CASE WHEN h.previous_favorite IS NULL THEN NULL
                ELSE json_object('rating', h.previous_rating, 'favorite', json(CASE WHEN h.previous_favorite THEN 'true' ELSE 'false' END)) END,
           json_object('rating', h.rating, 'favorite', json(CASE WHEN h.favorite THEN 'true' ELSE 'false' END))
    FROM (SELECT *, LAG(rating) OVER w AS previous_rating, LAG(favorite) OVER w AS previous_favorite
          FROM rating_history WINDOW w AS (PARTITION BY song_id ORDER BY at, id)) h
    ORDER BY h.at, h.id;
DROP TABLE rating_history;

ALTER TABLE songs DROP COLUMN rating;
ALTER TABLE songs DROP COLUMN rating_at;
ALTER TABLE songs DROP COLUMN favorite;
ALTER TABLE songs DROP COLUMN favorite_at;
ALTER TABLE songs DROP COLUMN added_at;
ALTER TABLE songs DROP COLUMN added_source;

ALTER TABLE plays ADD COLUMN profile_id INTEGER REFERENCES profiles (id) ON DELETE CASCADE;
UPDATE plays SET profile_id = 1;
CREATE INDEX plays_profile ON plays (profile_id, played_at);

ALTER TABLE presets ADD COLUMN profile_id INTEGER REFERENCES profiles (id) ON DELETE CASCADE;
UPDATE presets SET profile_id = 1;

ALTER TABLE sessions ADD COLUMN profile_id INTEGER;
UPDATE sessions SET profile_id = 1;
"""

# A cover per song, so libraries that live only in Mixtape show pictures too
_SCHEMA_V5 = """
ALTER TABLE songs ADD COLUMN image TEXT;
CREATE INDEX songs_album ON songs (album_key);
"""

# Tags: words of one's own, such as "Party" or "Ruhig", that a person puts on songs to pick them in a mix.
# A shared tag is open to every profile: everybody can put it on songs, and a mix by it plays all of them.
_SCHEMA_V6 = """
CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,  -- whose it is
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '',
    shared INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX tags_name ON tags (profile_id, name COLLATE NOCASE);
CREATE INDEX tags_shared ON tags (shared);

CREATE TABLE song_tags (
    tag_id INTEGER NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    profile_id INTEGER REFERENCES profiles (id) ON DELETE SET NULL,  -- who put it there
    added_at INTEGER NOT NULL,
    PRIMARY KEY (tag_id, song_id)
);
CREATE INDEX song_tags_profile ON song_tags (profile_id);
CREATE INDEX song_tags_song ON song_tags (song_id);
"""

# A shared tag can be open for everybody to rename and recolour
_SCHEMA_V7 = """
ALTER TABLE tags ADD COLUMN editable INTEGER NOT NULL DEFAULT 1;
"""

# Artists a person follows, and what their providers have released
_SCHEMA_V8 = """
CREATE TABLE followed_artists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    artist_key TEXT NOT NULL,
    uri TEXT NOT NULL,                       -- the artist at a provider, where releases are looked up
    source_uri TEXT NOT NULL DEFAULT '',     -- the address it was followed from, e.g. library://artist/12
    image TEXT,
    auto INTEGER NOT NULL DEFAULT 0,         -- followed because of its hearts
    active INTEGER NOT NULL DEFAULT 1,       -- 0: an automatic one that was taken away, so it does not come back
    created_at INTEGER NOT NULL,
    UNIQUE (profile_id, artist_key)
);

CREATE TABLE artist_releases (
    artist_uri TEXT NOT NULL,
    uri TEXT NOT NULL,
    name TEXT NOT NULL,
    album_type TEXT NOT NULL DEFAULT '',
    year INTEGER,
    image TEXT,
    first_seen INTEGER NOT NULL,
    new INTEGER NOT NULL DEFAULT 0,          -- shown as new
    announced INTEGER NOT NULL DEFAULT 0,    -- came after the first look, so people are told
    PRIMARY KEY (artist_uri, uri)
);
CREATE INDEX artist_releases_seen ON artist_releases (first_seen);
"""

# The library, stage 1: accounts, titles with versions, albums and artists, open questions.
# - An account is one login at a music service as the backend knows it, e.g. an Apple Music
#   account in Music Assistant. It belongs to a profile; its library is that profile's.
# - A song is one recording (a version). Versions of the same song by the same artist share a
#   title; which versions join a title is up to each profile (grouping level and rules).
# Titles, version kinds and accounts are filled in by Mixtape after the migration.
_SCHEMA_V9 = """
CREATE TABLE accounts (
    id TEXT PRIMARY KEY,                     -- the backend's name, e.g. apple_music--ZokzVbbi
    provider TEXT NOT NULL DEFAULT '',       -- apple_music, spotify, filesystem_local, ...
    name TEXT NOT NULL DEFAULT '',
    profile_id INTEGER REFERENCES profiles (id) ON DELETE SET NULL,  -- whose it is, NULL: the main profile
    shared INTEGER NOT NULL DEFAULT 0,       -- others may play from it
    seen_at INTEGER NOT NULL
);

-- In which accounts' libraries a backend entry is
CREATE TABLE item_accounts (
    backend TEXT NOT NULL,
    item_id TEXT NOT NULL,
    account TEXT NOT NULL,
    PRIMARY KEY (backend, item_id, account),
    FOREIGN KEY (backend, item_id) REFERENCES backend_items (backend, item_id) ON DELETE CASCADE
);
CREATE INDEX item_accounts_account ON item_accounts (account);

-- A library entry that came from an account leaves with it; one a person added in Mixtape stays
ALTER TABLE profile_songs ADD COLUMN via_account INTEGER NOT NULL DEFAULT 0;
UPDATE profile_songs SET via_account = 1
    WHERE in_library = 1 AND profile_id = (SELECT CAST(value AS INTEGER) FROM settings WHERE key = 'main_profile');
ALTER TABLE profile_songs ADD COLUMN blocked INTEGER NOT NULL DEFAULT 0;  -- "do not play"

CREATE TABLE titles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    artist_key TEXT NOT NULL,
    base_key TEXT NOT NULL,                  -- the title without version markers
    name TEXT NOT NULL DEFAULT '',           -- shown when the versions disagree
    work TEXT,                               -- MusicBrainz work, later
    created_at INTEGER NOT NULL,
    UNIQUE (artist_key, base_key)
);
ALTER TABLE songs ADD COLUMN title_id INTEGER REFERENCES titles (id) ON DELETE SET NULL;
ALTER TABLE songs ADD COLUMN version_kind TEXT NOT NULL DEFAULT 'original';
ALTER TABLE songs ADD COLUMN version_label TEXT NOT NULL DEFAULT '';
ALTER TABLE songs ADD COLUMN version_base TEXT NOT NULL DEFAULT '';
CREATE INDEX songs_title ON songs (title_id);

-- What a profile knows about a title as a whole: the rating its versions inherit, the version it prefers
CREATE TABLE profile_titles (
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    title_id INTEGER NOT NULL REFERENCES titles (id) ON DELETE CASCADE,
    rating INTEGER,
    rating_at INTEGER,
    preferred_song INTEGER REFERENCES songs (id) ON DELETE SET NULL,
    always_preferred INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (profile_id, title_id)
);

-- A profile's own decisions, stronger than anything Mixtape finds by itself:
-- own_title: the song is a title of its own; join_title: the song belongs to other_id's title;
-- same_recording / different_recording: two songs are, or are not, one recording.
CREATE TABLE match_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    other_id INTEGER REFERENCES songs (id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL
);
CREATE INDEX match_rules_profile ON match_rules (profile_id, song_id);

CREATE TABLE artists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    artist_key TEXT NOT NULL,
    mbid TEXT,
    image TEXT,
    item_id TEXT,                            -- the backend's library entry
    UNIQUE (artist_key)
);
CREATE TABLE song_artists (
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    artist_id INTEGER NOT NULL REFERENCES artists (id) ON DELETE CASCADE,
    position INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (song_id, artist_id)
);
CREATE INDEX song_artists_artist ON song_artists (artist_id);

ALTER TABLE albums ADD COLUMN barcode TEXT;
ALTER TABLE albums ADD COLUMN mbid TEXT;
ALTER TABLE albums ADD COLUMN released TEXT;
ALTER TABLE albums ADD COLUMN label TEXT;
ALTER TABLE albums ADD COLUMN image TEXT;
ALTER TABLE albums ADD COLUMN item_id TEXT;  -- the backend's library entry
CREATE INDEX albums_item ON albums (item_id);
ALTER TABLE backend_items ADD COLUMN album_item TEXT;  -- the album entry the track is on
CREATE TABLE album_songs (
    album_id INTEGER NOT NULL REFERENCES albums (id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    PRIMARY KEY (album_id, song_id)
);
CREATE INDEX album_songs_song ON album_songs (song_id);

-- Which entry a play went through, so a recording split later keeps its plays apart
ALTER TABLE plays ADD COLUMN uri TEXT;

-- Questions for a person: probable duplicates and versions, unsure matches, later import conflicts
CREATE TABLE open_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER REFERENCES profiles (id) ON DELETE CASCADE,  -- NULL: everybody's
    kind TEXT NOT NULL,                      -- same_recording, version, ...
    origin TEXT NOT NULL DEFAULT 'sync',     -- sync, import:<id>, ...
    song_id INTEGER REFERENCES songs (id) ON DELETE CASCADE,
    other_id INTEGER REFERENCES songs (id) ON DELETE CASCADE,
    data TEXT NOT NULL DEFAULT '{}',         -- JSON
    state TEXT NOT NULL DEFAULT 'open',      -- open, later, ignored, done
    created_at INTEGER NOT NULL,
    UNIQUE (kind, song_id, other_id)
);
CREATE INDEX open_items_state ON open_items (state, kind);
"""


# Imports: each one a job that can be looked at before, continued later and taken back as a whole.
# Play counts from a file (e.g. "played 45 times" in Apple Music) have no times; they are kept apart
# from the plays Mixtape saw, so statistics and listening volume stay true.
_SCHEMA_V10 = """
CREATE TABLE import_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER REFERENCES profiles (id) ON DELETE CASCADE,
    format TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT 'preview',   -- preview, applied, undone, discarded
    rules TEXT NOT NULL DEFAULT '{}',        -- JSON
    stats TEXT NOT NULL DEFAULT '{}',        -- JSON
    plan TEXT NOT NULL DEFAULT '{}',         -- JSON: what applying does, and what it replaced
    change_id INTEGER,                       -- the entry in the change log
    created_at INTEGER NOT NULL,
    applied_at INTEGER
);
ALTER TABLE profile_songs ADD COLUMN imported_plays INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profile_songs ADD COLUMN imported_skips INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profile_songs ADD COLUMN imported_last_played INTEGER;
CREATE INDEX plays_origin ON plays (origin);

-- A person's corrections to what the sources say (title, artists, album, genres, year, version kind).
-- They are facts, so they hold for the whole household, and no comparison overwrites them.
CREATE TABLE corrections (
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    field TEXT NOT NULL,
    value TEXT NOT NULL,                     -- JSON
    user_id TEXT,
    at INTEGER NOT NULL,
    PRIMARY KEY (song_id, field)
);
"""

# Who leads a library: Music Assistant or Mixtape. With Mixtape leading, each account is compared
# in a direction (read, both, mirror); what an account held at the last look shows what changed.
_SCHEMA_V11 = """
ALTER TABLE accounts ADD COLUMN direction TEXT;       -- read, both, mirror; NULL: the default
ALTER TABLE accounts ADD COLUMN on_removed TEXT;      -- report, remove, readd; NULL: the default
ALTER TABLE accounts ADD COLUMN snapshot_at INTEGER;  -- when account_songs was last taken
CREATE TABLE account_songs (
    account TEXT NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    PRIMARY KEY (account, song_id)
);
CREATE INDEX account_songs_song ON account_songs (song_id);
ALTER TABLE profile_songs ADD COLUMN removed_reason TEXT;  -- old_library, mixtape_library, account
-- Mixtape's library of a profile that went back to Music Assistant, to be resumed later
CREATE TABLE saved_library (
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    added_at INTEGER,
    PRIMARY KEY (profile_id, song_id)
);
-- Profiles an account is shared with, beside its owner (accounts.shared: with everybody)
CREATE TABLE account_shares (
    account TEXT NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    PRIMARY KEY (account, profile_id)
);
-- When a song was last looked for in a service's catalog, and whether it was found
CREATE TABLE catalog_checks (
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    checked_at INTEGER NOT NULL,
    found INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (song_id, provider)
);
-- Playlists of a library Mixtape leads: its own, or taken over from Music Assistant and mirrored back
CREATE TABLE playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    backend_item TEXT,                       -- Music Assistant's library playlist it mirrors
    mirror INTEGER NOT NULL DEFAULT 1,
    seen TEXT NOT NULL DEFAULT '[]',         -- the backend's songs at the last comparison, JSON
    changed_at INTEGER NOT NULL DEFAULT 0,   -- when Mixtape changed it
    dirty INTEGER NOT NULL DEFAULT 0,        -- Mixtape changed it since the backend last had it
    synced_at INTEGER,
    created_at INTEGER NOT NULL
);
CREATE INDEX playlists_profile ON playlists (profile_id);
CREATE TABLE playlist_songs (
    playlist_id INTEGER NOT NULL REFERENCES playlists (id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    PRIMARY KEY (playlist_id, position)
);
CREATE INDEX playlist_songs_song ON playlist_songs (song_id);
-- What Music Assistant must still be told for an account: add or remove a song
CREATE TABLE pending_pushes (
    account TEXT NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    tries INTEGER NOT NULL DEFAULT 0,
    error TEXT NOT NULL DEFAULT '',
    at INTEGER NOT NULL,
    PRIMARY KEY (account, song_id)
);
"""

# Songs a Mixtape-led library removed that the service keeps (Apple Music cannot delete through Music
# Assistant): they stay out of the library when the service brings them back, and are listed to delete by hand.
_SCHEMA_V12 = """
CREATE TABLE left_at_service (
    account TEXT NOT NULL,
    song_id INTEGER NOT NULL REFERENCES songs (id) ON DELETE CASCADE,
    at INTEGER NOT NULL,
    PRIMARY KEY (account, song_id)
);
"""

# Playlists shared with every profile, like tags: to play, or also to change
_SCHEMA_V13 = """
ALTER TABLE playlists ADD COLUMN shared INTEGER NOT NULL DEFAULT 0;
ALTER TABLE playlists ADD COLUMN editable INTEGER NOT NULL DEFAULT 0;
"""

# What the light show knows about a song: how strong it is, its course, and whether it was wished calmer or stronger
_SCHEMA_V14 = """
CREATE TABLE song_lights (
    song_id INTEGER PRIMARY KEY REFERENCES songs (id) ON DELETE CASCADE,
    adjust INTEGER NOT NULL DEFAULT 0,       -- steps, -2 calmer .. 2 stronger
    memory TEXT,                             -- JSON, once the song was heard as a whole
    heard_at INTEGER
);
"""

_MIGRATIONS: dict[int, str] = {
    1: _SCHEMA_V1,
    2: _SCHEMA_V2,
    3: _SCHEMA_V3,
    4: _SCHEMA_V4,
    5: _SCHEMA_V5,
    6: _SCHEMA_V6,
    7: _SCHEMA_V7,
    8: _SCHEMA_V8,
    9: _SCHEMA_V9,
    10: _SCHEMA_V10,
    11: _SCHEMA_V11,
    12: _SCHEMA_V12,
    13: _SCHEMA_V13,
    14: _SCHEMA_V14,
}


class DatabaseTooNew(Exception):
    """The file was written by a newer version of Mixtape."""


class Database:
    """One connection, used from any thread, one caller at a time."""

    def __init__(self, path: str | Path) -> None:
        self.path = str(path)
        self.lock = threading.RLock()
        self._conn: sqlite3.Connection | None = None
        self._depth = 0

    @property
    def conn(self) -> sqlite3.Connection:
        if self._conn is None:
            raise RuntimeError("Database is not open")
        return self._conn

    def open(self) -> None:
        """Open the file, create it if needed and bring it to the current schema."""
        with self.lock:
            if self._conn is not None:
                return
            if self.path != ":memory:":
                Path(self.path).parent.mkdir(parents=True, exist_ok=True)
            conn = sqlite3.connect(self.path, check_same_thread=False, isolation_level=None)
            conn.row_factory = sqlite3.Row
            # Names in German spelling for searches, so Cyrillic songs are found under either name
            conn.create_function("spelled", 1, spelled_key, deterministic=True)
            conn.execute("PRAGMA foreign_keys = ON")
            if self.path != ":memory:":
                conn.execute("PRAGMA journal_mode = WAL")
                conn.execute("PRAGMA synchronous = NORMAL")
            self._conn = conn
            self._migrate()

    def close(self) -> None:
        with self.lock:
            if self._conn is not None:
                self.checkpoint()
                self._conn.close()
                self._conn = None

    def checkpoint(self) -> None:
        """Write everything into the main file, so a copy of it is complete."""
        with self.lock:
            if self._conn is not None and self.path != ":memory:":
                self._conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")

    def _migrate(self) -> None:
        version = self.conn.execute("PRAGMA user_version").fetchone()[0]
        if version > SCHEMA_VERSION:
            raise DatabaseTooNew(f"Database has schema {version}, this version knows {SCHEMA_VERSION}")
        for target in range(version + 1, SCHEMA_VERSION + 1):
            with self.transaction():
                for statement in _split(_MIGRATIONS[target]):
                    self.conn.execute(statement)
                self.conn.execute(f"PRAGMA user_version = {target}")

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Connection]:
        """All or nothing. Nested use joins the outer transaction."""
        with self.lock:
            conn = self.conn
            outer = self._depth == 0
            if outer:
                conn.execute("BEGIN IMMEDIATE")
            self._depth += 1
            try:
                yield conn
            except BaseException:
                self._depth -= 1
                if outer:
                    conn.execute("ROLLBACK")
                raise
            self._depth -= 1
            if outer:
                conn.execute("COMMIT")


def _split(script: str) -> list[str]:
    """Split a schema script into statements. Comments may hold semicolons, statements not."""
    lines = [line.split("--", 1)[0] for line in script.splitlines()]
    return [statement.strip() for statement in "\n".join(lines).split(";") if statement.strip()]
