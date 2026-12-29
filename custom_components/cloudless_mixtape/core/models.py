"""Plain data that moves between a music backend and the core."""

from __future__ import annotations

from dataclasses import dataclass, field

RATING_MODE_HEART = "heart"
RATING_MODE_STARS = "stars"
RATING_MAX = 100
RATING_STEP = 20  # one star

SOURCE_IMPORT = "apple"
SOURCE_BACKEND = "backend"
SOURCE_SEEN = "seen"
SOURCE_MUSICBRAINZ = "musicbrainz"


# Where a change comes from
ORIGIN_CARD = "card"  # a player surface: the card, the sidebar page, an app
ORIGIN_VOICE = "voice"
ORIGIN_ACTION = "action"  # an action called by a person, e.g. from a dashboard button
ORIGIN_AUTOMATION = "automation"  # an action without a person: automations and scripts
ORIGIN_SYNC = "sync"  # the music backend or its provider told us
ORIGIN_SYSTEM = "system"  # Mixtape itself
ORIGIN_UNDO = "undo"
ORIGIN_APP_OFFLINE = "app_offline"  # made in the app without a connection, handed over later
ORIGIN_LEGACY = "legacy"  # from before there was a change log


@dataclass(frozen=True, slots=True)
class Actor:
    """Who changes something, how, and in whose profile."""

    profile_id: int | None = None  # None: the main profile, whose account the backend's library is
    user_id: str | None = None  # the Home Assistant user, if a person acted
    origin: str = ORIGIN_CARD
    at: int | None = None  # when it happened, unix seconds, if not now (a change handed over later)


@dataclass(slots=True)
class BackendTrack:
    """A track as a music backend reports it."""

    item_id: str  # id inside the backend's library, only valid until it is rebuilt
    uri: str
    title: str
    artists: list[str] = field(default_factory=list)
    album: str = ""
    version: str = ""
    duration: int = 0  # seconds
    favorite: bool = False
    isrcs: list[str] = field(default_factory=list)
    mbid: str | None = None
    # (provider domain, id at that provider), stable across a rebuild of the backend
    provider_ids: list[tuple[str, str]] = field(default_factory=list)
    genres: list[str] = field(default_factory=list)
    added_at: int | None = None  # unix seconds
    released: str | None = None  # "YYYY-MM-DD", "YYYY-MM" or "YYYY"
    image: str | None = None  # a cover a browser can load
    # The accounts at music services whose libraries hold this track (backend names, e.g. apple_music--ZokzVbbi)
    accounts: list[str] = field(default_factory=list)
    album_item: str | None = None  # the backend's library entry of the album
    # (name, backend library entry, MusicBrainz id) of each artist, in order
    artist_items: list[tuple[str, str | None, str | None]] = field(default_factory=list)


@dataclass(slots=True)
class BackendAlbum:
    """An album of the backend's library."""

    item_id: str
    title: str
    artists: list[str] = field(default_factory=list)
    year: int | None = None
    barcode: str | None = None
    mbid: str | None = None  # MusicBrainz release group, else release
    label: str | None = None
    image: str | None = None


@dataclass(slots=True)
class FavoritePush:
    """A favorite the backend still has to be told about."""

    item_id: str
    favorite: bool


@dataclass(slots=True)
class UpsertResult:
    """What taking over one backend track did."""

    song_id: int
    created: bool = False
    linked: bool = False  # bound to a song that was known but not in the library
    pushes: list[FavoritePush] = field(default_factory=list)


@dataclass(slots=True)
class LibraryStats:
    """Numbers for the status display."""

    songs: int = 0
    in_library: int = 0
    favorites: int = 0
    rated: int = 0
    unlinked: int = 0
    plays: int = 0


@dataclass(slots=True)
class Candidate:
    """A song Rotation may pick."""

    song_id: int
    uri: str
    artist_key: str
    rating: int | None
    favorite: bool
    added_at: int | None
    released: str | None
    genres: list[str]
    completed_plays: int
    last_played: int | None
    skipped_plays: int = 0
    tags: frozenset[int] = frozenset()
    title_id: int | None = None  # the title this version belongs to in the profile's view
    version_kind: str = "original"
    blocked: bool = False  # "do not play"
    title_rating: int | None = None  # what versions without a rating of their own inherit
    available: bool = True  # some source can play it for the profile
    # For a title drawn as a whole: its versions; the candidate itself stands for all of them
    members: tuple[Candidate, ...] = ()


GUEST_REQUEST = "request"
GUEST_BOOST = "boost"  # moved ahead of the other requests


@dataclass(slots=True)
class QueueEntry:
    """One item of a backend queue."""

    item_id: str
    uri: str
    name: str = ""
    title: str = ""
    artists: list[str] = field(default_factory=list)
    album: str = ""
    duration: int = 0
    image: str | None = None
    guest: str | None = None  # a guest of a party asked for it: GUEST_REQUEST or GUEST_BOOST


@dataclass(slots=True)
class PartyInfo:
    """A party as the backend has it set up. Without guest access there is no address to join."""

    url: str | None = None  # where guests join
    queue_id: str | None = None  # the queue guests fill
    name: str = ""
    text: str = ""  # what stands beside the code
    karaoke: bool = False
    lyrics_ahead: bool = True  # a line lights up just before it is sung
    burn_in_guard: bool = True
    can_add: bool = True
    can_boost: bool = True
    can_skip: bool = False
    request_color: str = ""
    boost_color: str = ""


@dataclass(slots=True)
class MediaEntry:
    """Something to browse or to play: a track, an album, an artist or a playlist."""

    media_type: str
    uri: str
    item_id: str
    provider: str  # "library" or the provider it comes straight from
    title: str
    artists: list[str] = field(default_factory=list)
    album: str = ""
    version: str = ""
    duration: int = 0
    year: int | None = None
    owner: str = ""
    image: str | None = None
    favorite: bool = False
    editable: bool = False  # a playlist whose tracks can be changed
    origin: str = ""  # the service a library entry comes from, as the backend names it

    @property
    def in_library(self) -> bool:
        return self.provider == "library"


MEDIA_TYPES = ("track", "album", "artist", "playlist")


@dataclass(slots=True)
class QueueInfo:
    """The state of a backend queue."""

    queue_id: str
    name: str = ""
    available: bool = True
    state: str = "idle"  # playing, paused, idle
    current_index: int | None = None
    current_item_id: str | None = None
    current_track: BackendTrack | None = None
    autoplay: bool = False
    shuffle: bool = False
    items: int = 0
    elapsed: float | None = None  # seconds into the song, at the unix time `elapsed_at`
    elapsed_at: float | None = None
    media_type: str = ""  # of the current item: track, radio, podcast_episode, …
