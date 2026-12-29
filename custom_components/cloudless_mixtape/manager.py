"""Keeps the database and Music Assistant in step."""

from __future__ import annotations

import asyncio
from collections.abc import Coroutine
import contextlib
from datetime import UTC, datetime, timedelta
import gzip
import json
import logging
from pathlib import Path
import random
import re
import shutil
import time
from typing import Any
from urllib.parse import quote, urljoin
import uuid
import zipfile

from aiohttp import ClientError, ClientTimeout
from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_TOKEN, CONF_URL
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryNotReady, HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_change, async_track_time_interval
from homeassistant.util import slugify

from .apps import AppAccess
from .const import (
    API_VERSION,
    CONF_PRESET_PLAYLISTS,
    CONF_SYNC_INTERVAL,
    DATABASE_DIR,
    DATABASE_FILE,
    DEFAULT_PRESETS,
    DEFAULT_SYNC_INTERVAL,
    DOMAIN,
    PLAYLIST_INTERVAL,
    PLAYLIST_PREFIX,
    PLAYLIST_SIZE,
    SIGNAL_PLAYERS,
    SIGNAL_UPDATE,
)
from .core import importer, oml, readers
from .core.backend import (
    ENQUEUE_ADD,
    ENQUEUE_NEXT,
    ENQUEUE_PLAY,
    ENQUEUE_REPLACE,
    ENQUEUE_REPLACE_NEXT,
    BackendError,
    MusicBackend,
)
from .core.catalog import REASON_UNAVAILABLE, best_match
from .core.database import Database, DatabaseTooNew
from .core.engine import UPCOMING_AUTO, UPCOMING_KEEP, RotationEngine, RotationError
from .core.library import (
    CHANGE_LIBRARY,
    CHANGE_PLAYLIST,
    FORMER_ALL,
    FORMER_SORT_REMOVED,
    OWN_PROVIDER,
    SETTING_PRESETS_SEEDED,
    SORT_NAME,
    Library,
    follow_key,
    own_uri,
)
from .core.lyrics import parse_lrc, strip_lrc
from .core.models import (
    MEDIA_TYPES,
    ORIGIN_SYSTEM,
    RATING_STEP,
    Actor,
    BackendTrack,
    Candidate,
    FavoritePush,
    LibraryStats,
    MediaEntry,
    QueueInfo,
)
from .core.modes import MODE_MA, MODE_MIXTAPE, PUSH_ADD
from .core.normalize import album_key, artist_key
from .core.plays import PlayTracker
from .core.radio import (
    RADIO_LIMIT,
    SEED_ARTIST_TRACKS,
    SIMILAR_ARTISTS,
    TOP_PER_ARTIST,
    by_artists,
    library_picks,
    spread,
)
from .core.rotation import normalize_settings
from .frontend import DATA_CARD_URL, card_version
from .groups import GroupKeeper
from .lights import LightShows
from .ma.backend import (
    BUILTIN_PROVIDER,
    EVENT_ADDED,
    EVENT_DELETED,
    EVENT_PLAYED,
    EVENT_PLAYER_UPDATED,
    EVENT_QUEUE_ADDED,
    EVENT_QUEUE_ITEMS_UPDATED,
    EVENT_QUEUE_UPDATED,
    EVENT_SYNC_COMPLETED,
    EVENT_UPDATED,
    MusicAssistantBackend,
    parse_queue,
    parse_track,
    split_uri,
)
from .ma.client import MAAuthError, MAClient, MAConnectionError, MAError
from .musicbrainz import MusicBrainz, MusicBrainzError
from .party import Party
from .preview import async_offer_clip

_LOGGER = logging.getLogger(__name__)

UNAVAILABLE_SHOWN = 6 * 3600  # how long the queue shows a song Rotation passed over
CATALOG_RESULTS = 10  # results looked at per catalog search
IMPORT_SEARCHES = 30  # songs an import did not find, looked for again per comparison
IMPORT_PAUSE = 0.3  # seconds between catalog searches for an import, to go easy on the service
SEARCH_ELSEWHERE_MIN = 3  # characters before MusicBrainz is asked

RECONNECT_MIN = 5
RECONNECT_MAX = 300
SYNC_DEBOUNCE = 20  # seconds after Music Assistant finished its own sync
# Seconds Rotation waits before it touches a queue that changed. After a skip, Music Assistant
# restarts its stream; changing the queue in that moment can make it play the old song again.
PROCESS_DELAY = 4.0
QUEUE_LIMIT = 200  # upcoming items a player surface gets at most
EXPORT_DIR = "export"
SETTING_AUTO_EXPORT = "auto_export"
SETTING_AUTO_EXPORT_LAST = "auto_export_last"
AUTO_EXPORT_HOUR = 3
AUTO_EXPORT_DEFAULTS: dict[str, Any] = {"enabled": False, "keep": 14, "monthly": True, "folder": "", "everyone": True}
IMPORT_DIR = "import"
EXPORT_OML = "oml"
EXPORT_CSV = "csv"
EXPORT_CSV_PLAYS = "csv_plays"
EXPORT_JSPF = "jspf"
EXPORT_M3U8 = "m3u8"
EXPORT_XSPF = "xspf"
EXPORT_PLAYLISTS = (EXPORT_JSPF, EXPORT_M3U8, EXPORT_XSPF)
EXPORT_FORMATS = (EXPORT_OML, EXPORT_CSV, EXPORT_CSV_PLAYS, *EXPORT_PLAYLISTS)
LYRICS_KEPT = 30
LYRICS_TIMEOUT = 8  # seconds
LRCLIB_URL = "https://lrclib.net/api/get"
LRCLIB_AGENT = "CloudlessMixtape (https://github.com/MadisonMedia/cloudless-mixtape)"
# A list that plays on from one of its songs goes into the queue in parts. Music Assistant looks up every song on
# its own, gives up on a request after 60 seconds, and holds back the player's other commands meanwhile.
RUN_FIRST = 5  # songs of the first part, which starts the music
RUN_PART = 10  # songs of every other part
RUN_PAUSE = 0.5  # seconds between two parts
RUN_FAILURES = 3  # parts in a row that may fail before the rest is given up
CHILDREN_LIMIT = 1000  # tracks of a playlist a player surface gets at most
SIMILAR_LIMIT = 25  # similar tracks "More like this" asks for
# Seconds one question of "More like this" may take. The first look at an artist's neighbours makes Music
# Assistant ask the provider, which took 5-10 s per artist in a live test; the questions run side by side.
RADIO_CALL_TIMEOUT = 20
SETTING_LYRICS_OFFSETS = "lyrics_offsets"  # seconds per queue, for speakers that play late
LYRICS_OFFSET_MAX = 10.0
SETTING_SAVED_GROUPS = "saved_groups"  # groups of players kept under a name, e.g. "Downstairs"
GROUP_NAME_MAX = 60
SOURCE_CATALOG = "catalog"
RADIO_PLAY = "play"
RADIO_NEXT = "next"
RADIO_END = "end"
RADIO_MODES = (RADIO_PLAY, RADIO_NEXT, RADIO_END)
SOURCE_LIBRARY = "library"
SETTING_PLAYER_PROFILES = "player_profiles"  # queue -> the profile that started what plays there
SETTING_PLAYER_DEFAULTS = "player_default_profiles"  # queue -> the profile it plays for when nobody started it
SETTING_CHANGE_DAYS = "change_log_days"
DEFAULT_CHANGE_DAYS = 365
CHANGE_DAY_CHOICES = (30, 90, 180, 365, 730, 1825)  # what the card offers; any number of days in range is taken
TOKEN_WARN_DAYS = 30  # a repair issue this long before the Music Assistant token runs out
TOKEN_URGENT_DAYS = 7  # from then on it is an error
ISSUE_TOKEN = "token_expiring"
DAILY = timedelta(hours=24)
SETTING_FOLLOW_CHECKED = "follow_checked_at"
SETTING_FOLLOW_AUTO = "follow_auto_min"  # per profile: follow artists with this many hearts, 0 = off
SETTING_FOLLOW_AUTO_RATING = "follow_auto_rating"  # per profile: count songs from these stars instead, 0 = hearts
SETTING_FOLLOW_TOLD = "follow_notified_at"  # per profile: releases up to then were announced
FOLLOW_AUTO_CHOICES = (0, 2, 3, 5)
FOLLOW_RATING_CHOICES = (0, 60, 80, 100)
FOLLOW_DUE = 20 * 3600  # a check after connecting only when the last one is this old
SETTING_CARD_PREFS = "card_prefs"  # per profile: how the card behaves for the person, on every device
CARD_PREFS: dict[str, tuple[Any, ...]] = {
    "confirm_library_remove": (True, False),
    "library_swipe_right": ("end", "next"),
    "room_headings": (True, False),
    "radio_source": (SOURCE_LIBRARY, SOURCE_CATALOG),
    "library_tap": ("actions", "play", "from", "next", "end"),  # what a tap on a song in the library does
    "confirm_replace": (True, False),  # ask before something plays at once over running music
    "start_tab": ("queue", "library", "mix", "last"),  # the tab the large player opens with
    "script": ("original", "latin", "both"),  # Cyrillic names as the service writes them, in German spelling, or both
}
SETTING_NOTIFY = "notify"  # per profile: which news it gets, and where
NOTIFY_HA = "ha"  # a notification in Home Assistant, as everybody there sees them
NOTIFY_DEFAULTS: dict[str, Any] = {"releases": True, "changes": True, "target": NOTIFY_HA}
DISCOVER_TTL = 6 * 3600  # seconds suggestions are kept per profile
SETTING_DISCOVER_HIDDEN = "discover_hidden"  # per profile: kinds of rows it does not want to see
# The kinds of rows in Discover, in the order they show; a row's id starts with its kind
DISCOVER_FAMILIES = ("new_releases", "provider", "similar", "fresh_tracks", "recent")
DISCOVER_CALL_TIMEOUT = 25  # lookups at the provider take a few seconds each


def _card_pref_valid(key: str, value: Any) -> bool:
    """A preference of the card the integration knows, with one of its values (a bool is no number here)."""
    choices = CARD_PREFS.get(key)
    return choices is not None and any(type(value) is type(choice) and value == choice for choice in choices)


def _upload(provider: str | None, item_id: str) -> bool:
    """Whether an id at a service names an own file uploaded there, not a song of its catalog.

    Apple Music gives uploads (iCloud Music Library) ids of the form "i.…" that only that account knows.
    """
    return provider == "apple_music" and item_id.startswith("i.")


class MixtapeManager:
    """One Mixtape: a database and a connection to Music Assistant."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.db = Database(hass.config.path(DATABASE_DIR, DATABASE_FILE))
        self.library = Library(self.db)
        self.tracker = PlayTracker(self.library, profile_for=self.player_profile)
        self.engine = RotationEngine(
            self.library, lambda: self.backend, hass.async_add_executor_job, on_change=self._rotation_changed
        )
        self.queues: dict[str, QueueInfo] = {}
        self.songs: dict[str, dict[str, Any] | None] = {}  # current song per queue, without ratings
        self.song_states: dict[tuple[int, int], dict[str, Any]] = {}  # (profile, song) -> rating, heart, library
        self.song_tags: dict[tuple[int, int], list[int]] = {}  # (profile, song) -> tags of the current songs
        self.main_profile = 1
        self.profiles: list[dict[str, Any]] = []
        self._user_profiles: dict[str, int] = {}  # Home Assistant user -> profile
        self.player_owners: dict[str, int] = {}  # queue -> profile that started what plays
        self.player_defaults: dict[str, int] = {}  # queue -> profile it plays for otherwise
        self.profile_settings: dict[int, dict[str, Any]] = {}
        self.open_items_count = 0  # questions waiting for a person
        self.song_corrections: dict[int, dict[str, Any]] = {}  # corrections of the songs that play
        self.profile_presets: dict[int, list[dict[str, Any]]] = {}
        self.profile_tags: dict[int, list[dict[str, Any]]] = {}
        self.revisions: dict[str, int] = {}  # counts the changes to the items of a queue
        self.sleep_until: dict[str, float] = {}  # when the sleep timer of a queue runs out
        self.lyrics_offsets: dict[str, float] = {}  # seconds the lyrics of a queue move later
        self.saved_groups: list[dict[str, Any]] = []  # [{"id", "name", "members": [entity_id]}]
        self.frontend_version: str | None = None  # the card the browsers get, as in its ?v=
        self.backend_capabilities: dict[str, Any] = {}  # what a Music Assistant with Mixtape's additions offers
        self._lyrics: dict[tuple[str, bool], dict[str, Any]] = {}  # the last lyrics that were asked for
        self._processing: set[str] = set()
        self.client: MAClient | None = None
        self.backend: MusicAssistantBackend | None = None
        self.server_info: dict[str, Any] = {}  # what Music Assistant tells about itself when Mixtape signs in
        self.apps = AppAccess(hass)
        self.stats = LibraryStats()
        self.last_sync: int | None = None
        self.connected = False
        self.syncing = False
        self.last_error: str | None = None
        self._sync_lock = asyncio.Lock()
        self._push_lock = asyncio.Lock()
        self._push_task: asyncio.Task[None] | None = None
        # queue id -> the task that brings the rest of a list in, that rest, and the queue items it stands behind
        self._runs: dict[str, tuple[asyncio.Task[None], list[str], set[str]]] = {}
        self._push_again = False
        self._musicbrainz: MusicBrainz | None = None
        self._sync_handle: asyncio.TimerHandle | None = None
        self._unsub_interval: Any = None
        self._unsub_playlists: Any = None
        self._unsub_daily: Any = None
        self._unsub_nightly: Any = None
        self.token_expires: int | None = None  # when the Music Assistant token runs out
        self._follow_lock = asyncio.Lock()
        self._discover: dict[int, dict[str, Any]] = {}  # profile -> suggestions and when they were built
        self._discover_locks: dict[int, asyncio.Lock] = {}
        self._playlist_lock = asyncio.Lock()
        self._import_lock = asyncio.Lock()
        self._stopping = False
        self.groups = GroupKeeper(self)
        self.party = Party(self)
        self.lights = LightShows(self)

    @property
    def signal(self) -> str:
        return SIGNAL_UPDATE

    # ---------------------------------------------------------------- lifecycle

    async def async_start(self) -> None:
        try:
            await self.hass.async_add_executor_job(self.db.open)
        except DatabaseTooNew as err:
            raise ConfigEntryNotReady(str(err)) from err
        self.stats, self.last_sync = await self.hass.async_add_executor_job(self._read_stats)
        await self._async_setup_profiles()
        self.frontend_version = await self._async_frontend_version()
        await self._async_refresh_settings()
        await self.groups.async_load()
        await self.party.async_load()
        await self.lights.async_load()
        await self.engine.load()
        self.entry.async_create_background_task(self.hass, self._async_run(), "cloudless_mixtape_connection")
        minutes = self.entry.options.get(CONF_SYNC_INTERVAL, DEFAULT_SYNC_INTERVAL)
        self._unsub_interval = async_track_time_interval(
            self.hass, self._async_interval, timedelta(minutes=max(5, int(minutes)))
        )
        if self.entry.options.get(CONF_PRESET_PLAYLISTS):
            self._unsub_playlists = async_track_time_interval(
                self.hass, self._async_playlist_interval, timedelta(minutes=PLAYLIST_INTERVAL)
            )
        self._unsub_daily = async_track_time_interval(self.hass, self._async_daily, DAILY)
        self._unsub_nightly = async_track_time_change(
            self.hass, self._async_nightly, hour=AUTO_EXPORT_HOUR, minute=17, second=0
        )

    async def async_stop(self) -> None:
        self._stopping = True
        if self._push_task is not None:
            self._push_task.cancel()
        await self.lights.async_unload()
        self.groups.stop()
        self.party.stop()
        if self._unsub_nightly is not None:
            self._unsub_nightly()
            self._unsub_nightly = None
        if self._unsub_daily is not None:
            self._unsub_daily()
        if self._unsub_interval is not None:
            self._unsub_interval()
        if self._unsub_playlists is not None:
            self._unsub_playlists()
        if self._sync_handle is not None:
            self._sync_handle.cancel()
        if self.client is not None:
            await self.client.disconnect()
        async with self._sync_lock:
            await self.hass.async_add_executor_job(self.tracker.flush)
            await self.hass.async_add_executor_job(self.db.close)

    async def async_checkpoint(self) -> None:
        """Write the whole database into its file, before a backup copies it."""
        await self.hass.async_add_executor_job(self.db.checkpoint)

    # --------------------------------------------------------------- connection

    async def _async_run(self) -> None:
        """Stay connected: connect, compare the library, listen, and start over when it breaks."""
        delay = RECONNECT_MIN
        session = async_get_clientsession(self.hass)
        while not self._stopping:
            client = MAClient(session, self.entry.data[CONF_URL], self.entry.data[CONF_TOKEN])
            try:
                self.server_info = await client.connect()
            except MAAuthError as err:
                self._set_state(connected=False, error=str(err))
                self.entry.async_start_reauth(self.hass)
                return
            except MAConnectionError as err:
                self._set_state(connected=False, error=str(err))
                _LOGGER.debug("Music Assistant is not reachable: %s", err)
                await asyncio.sleep(delay)
                delay = min(delay * 2, RECONNECT_MAX)
                continue

            delay = RECONNECT_MIN
            self.client = client
            self.backend = MusicAssistantBackend(client)
            unsubscribe = client.subscribe(self._handle_event)
            self._set_state(connected=True, error=None)
            sync = self.entry.async_create_background_task(self.hass, self._async_connected(), "cloudless_mixtape_sync")
            try:
                await client.listen()
            finally:
                unsubscribe()
                sync.cancel()
                with contextlib.suppress(asyncio.CancelledError, Exception):
                    await sync
                self.client = self.backend = None
                self._set_state(connected=False, error=None if self._stopping else "Connection lost")
            if not self._stopping:
                await asyncio.sleep(RECONNECT_MIN)

    @callback
    def _set_state(self, *, connected: bool, error: str | None) -> None:
        self.connected = connected
        self.last_error = error
        async_dispatcher_send(self.hass, self.signal)

    # --------------------------------------------------------------------- sync

    async def _async_interval(self, _now: Any) -> None:
        await self.async_sync()
        await self._async_prune_changes()

    async def _async_prune_changes(self) -> None:
        """The change log keeps a year by default."""
        days = await self.hass.async_add_executor_job(
            self.library.get_setting, SETTING_CHANGE_DAYS, DEFAULT_CHANGE_DAYS
        )
        if isinstance(days, int) and days > 0:
            await self.hass.async_add_executor_job(self.library.prune_changes, int(time.time()) - days * 86400)

    async def async_changes(
        self, profile: int | None, limit: int, before_id: int | None, filters: dict[str, Any] | None = None
    ) -> list[dict[str, Any]]:
        """The newest entries of the change log, of one profile or of all, with the names of people and profiles."""
        filters = {key: value for key, value in (filters or {}).items() if value is not None}
        entries = await self.hass.async_add_executor_job(
            lambda: self.library.changes(profile=profile, limit=limit, before_id=before_id, **filters)
        )
        return await self._async_named(entries)

    async def async_change_parts(self, change_id: int, profile: int | None) -> list[dict[str, Any]]:
        parts = await self.hass.async_add_executor_job(self.library.change_parts, change_id)
        if profile is not None:
            parts = [part for part in parts if part["profile_id"] == profile]
        return await self._async_named(parts)

    async def _async_named(self, entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
        names = {user.id: self._name_for_user(user) for user in await self.hass.auth.async_get_users()}
        return [
            {
                **entry,
                "user_name": names.get(entry["user_id"] or "", ""),
                "profile_name": self.profile_name(entry["profile_id"]) if entry["profile_id"] else "",
            }
            for entry in entries
        ]

    async def async_undo(
        self,
        actor: Actor,
        *,
        ids: list[int] | None = None,
        filters: dict[str, Any] | None = None,
        profile: int | None = None,
        force: bool = False,
        preview: bool = False,
        force_ids: list[int] | None = None,
    ) -> dict[str, Any]:
        """Take changes back: some by id, or everything a filter finds, of one profile or of all.

        What went to the backend is set back there too. The answer names conflicts, what cannot be
        taken back, and what failed at the backend.
        """
        filters = {key: value for key, value in (filters or {}).items() if value is not None}
        # Changes named by id are checked, not filtered: somebody else's is refused, not left out
        entries = await self.hass.async_add_executor_job(
            lambda: self.library.select_changes(ids=ids, profile=None if ids else profile, **filters)
        )
        if profile is not None and any(entry["profile_id"] != profile for entry in entries):
            raise MixtapeError("unauthorized", "Only admins take back changes of other profiles")
        result = await self.hass.async_add_executor_job(
            self.library.undo, entries, actor, force, preview, force_ids or []
        )
        failed: list[dict[str, Any]] = []
        if not preview:
            await self._async_push(result["pushes"])
            for step in result["outside"]:
                try:
                    if step["action"] == "library_add":
                        await self._async_backend_add(step["uri"])
                    elif step["action"] == "library_remove":
                        await self._async_backend_remove(step["uri"])
                    elif step["action"] == "playlist_remove":
                        await self.async_remove_from_playlist(step["playlist_id"], step["uris"])
                except MixtapeError as err:
                    failed.append({**step, "error": str(err)})
            await self._async_refresh_settings()
            await self._async_refresh_songs()
            await self._async_refresh_stats()
        return {
            "entries": result["entries"],
            "steps": result["steps"],
            "conflicts": result["conflicts"],
            "impossible": result["impossible"],
            "outside": len(result["outside"]),
            "failed": failed,
            "group": result["group"],
        }

    async def async_note_foreign(self, user_id: str, profile: int) -> None:
        """Somebody changed a profile that is not their own: one notification per person and profile, kept current."""
        if self.cached_profile_for_user(user_id) == profile:
            return
        start = int(datetime.now().replace(hour=0, minute=0, second=0, microsecond=0).timestamp())
        count = await self.hass.async_add_executor_job(self.library.changes_by, user_id, profile, start)
        if not count:
            return
        user = await self.hass.auth.async_get_user(user_id)
        who = self._name_for_user(user) if user else user_id
        german = (self.hass.config.language or "en").startswith("de")
        title = "Mixtape: Änderungen in einem fremden Profil" if german else "Mixtape: changes in another profile"
        message = (
            f"{who} hat heute {count} Änderung{'en' if count != 1 else ''} im Profil {self.profile_name(profile)} "
            "vorgenommen. Sie stehen im Verlauf der Mixtape-Card und lassen sich dort zurücknehmen."
            if german
            else f"{who} made {count} change{'s' if count != 1 else ''} in the profile {self.profile_name(profile)} "
            "today. They are in the history of the Mixtape card and can be taken back there."
        )
        # The profile that was changed decides whether and where it hears of it
        await self._async_tell(profile, "changes", title, message, f"cloudless_mixtape_{user_id}_{profile}")

    # -------------------------------------------------------------- notifications

    def _notify_prefs(self, profile: int) -> dict[str, Any]:
        """Which news a profile gets and where; what it never set stays as it always was."""
        raw = self.library.get_profile_setting(profile, SETTING_NOTIFY, None)
        prefs = dict(NOTIFY_DEFAULTS)
        if isinstance(raw, dict):
            for key in ("releases", "changes"):
                if isinstance(raw.get(key), bool):
                    prefs[key] = raw[key]
            if isinstance(raw.get("target"), str) and raw["target"]:
                prefs["target"] = raw["target"]
        return prefs

    def _notify_targets(self) -> list[dict[str, str]]:
        """The phones Home Assistant can send a message to, by the names their apps gave them."""
        names: dict[str, str] = {}
        for entry in self.hass.config_entries.async_entries("mobile_app"):
            device = entry.data.get("device_name") or entry.title
            if device:
                names[f"mobile_app_{slugify(str(device))}"] = str(device)
        services = [
            service
            for service in self.hass.services.async_services_for_domain("notify")
            if service.startswith("mobile_app_")
        ]
        return sorted(
            (
                {
                    "service": service,
                    "name": names.get(service) or service.removeprefix("mobile_app_").replace("_", " "),
                }
                for service in services
            ),
            key=lambda target: target["name"].casefold(),
        )

    async def async_notify_settings(self, changes: dict[str, Any], actor: Actor | None = None) -> dict[str, Any]:
        """How a profile is told about news, with the phones there are to choose from. Only the parts given change."""
        actor = actor or Actor(self.main_profile)
        pid = actor.profile_id or self.main_profile
        target = changes.get("target")
        if target is not None and target != NOTIFY_HA and not self.hass.services.has_service("notify", target):
            raise MixtapeError("unknown_target")

        def write() -> dict[str, Any]:
            prefs = self._notify_prefs(pid)
            if changes:
                prefs.update(changes)
                self.library.set_profile_setting(pid, SETTING_NOTIFY, prefs)
            return prefs

        prefs = await self.hass.async_add_executor_job(write)
        return {**prefs, "targets": self._notify_targets()}

    async def _async_tell(self, profile: int, kind: str, title: str, message: str, tag: str) -> None:
        """Tell a profile something the way it chose: on its phone, in Home Assistant, or not at all.

        A phone that is gone or does not answer falls back to Home Assistant, so nothing is lost.
        """
        prefs = await self.hass.async_add_executor_job(self._notify_prefs, profile)
        if not prefs.get(kind, True):
            return
        target = prefs["target"]
        if target != NOTIFY_HA and self.hass.services.has_service("notify", target):
            try:
                # The tag lets a newer message replace the older one on the phone
                await self.hass.services.async_call(
                    "notify", target, {"title": title, "message": message, "data": {"tag": tag}}, blocking=True
                )
                return
            except HomeAssistantError as err:
                _LOGGER.warning("Could not send to %s, so it shows in Home Assistant: %s", target, err)
        persistent_notification.async_create(self.hass, message, title, notification_id=tag)

    async def async_change_days(self, days: int | None = None) -> int:
        """How many days the change log keeps; with a number, set it."""
        if days is not None:
            await self.hass.async_add_executor_job(self.library.set_setting, SETTING_CHANGE_DAYS, int(days))
            await self._async_prune_changes()
        value = await self.hass.async_add_executor_job(
            self.library.get_setting, SETTING_CHANGE_DAYS, DEFAULT_CHANGE_DAYS
        )
        return int(value) if isinstance(value, int) else DEFAULT_CHANGE_DAYS

    async def async_sync(self) -> bool:
        """Compare the whole library with Music Assistant. Returns whether it ran through."""
        backend = self.backend
        if backend is None or self._stopping:
            return False
        async with self._sync_lock:
            self.syncing = True
            async_dispatcher_send(self.hass, self.signal)
            try:
                run = await self.hass.async_add_executor_job(self.library.begin_sync)
                created = linked = 0
                async for page in backend.library_tracks():
                    results = await self.hass.async_add_executor_job(self.library.upsert_tracks, page, run)
                    created += sum(result.created for result in results)
                    linked += sum(result.linked for result in results)
                    await self._async_push([push for result in results for push in result.pushes])
                gone = await self.hass.async_add_executor_job(self.library.finish_sync, run)
                # Titles for songs that have none, then one song for one recording
                await self.hass.async_add_executor_job(self.library.assign_titles)
                merged = await self.hass.async_add_executor_job(self.library.merge_same_recordings)
                # Own files of songs a service has too become one more source of them
                merged += await self.hass.async_add_executor_job(self.library.link_files)
                # What the services of Mixtape-led libraries changed, and what the backend must still be told
                await self.hass.async_add_executor_job(self.library.process_account_changes)
                self._kick_pushes()
                await self._async_catalog_round()
                if not self._import_lock.locked():
                    async with self._import_lock:
                        await self._async_import_round(IMPORT_SEARCHES)
                await self._async_playlist_round()
                await self._async_refresh_open_items()
                await self._async_sync_albums(backend)
                _LOGGER.debug(
                    "Library compared: %s new, %s linked again, %s gone, %s merged", created, linked, gone, merged
                )
                self.last_error = None
                return True
            except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
                # Nothing leaves the library after half a comparison
                self.last_error = str(err)
                _LOGGER.warning("Could not compare the library with Music Assistant: %s", err)
                return False
            except Exception as err:
                self.last_error = str(err) or type(err).__name__
                _LOGGER.exception("Unexpected error while comparing the library")
                return False
            finally:
                self.syncing = False
                await self._async_refresh_stats()

    async def _async_sync_albums(self, backend: MusicAssistantBackend) -> None:
        """Albums with barcode and label, and which songs are on them. Nice to have: a failure stops nothing."""
        try:
            async for albums in backend.library_albums():
                await self.hass.async_add_executor_job(self.library.upsert_albums, albums)
            await self.hass.async_add_executor_job(self.library.link_album_songs)
        except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
            _LOGGER.debug("Could not compare the albums: %s", err)

    async def _async_after_backend_change(self) -> None:
        """A single change at the backend: Mixtape-led libraries look at it at once."""
        if not any(entry.get("library_mode") == MODE_MIXTAPE for entry in self.profile_settings.values()):
            return
        await self.hass.async_add_executor_job(self.library.process_account_changes)
        self._kick_pushes()
        await self._async_refresh_open_items()

    async def _async_catalog_round(self) -> int:
        """Look in catalogs for songs a mirrored service lacks and songs that cannot play. Returns how many were found.

        A few dozen searches per comparison, so a big library reaches a second service over days, not in one go.
        """
        backend = self.backend
        if backend is None or not any(
            entry.get("library_mode") == MODE_MIXTAPE for entry in self.profile_settings.values()
        ):
            return 0
        work = await self.hass.async_add_executor_job(self.library.catalog_work)
        found = again = 0
        for task in work:
            query = " ".join(filter(None, [next(iter(task["artists"]), ""), task["title"]]))
            try:
                tracks = await backend.catalog_search(query, task["provider"], CATALOG_RESULTS)
            except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
                _LOGGER.debug("Catalog search for %s stopped: %s", query, err)
                break
            track, sure = best_match(task, tracks, task["provider"])
            result = await self.hass.async_add_executor_job(self.library.catalog_found, task, track, sure)
            if result == "found":
                found += 1
                again += task["reason"] == REASON_UNAVAILABLE
        if work:
            self._kick_pushes()
        if again:
            german = (self.hass.config.language or "en").startswith("de")
            persistent_notification.async_create(
                self.hass,
                (
                    f"{again} Songs deiner Mediathek, die nicht verfügbar waren, lassen sich wieder abspielen."
                    if german
                    else f"{again} songs of your library that were not available can play again."
                ),
                "Mixtape",
                notification_id="cloudless_mixtape_available_again",
            )
        return found

    async def _async_flush_pushes(self) -> int:
        """Tell Music Assistant what Mixtape-led libraries changed for their accounts. Returns how many went through.

        A song is added through the account's own address, so it lands in that account's library. Removing takes
        it out of Music Assistant's library as a whole, which cannot be done per account.
        """
        backend = self.backend
        if backend is None:
            return 0
        done = 0
        async with self._push_lock:
            for push in await self.hass.async_add_executor_job(self.library.pending_pushes):
                if self._stopping:
                    break
                account, song_id = push["account"], push["song_id"]
                try:
                    if push["action"] == PUSH_ADD:
                        catalog = [value for value in push["provider_ids"] if not _upload(push["provider"], value)]
                        if push["provider_ids"] and not catalog:
                            # An own file uploaded to the service lives only in that account's library: it is there
                            await self.hass.async_add_executor_job(self.library.push_done, account, song_id)
                            done += 1
                            continue
                        if not catalog and push.get("own_file"):
                            # Only an own file has the song: it is in the library through the file, nothing to tell
                            await self.hass.async_add_executor_job(self.library.push_done, account, song_id)
                            done += 1
                            continue
                        if not catalog:
                            # Not in this service's catalog as far as Mixtape knows
                            await self.hass.async_add_executor_job(
                                self.library.push_failed, account, song_id, "not_in_catalog", True
                            )
                            continue
                        await backend.add_to_library(f"{account}://track/{catalog[0]}")
                    else:
                        for item_id in push["library_items"]:
                            await backend.remove_from_library("track", item_id)
                except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
                    _LOGGER.debug("Music Assistant did not take %s of song %s: %s", push["action"], song_id, err)
                    await self.hass.async_add_executor_job(self.library.push_failed, account, song_id, str(err))
                    continue
                await self.hass.async_add_executor_job(self.library.push_done, account, song_id)
                done += 1
        return done

    async def _async_push(self, pushes: list[FavoritePush]) -> None:
        """Tell Music Assistant about favorites that changed on our side."""
        backend = self.backend
        for push in pushes:
            try:
                if backend is None:
                    raise BackendError("Not connected")
                await backend.set_favorite(push.item_id, push.favorite)
            except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
                _LOGGER.debug("Favorite of %s not taken by Music Assistant: %s", push.item_id, err)
                await self.hass.async_add_executor_job(self.library.favorite_push_failed, push)

    async def _async_refresh_stats(self) -> None:
        if self._stopping:
            return
        self.stats, self.last_sync = await self.hass.async_add_executor_job(self._read_stats)
        async_dispatcher_send(self.hass, self.signal)

    def _read_stats(self) -> tuple[LibraryStats, int | None]:
        return self.library.stats(), self.library.last_sync

    # ----------------------------------------------------------------- profiles

    async def _async_setup_profiles(self) -> None:
        """The main profile belongs to the owner of Home Assistant; every profile has its presets."""
        self.main_profile = await self.hass.async_add_executor_job(getattr, self.library, "main_profile")
        profiles = await self.hass.async_add_executor_job(self.library.profiles)
        main = next((profile for profile in profiles if profile["main"]), None)
        owner = await self.hass.auth.async_get_owner()
        if main is not None and owner is not None:
            system = Actor(main["id"], None, ORIGIN_SYSTEM)
            if (
                not main["users"]
                and await self.hass.async_add_executor_job(self.library.profile_of_user, owner.id) is None
            ):
                await self.hass.async_add_executor_job(self.library.assign_user, owner.id, main["id"], system)
            if not main["name"]:
                await self.hass.async_add_executor_job(
                    self.library.name_profile, main["id"], self._name_for_user(owner), system
                )
        for profile in await self.hass.async_add_executor_job(self.library.profiles):
            await self.hass.async_add_executor_job(self._seed_presets, profile["id"])

    def _name_for_user(self, user: Any) -> str:
        """How a Home Assistant user is called: the name of their person, otherwise their own."""
        for state in self.hass.states.async_all("person"):
            if state.attributes.get("user_id") == user.id:
                return state.name
        return str(user.name or "")

    async def async_profile_for_user(self, user: Any) -> int:
        """The profile a Home Assistant user acts as. A person seen for the first time gets their own.

        Without a person (automations, the system) it is the main profile. While the main profile has
        nobody (Home Assistant names no owner), the first admin who comes takes it.
        """
        if user is None or getattr(user, "system_generated", False):
            return self.main_profile
        known = self._user_profiles.get(user.id)
        if known is not None:
            return known
        main = next((entry for entry in self.profiles if entry["main"]), None)
        if main is not None and not main["users"] and user.is_admin:
            system = Actor(self.main_profile, user.id, ORIGIN_SYSTEM)
            await self.hass.async_add_executor_job(self.library.assign_user, user.id, self.main_profile, system)
            if not main["name"]:
                await self.hass.async_add_executor_job(
                    self.library.name_profile, self.main_profile, self._name_for_user(user), system
                )
            await self._async_refresh_settings()
            return self.main_profile
        profile, created = await self.hass.async_add_executor_job(
            self.library.ensure_user_profile, user.id, self._name_for_user(user)
        )
        if created:
            await self.hass.async_add_executor_job(self._seed_presets, profile)
        await self._async_refresh_settings()
        return profile

    def cached_profile_for_user(self, user_id: str | None) -> int | None:
        return self._user_profiles.get(user_id) if user_id else None

    def profile_name(self, profile: int) -> str:
        return next((entry["name"] for entry in self.profiles if entry["id"] == profile), "")

    def find_profile(self, wanted: int | str) -> int | None:
        """A profile by id or by name."""
        text = str(wanted).strip().casefold()
        for entry in self.profiles:
            if str(entry["id"]) == text or entry["name"].casefold() == text:
                return entry["id"]
        return None

    def player_profile(self, queue_id: str) -> int:
        """Whom a player plays for: who started what plays there, else its own default, else the main profile."""
        return self.player_owners.get(queue_id) or self.player_defaults.get(queue_id) or self.main_profile

    async def _async_claim(self, queue_id: str, profile: int | None) -> None:
        """A profile started something on a player: from now on that player plays for it."""
        if profile is None or self.player_owners.get(queue_id) == profile:
            return
        owners = {**self.player_owners, queue_id: profile}
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_PLAYER_PROFILES, owners)
        self.player_owners = owners
        await self._async_refresh_songs()

    async def async_set_player_default(self, queue_id: str, profile: int | None) -> None:
        """The profile a player plays for when nobody started what plays, e.g. a child's room."""
        if queue_id not in self.queues:
            raise MixtapeError("unknown_player")
        if profile is not None and not any(entry["id"] == profile for entry in self.profiles):
            raise MixtapeError("unknown_profile")
        defaults = {key: value for key, value in self.player_defaults.items() if key != queue_id}
        if profile is not None:
            defaults[queue_id] = profile
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_PLAYER_DEFAULTS, defaults)
        self.player_defaults = defaults
        await self._async_refresh_songs()

    async def async_profiles(self) -> list[dict[str, Any]]:
        """Every profile with the names of the people who act as it, and the players it is the default of."""
        names = {user.id: self._name_for_user(user) for user in await self.hass.auth.async_get_users()}
        return [
            {
                **entry,
                "users": [{"user_id": user_id, "name": names.get(user_id, "")} for user_id in entry["users"]],
                "default_players": sorted(q for q, profile in self.player_defaults.items() if profile == entry["id"]),
            }
            for entry in self.profiles
        ]

    async def async_assign_user(self, user_id: str, profile: int | None, actor: Actor) -> None:
        """Let a Home Assistant user act as another profile, e.g. the user of a shared screen as its owner.

        Without a profile the user gets a new one of their own.
        """
        user = await self.hass.auth.async_get_user(user_id)
        if user is None or user.system_generated:
            raise MixtapeError("unknown_user")
        if profile is None:
            profile = await self.hass.async_add_executor_job(
                self.library.create_profile, self._name_for_user(user), actor
            )
            await self.hass.async_add_executor_job(self._seed_presets, profile)
        try:
            await self.hass.async_add_executor_job(self.library.assign_user, user_id, profile, actor)
        except KeyError as err:
            raise MixtapeError("unknown_profile") from err
        await self._async_refresh_settings()
        await self._async_refresh_songs()

    async def async_users(self) -> list[dict[str, Any]]:
        """Everybody who can sign in, with the profile they act as; None for who never used Mixtape."""
        return [
            {
                "user_id": user.id,
                "name": self._name_for_user(user),
                "admin": user.is_admin,
                "profile": self._user_profiles.get(user.id),
            }
            for user in await self.hass.auth.async_get_users()
            if not user.system_generated and user.is_active
        ]

    async def async_rename_profile(self, profile: int, name: str, actor: Actor) -> None:
        try:
            await self.hass.async_add_executor_job(self.library.name_profile, profile, name, actor)
        except KeyError as err:
            raise MixtapeError("unknown_profile") from err
        await self._async_refresh_settings()

    async def async_delete_profile(self, profile: int, actor: Actor) -> None:
        """Forget a profile with what it knows. Its people get a new profile of their own when they come back."""
        for queue_id in self.engine.active_queues:
            session = self.engine.session(queue_id)
            if session is not None and session.profile_id == profile:
                await self.engine.stop(queue_id)
        try:
            await self.hass.async_add_executor_job(self.library.delete_profile, profile, actor)
        except KeyError as err:
            raise MixtapeError("unknown_profile") from err
        except ValueError as err:
            raise MixtapeError("main_profile", str(err)) from err
        for key, current in (
            (SETTING_PLAYER_PROFILES, self.player_owners),
            (SETTING_PLAYER_DEFAULTS, self.player_defaults),
        ):
            kept = {queue: owner for queue, owner in current.items() if owner != profile}
            if kept != current:
                await self.hass.async_add_executor_job(self.library.set_setting, key, kept)
        await self._async_refresh_settings()
        await self._async_refresh_songs()

    async def async_copy_library(self, source: int, favorites_only: bool, actor: Actor) -> int:
        """Take another profile's songs into a library of its own, without ratings."""
        target = actor.profile_id or self.main_profile
        if target == self.main_profile:
            raise MixtapeError("unsupported", "The main library is the backend's")
        if self.find_profile(source) is None:
            raise MixtapeError("unknown_profile")
        copied = await self.hass.async_add_executor_job(
            self.library.copy_library, source, target, favorites_only, actor
        )
        await self._async_refresh_songs()
        return copied

    # ------------------------------------------------------------------- events

    @callback
    def _handle_event(self, event: str, object_id: str | None, data: Any) -> None:
        if event in (EVENT_ADDED, EVENT_UPDATED):
            if (track := parse_track(data)) is not None:
                self._background(self._async_track_changed(track))
        elif event == EVENT_DELETED:
            if (track := parse_track(data)) is not None:
                self._background(self._async_track_removed(track.item_id))
        elif event == EVENT_SYNC_COMPLETED:
            # Music Assistant holds back single events during its own sync
            if self._sync_handle is not None:
                self._sync_handle.cancel()
            self._sync_handle = self.hass.loop.call_later(SYNC_DEBOUNCE, self._start_sync)
        elif event == EVENT_PLAYER_UPDATED and isinstance(data, dict):
            # A player in a group plays from its leader's queue, so its own queue never reports
            # that it came back. The player event does.
            self._player_available(str(data.get("player_id") or object_id or ""), data.get("available"))
        elif event in (EVENT_QUEUE_ADDED, EVENT_QUEUE_UPDATED):
            if (queue := parse_queue(data)) is not None:
                self._background(self._async_queue_changed(queue))
        elif event == EVENT_QUEUE_ITEMS_UPDATED:
            if object_id:
                self.revisions[str(object_id)] = self.revisions.get(str(object_id), 0) + 1
                async_dispatcher_send(self.hass, self.signal)
                self._process_rotation(str(object_id))
                self._background(self.party.async_queue_changed(str(object_id)))
        elif event == EVENT_PLAYED and isinstance(data, dict) and data.get("media_type") == "track":
            player, uri = str(data.get("player_id") or ""), str(data.get("uri") or object_id or "")
            seconds, fully_played = int(data.get("seconds_played") or 0), bool(data.get("fully_played"))
            if isinstance(played_at := data.get("played_at"), (int, float)) and played_at > 0:
                # A listen the phone had while Music Assistant did not hear from it, with its real start
                self._background(self._async_played_earlier(player, uri, int(played_at), seconds, fully_played))
            else:
                self._background(self._async_played(player, uri, seconds, fully_played, bool(data.get("is_playing"))))

    @callback
    def _start_sync(self) -> None:
        self._sync_handle = None
        self._background(self.async_sync())

    @callback
    def _background(self, coro: Coroutine[Any, Any, Any]) -> None:
        """Run something beside the connection. It ends with the config entry."""
        self.entry.async_create_background_task(self.hass, coro, "cloudless_mixtape_work")

    async def _async_played(self, player: str, uri: str, seconds: int, fully_played: bool, is_playing: bool) -> None:
        async with self._sync_lock:
            if self._stopping:
                return
            await self.hass.async_add_executor_job(self.tracker.report, player, uri, seconds, fully_played, is_playing)

    async def _async_played_earlier(
        self, player: str, uri: str, started: int, seconds: int, fully_played: bool
    ) -> None:
        async with self._sync_lock:
            if self._stopping:
                return
            noted = await self.hass.async_add_executor_job(
                self.tracker.record, player, uri, started, seconds, fully_played
            )
        if noted:
            await self._async_refresh_stats()

    async def _async_track_changed(self, track: Any) -> None:
        async with self._sync_lock:
            if self._stopping:
                return
            result = await self.hass.async_add_executor_job(self.library.upsert_track, track)
            await self._async_push(result.pushes)
            await self._async_after_backend_change()
            await self._async_refresh_stats()
        await self._async_refresh_songs()

    async def _async_track_removed(self, item_id: str) -> None:
        async with self._sync_lock:
            if self._stopping:
                return
            await self.hass.async_add_executor_job(self.library.remove_item, item_id)
            await self._async_after_backend_change()
            await self._async_refresh_stats()

    async def _async_learn_capabilities(self) -> None:
        """Ask the server what it adds to Music Assistant. The official one does not know the question."""
        client = self.client
        found = await client.capabilities() if client is not None else {}
        if found != self.backend_capabilities:
            self.backend_capabilities = found
            async_dispatcher_send(self.hass, self.signal)

    def backend_view(self) -> dict[str, Any]:
        """What cards and apps need to know about the music server: what it is and what it can do.

        `capabilities` names what goes beyond Music Assistant: `song_files` (songs of the queue as files),
        `own_files` (own media one by one, for downloads), `local_playback` (a phone plays alone from its
        store), `offline_plays` (plays from a time without network) and `play_item` (a stream at once).
        """
        found = self.backend_capabilities
        names = [
            name
            for name, present in (
                ("song_files", "queue_files" in found),
                ("own_files", "own_tracks" in found),
                ("local_playback", "local_playback" in found),
                ("offline_plays", bool(found.get("offline_plays"))),
                ("play_item", bool(found.get("play_item"))),
            )
            if present
        ]
        return {
            "kind": "music_assistant",
            "version": str(self.server_info.get("server_version") or "") if self.server_info else "",
            "mixtape": bool(found),
            "capabilities": names,
            # The media players cards can control: those of this integration
            "player_integration": "music_assistant",
        }

    # ------------------------------------------------------------------ players

    async def _async_connected(self) -> None:
        """Right after connecting: learn the players, look after running Rotations, compare the library."""
        backend = self.backend
        if backend is None:
            return
        await self._async_learn_capabilities()
        try:
            for queue in await backend.queues():
                await self._async_queue_changed(queue, process=False)
        except BackendError as err:
            _LOGGER.debug("Could not read the queues: %s", err)
        except Exception:
            _LOGGER.exception("Unexpected error while reading the queues")
        for queue_id in self.engine.active_queues:
            self._process_rotation(queue_id)
        for queue_id, queue in list(self.queues.items()):
            if not queue.available:
                continue
            try:
                self._set_sleep(queue_id, await backend.sleep_timer(queue_id))
            except BackendError as err:
                _LOGGER.debug("No sleep timer state for %s: %s", queue_id, err)
        await self.async_sync()
        await self._async_refresh_songs()
        if self.entry.options.get(CONF_PRESET_PLAYLISTS):
            await self.async_write_playlists()
        await self._async_check_token()
        await self.async_check_follows(due_only=True)

    # -------------------------------------------------------------- auto export

    def auto_export_settings(self) -> dict[str, Any]:
        stored = self.library.get_setting(SETTING_AUTO_EXPORT, {}) or {}
        return {**AUTO_EXPORT_DEFAULTS, **{k: v for k, v in stored.items() if k in AUTO_EXPORT_DEFAULTS}}

    async def async_auto_export_state(self) -> dict[str, Any]:
        settings = await self.hass.async_add_executor_job(self.auto_export_settings)
        last = await self.hass.async_add_executor_job(self.library.get_setting, SETTING_AUTO_EXPORT_LAST, None)
        folder = self._auto_folder(settings)
        files = await self.hass.async_add_executor_job(
            lambda: (
                sorted((p.name for p in folder.glob("mixtape_*.oml.json.gz")), reverse=True) if folder.is_dir() else []
            )
        )
        return {**settings, "default_folder": str(self.export_dir / "auto"), "last": last, "files": files}

    async def async_set_auto_export(self, changes: dict[str, Any]) -> dict[str, Any]:
        settings = {**await self.hass.async_add_executor_job(self.auto_export_settings), **changes}
        folder = str(settings.get("folder") or "").strip()
        if folder:
            path = Path(folder)
            if not path.is_absolute() or not (
                self.hass.config.is_allowed_path(folder) or path.is_relative_to(self.hass.config.config_dir)
            ):
                raise MixtapeError("folder_not_allowed", folder)
        settings["folder"] = folder
        settings["keep"] = max(1, min(365, int(settings["keep"])))
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_AUTO_EXPORT, settings)
        return await self.async_auto_export_state()

    def _auto_folder(self, settings: dict[str, Any]) -> Path:
        return Path(settings["folder"]) if settings.get("folder") else self.export_dir / "auto"

    async def _async_nightly(self, _now: Any) -> None:
        settings = await self.hass.async_add_executor_job(self.auto_export_settings)
        if settings["enabled"]:
            await self.async_auto_export()

    async def async_auto_export(self, force: bool = False) -> dict[str, Any] | None:
        """Write the regular export if something changed since the last one, and tidy the folder."""
        try:
            return await self.hass.async_add_executor_job(self._auto_export, force)
        except OSError as err:
            _LOGGER.warning("Could not write the regular export: %s", err)
            raise MixtapeError("export_failed", str(err)) from err

    def _auto_export(self, force: bool) -> dict[str, Any] | None:
        settings = self.auto_export_settings()
        with self.db.lock:
            row = self.db.conn.execute(
                """SELECT (SELECT COALESCE(MAX(id), 0) FROM changes) || ':' || (SELECT COALESCE(MAX(id), 0) FROM plays)
                   || ':' || (SELECT COUNT(*) FROM profile_songs WHERE in_library = 1)"""
            ).fetchone()
        mark = str(row[0])
        last = self.library.get_setting(SETTING_AUTO_EXPORT_LAST, None) or {}
        if not force and last.get("mark") == mark:
            return None
        folder = self._auto_folder(settings)
        folder.mkdir(parents=True, exist_ok=True)
        profiles = (
            self.library.profiles()
            if settings["everyone"]
            else [p for p in self.library.profiles() if p["id"] == self.main_profile]
        )
        with self.db.lock:
            document = oml.build(
                self.db.conn,
                profiles,
                {"plays": oml.PLAYS_ALL, "known": True, "settings": True},
                generator=f"Cloudless Mixtape {self.frontend_version}".strip(),
                backend=self.library.backend,
            )
        stamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
        name = f"mixtape_{stamp}_{'all' if settings['everyone'] else f'p{self.main_profile}'}{oml.EXTENSION}.gz"
        (folder / name).write_bytes(gzip.compress(json.dumps(document, ensure_ascii=False).encode("utf-8")))
        self._prune_auto(folder, settings)
        state = {"mark": mark, "at": int(time.time()), "name": name, "folder": str(folder)}
        self.library.set_setting(SETTING_AUTO_EXPORT_LAST, state)
        return state

    @staticmethod
    def _prune_auto(folder: Path, settings: dict[str, Any]) -> None:
        """Keep the newest files, and the first of each month for a year if wanted."""
        files = sorted(folder.glob("mixtape_*.oml.json.gz"), key=lambda p: p.name, reverse=True)
        keep = set(files[: settings["keep"]])
        if settings["monthly"]:
            months: dict[str, Path] = {}
            for path in sorted(files, key=lambda p: p.name):
                months.setdefault(path.name[8:15], path)  # mixtape_YYYY-MM
            keep.update(sorted(months.values(), key=lambda p: p.name, reverse=True)[:12])
        for path in files:
            if path not in keep:
                path.unlink(missing_ok=True)

    async def _async_daily(self, _now: Any) -> None:
        await self._async_check_token()
        await self.async_check_follows()

    async def _async_check_token(self) -> None:
        """Warn in Home Assistant's repairs before the Music Assistant token runs out."""
        backend = self.backend
        if backend is None or self._stopping:
            return
        try:
            expires = await backend.token_expires(str(self.entry.data.get(CONF_TOKEN, "")))
        except BackendError as err:
            _LOGGER.debug("Could not read when the token runs out: %s", err)
            return
        self.token_expires = expires
        days = None if expires is None else (expires - time.time()) / 86400
        if days is None or days > TOKEN_WARN_DAYS:
            ir.async_delete_issue(self.hass, DOMAIN, ISSUE_TOKEN)
        else:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                ISSUE_TOKEN,
                is_fixable=True,
                severity=ir.IssueSeverity.ERROR if days <= TOKEN_URGENT_DAYS else ir.IssueSeverity.WARNING,
                translation_key=ISSUE_TOKEN,
                translation_placeholders={
                    "days": str(max(0, int(days))),
                    "date": datetime.fromtimestamp(expires, UTC).astimezone().strftime("%Y-%m-%d"),
                    "url": str(self.entry.data.get(CONF_URL, "")),
                },
                data={"entry_id": self.entry.entry_id},
            )
        async_dispatcher_send(self.hass, self.signal)

    async def _async_playlist_interval(self, _now: Any) -> None:
        await self.async_write_playlists()

    async def async_write_playlists(self) -> int:
        """Write every preset into a playlist of the backend, freshly drawn. Returns how many were written.

        That way a mix also plays where Mixtape is not: in the backend's own apps and by voice.
        """
        backend = self.backend
        if backend is None or self._stopping:
            return 0
        written = 0
        async with self._playlist_lock:
            # The backend's playlists belong to its account, so they hold the main profile's presets
            for preset in list(self.presets_of(self.main_profile)):
                try:
                    picks = await self.engine.pick(preset["settings"], PLAYLIST_SIZE, self.main_profile)
                    await backend.write_playlist(playlist_name(preset["name"]), [pick.uri for pick in picks])
                    written += 1
                except (BackendError, RotationError) as err:
                    _LOGGER.warning("Could not write the playlist of the preset %s: %s", preset["name"], err)
        return written

    @callback
    def _player_available(self, player_id: str, available: Any) -> None:
        queue = self.queues.get(player_id)
        if queue is None or not isinstance(available, bool) or queue.available == available:
            return
        queue.available = available
        async_dispatcher_send(self.hass, self.signal)

    async def _async_queue_changed(self, queue: QueueInfo, process: bool = True) -> None:
        if self.lights.is_client(queue.queue_id):
            return  # Music Assistant keeps a queue for it, but it plays nothing
        known = self.queues.get(queue.queue_id)
        self.queues[queue.queue_id] = queue
        new_player = known is None
        track_changed = known is None or _track_key(known.current_track) != _track_key(queue.current_track)
        if track_changed:
            self.songs[queue.queue_id] = await self._async_song_of(queue.current_track)
            # Rating, heart and library of the new song, or it would show as not in the library
            await self._async_refresh_states()
        if new_player:
            async_dispatcher_send(self.hass, SIGNAL_PLAYERS.format(self.entry.entry_id), queue.queue_id)
        await self.lights.async_queue_changed(queue)
        async_dispatcher_send(self.hass, self.signal)
        if process and (known is None or known.current_item_id != queue.current_item_id or known.state != queue.state):
            self._process_rotation(queue.queue_id)

    async def _async_song_of(self, track: BackendTrack | None) -> dict[str, Any] | None:
        if track is None or self._stopping:
            return None
        return await self.hass.async_add_executor_job(self._song_of, track)

    def _song_of(self, track: BackendTrack) -> dict[str, Any]:
        return {
            "song_id": self.library.song_for_track(track),
            "uri": track.uri,
            "title": track.title,
            "artists": track.artists,
            "album": track.album,
            "backend_favorite": track.favorite,
        }

    async def _async_refresh_songs(self) -> None:
        """Read rating and heart of every player's current song again, for every profile."""
        for queue_id, queue in list(self.queues.items()):
            self.songs[queue_id] = await self._async_song_of(queue.current_track)
        await self._async_refresh_states()
        async_dispatcher_send(self.hass, self.signal)

    async def _async_refresh_states(self) -> None:
        """Read rating, heart, library, tags and corrections of the songs the players play, for every profile."""
        song_ids = [song["song_id"] for song in self.songs.values() if song and song["song_id"] is not None]
        profiles = [entry["id"] for entry in self.profiles] or [self.main_profile]
        self.song_states = await self.hass.async_add_executor_job(self.library.song_states, song_ids, profiles)
        self.song_tags = await self.hass.async_add_executor_job(self.library.song_tags, song_ids, profiles)
        self.song_corrections = await self.hass.async_add_executor_job(self.library.corrections_of, song_ids)

    def song_view(self, queue_id: str, profile: int) -> dict[str, Any] | None:
        """The song a player plays, with rating and heart as a profile has them."""
        song = self.songs.get(queue_id)
        if not song:
            return None
        state = self.song_states.get((profile, song["song_id"])) if song["song_id"] is not None else None
        fixed = self.song_corrections.get(song["song_id"], {}) if song["song_id"] is not None else {}
        return {
            "song_id": song["song_id"],
            "uri": song["uri"],
            "title": fixed.get("title", song["title"]),
            "artists": fixed.get("artists", song["artists"]),
            "album": fixed.get("album", song["album"]),
            "rating": state["rating"] if state else None,
            "favorite": state["favorite"] if state else bool(song["backend_favorite"] and profile == self.main_profile),
            "in_library": state["in_library"] if state else False,
            "tags": self.song_tags.get((profile, song["song_id"]), []) if song["song_id"] is not None else [],
        }

    def queue_for_entity(self, entity_id: str) -> str | None:
        """The queue of a media player entity of the Music Assistant integration."""
        entity = er.async_get(self.hass).async_get(entity_id)
        if entity is not None and entity.platform == "music_assistant" and entity.unique_id in self.queues:
            return entity.unique_id
        return entity_id if entity_id in self.queues else None

    def entity_for_queue(self, queue_id: str) -> str | None:
        return er.async_get(self.hass).async_get_entity_id("media_player", "music_assistant", queue_id)

    # ------------------------------------------------------------------ ratings

    async def async_song_for_queue(self, queue_id: str) -> int:
        """The song playing on a queue. A song outside the library gets an entry so it can be rated."""
        queue = self.queues.get(queue_id)
        if queue is None or queue.current_track is None:
            raise MixtapeError("no_song")
        song_id = await self.hass.async_add_executor_job(self.library.song_for_track, queue.current_track, True)
        if song_id is None:
            raise MixtapeError("no_song")
        return song_id

    async def async_song_for_uri(self, uri: str) -> int:
        song_id = await self.hass.async_add_executor_job(self.library.song_for_uri, uri)
        if song_id is None:
            raise MixtapeError("unknown_song")
        return song_id

    async def async_rate(self, song_id: int, rating: int | None, actor: Actor | None = None) -> dict[str, Any]:
        """Rate a song from 0 to 100 in a profile, or clear the rating."""
        actor = actor or Actor(self.main_profile)
        try:
            pushes = await self.hass.async_add_executor_job(self.library.set_rating, song_id, rating, actor)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        return await self._async_after_rating(song_id, pushes, actor.profile_id)

    async def async_set_favorite(self, song_id: int, favorite: bool, actor: Actor | None = None) -> dict[str, Any]:
        actor = actor or Actor(self.main_profile)
        try:
            pushes = await self.hass.async_add_executor_job(self.library.set_favorite, song_id, favorite, actor)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        return await self._async_after_rating(song_id, pushes, actor.profile_id)

    async def _async_after_rating(
        self, song_id: int, pushes: list[FavoritePush], profile: int | None
    ) -> dict[str, Any]:
        await self._async_push(pushes)
        await self._async_refresh_songs()
        await self._async_refresh_stats()
        song = await self.hass.async_add_executor_job(self.library.get_song, song_id, profile)
        return {"song_id": song_id, "rating": song["rating"], "favorite": song["favorite"]}

    async def async_lookup(self, uris: list[str], profile: int | None = None) -> dict[str, dict[str, Any]]:
        return await self.hass.async_add_executor_job(self.library.lookup, uris, profile)

    async def async_song_preview(self, uri: str) -> str:
        """A path that serves a short clip of a track, to listen in without a player."""
        backend = self.backend
        if backend is None:
            raise MixtapeError("backend_failed", "Not connected")
        try:
            source = await backend.preview_url(uri)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        if source is None:
            raise MixtapeError("not_playable")
        return async_offer_clip(self.hass, urljoin(f"{str(self.entry.data[CONF_URL]).rstrip('/')}/", source))

    async def async_related(self, uri: str, song_id: int | None = None, profile: int | None = None) -> dict[str, Any]:
        """The album and the artists of a song, as entries of the library to open. What is not found stays empty."""
        nothing: dict[str, Any] = {"album": None, "artists": []}
        if not self._backend_leads(profile):
            if song_id is None:
                song_id = (await self.async_lookup([uri], profile)).get(uri, {}).get("song_id")
            if song_id is None:
                return nothing
            return await self.hass.async_add_executor_job(self.library.own_related, song_id, profile)
        backend = self.backend
        if backend is None:
            return nothing
        try:
            album, artists = await backend.track_links(uri)
        except BackendError as err:
            _LOGGER.debug("No album or artists for %s: %s", uri, err)
            return nothing
        entries = await self._async_entries([entry for entry in (album, *artists) if entry is not None], profile)
        if album is not None:
            return {"album": entries[0], "artists": entries[1:]}
        return {"album": None, "artists": entries}

    # -------------------------------------------------------------------- queue

    def _queue_backend(self, queue_id: str) -> MusicAssistantBackend:
        if queue_id not in self.queues:
            raise MixtapeError("unknown_player")
        if self.backend is None:
            raise MixtapeError("backend_failed", "Not connected")
        return self.backend

    async def async_queue(self, queue_id: str, limit: int = QUEUE_LIMIT, profile: int | None = None) -> dict[str, Any]:
        """What comes after the current song, with a profile's rating and heart and whether Rotation put it there."""
        backend = self._queue_backend(queue_id)
        try:
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        current = queue.current_index if queue is not None and queue.current_index is not None else -1
        upcoming = items[current + 1 :]
        shown = upcoming[:limit]
        known = await self.async_lookup([entry.uri for entry in shown if entry.uri], profile)
        session = self.engine.session(queue_id)
        auto = set(session.auto_items) if session else set()
        return {
            "player_id": queue_id,
            "current_item_id": queue.current_item_id if queue else None,
            "current_guest": items[current].guest if 0 <= current < len(items) else None,
            "total": len(upcoming),
            # Drawn by Rotation but not available anywhere: shown greyed, passed over
            "unavailable": await self.hass.async_add_executor_job(self._passed_over, queue_id, profile),
            "items": [
                {
                    "item_id": entry.item_id,
                    "uri": entry.uri,
                    "title": entry.title or entry.name,
                    "artists": entry.artists,
                    "album": entry.album,
                    "duration": entry.duration,
                    "image": entry.image,
                    "auto": entry.item_id in auto,
                    "guest": entry.guest,
                    **known.get(
                        entry.uri, {"song_id": None, "rating": None, "favorite": False, "in_library": False, "tags": []}
                    ),
                    # A person's corrections win over what the backend says
                    **{
                        field: value
                        for field, value in (known.get(entry.uri, {}).get("corrections") or {}).items()
                        if field in ("title", "artists", "album")
                    },
                }
                for entry in shown
            ],
        }

    def _passed_over(self, queue_id: str, profile: int | None) -> list[dict[str, Any]]:
        since = time.time() - UNAVAILABLE_SHOWN
        found = []
        for song_id, at in self.engine.unavailable(queue_id):
            if at < since:
                continue
            song = self.library.get_song(song_id, profile)
            if song is not None:
                found.append(
                    {
                        "song_id": song_id,
                        "title": song["title"],
                        "artists": song["artists"],
                        "image": song.get("image"),
                        "at": int(at),
                    }
                )
        return found

    async def async_queue_remove(self, queue_id: str, item_id: str) -> None:
        await self._async_queue_action(self._queue_backend(queue_id).delete_queue_item(queue_id, item_id))

    async def async_queue_play(self, queue_id: str, item_id: str) -> None:
        await self._async_queue_action(self._queue_backend(queue_id).play_queue_item(queue_id, item_id))

    async def async_queue_next(self, queue_id: str, item_id: str) -> None:
        """Move an item right behind the current song."""
        backend = self._queue_backend(queue_id)
        try:
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        index = next((i for i, entry in enumerate(items) if entry.item_id == item_id), None)
        if index is None:
            raise MixtapeError("unknown_item")
        current = queue.current_index if queue is not None and queue.current_index is not None else -1
        if index > current + 1:
            await self._async_queue_action(backend.move_queue_item(queue_id, item_id, current + 1 - index))

    async def async_queue_move(self, queue_id: str, item_id: str, position: int) -> None:
        """Move a waiting item to a place among the waiting ones; 0 is right behind the current song.

        A song of Rotation that is pulled in front of another one becomes the listener's.
        """
        backend = self._queue_backend(queue_id)
        try:
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        current = queue.current_index if queue is not None and queue.current_index is not None else -1
        waiting = [entry.item_id for entry in items[current + 1 :]]
        if item_id not in waiting:
            raise MixtapeError("unknown_item")
        shift = min(max(position, 0), len(waiting) - 1) - waiting.index(item_id)
        if shift:
            await self._async_queue_action(backend.move_queue_item(queue_id, item_id, shift))

    async def async_queue_add(
        self,
        queue_id: str,
        uris: list[str],
        mode: str = "end",
        position: int | None = None,
        profile: int | None = None,
        shuffle: bool = False,
    ) -> list[str]:
        """Put tracks into a queue: at the end, next, or playing at once.

        With a position, one track lands at that place of what comes next. That takes a removal back.
        With `shuffle`, albums, playlists, artists and tags become their tracks in a random order; the
        backend's own shuffle stays off, because it works against Rotation.
        Who plays something at once owns the player from then on.
        Returns the queue item ids of what came in, so it can be taken out again.
        """
        backend = self._queue_backend(queue_id)
        if not uris:
            return []
        if mode == "play":
            self._stop_run(queue_id)
        if shuffle:
            uris = await self._async_track_uris(uris, profile)
            random.shuffle(uris)
        uris = await self._async_playable(uris, profile)
        if mode == "play" and position is None:
            await self._async_claim(queue_id, profile)
        try:
            before = {entry.item_id for entry in await backend.queue_items(queue_id)}
            if position is None:
                option = {"play": ENQUEUE_REPLACE, "next": ENQUEUE_NEXT}.get(mode, ENQUEUE_ADD)
                await backend.enqueue(queue_id, uris, option)
                return [entry.item_id for entry in await backend.queue_items(queue_id) if entry.item_id not in before]
            await backend.enqueue(queue_id, uris[:1], ENQUEUE_NEXT)
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
            current = queue.current_index if queue is not None and queue.current_index is not None else -1
            fresh = next((i for i, entry in enumerate(items) if entry.item_id not in before), None)
            if fresh is None:
                return []
            shift = min(max(position, 0), len(items) - 1 - (current + 1)) - (fresh - (current + 1))
            if shift:
                await backend.move_queue_item(queue_id, items[fresh].item_id, shift)
            return [items[fresh].item_id]
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err

    async def async_play_from(
        self, queue_id: str, uris: list[str], profile: int | None = None, after: bool = False, titles: bool = False
    ) -> int:
        """A list plays on from one of its songs: the first given starts, the others follow in their order.

        They take the place of what waits in the queue; with `after`, the song that plays now ends first.
        The first few songs go in at once, the rest behind them in the background.
        With `titles`, each title plays once, in the version the profile prefers. Returns how many songs play.
        """
        backend = self._queue_backend(queue_id)
        uris = await self.hass.async_add_executor_job(self.library.run_uris, uris, profile, titles)
        if not uris:
            raise MixtapeError("unknown_song")
        self._stop_run(queue_id)
        await self._async_claim(queue_id, profile)
        try:
            queue = await backend.queue(queue_id)
            after = after and queue is not None and queue.state == "playing"
            if queue is not None and queue.shuffle:
                await backend.set_shuffle(queue_id, False)
            before = {entry.item_id for entry in await backend.queue_items(queue_id)}
            first = RUN_PART if after else RUN_FIRST
            await backend.enqueue(queue_id, uris[:first], ENQUEUE_REPLACE_NEXT if after else ENQUEUE_REPLACE)
            ours = {entry.item_id for entry in await backend.queue_items(queue_id)} - before
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        self._start_run(queue_id, uris[first:], ours)
        return len(uris)

    def _start_run(self, queue_id: str, rest: list[str], ours: set[str]) -> None:
        if rest:
            task = self.entry.async_create_background_task(
                self.hass, self._async_fill_run(queue_id, rest, ours), "cloudless_mixtape_run"
            )
            self._runs[queue_id] = (task, rest, ours)

    async def _async_fill_run(self, queue_id: str, rest: list[str], ours: set[str]) -> None:
        """The rest of a list that plays, part by part, for as long as its first songs are in the queue."""
        failures = 0
        while rest:
            await asyncio.sleep(RUN_PAUSE)
            try:
                backend = self._queue_backend(queue_id)
                if not any(entry.item_id in ours for entry in await backend.queue_items(queue_id)):
                    return  # something else plays by now
                part = rest[:RUN_PART]
                del rest[:RUN_PART]
                await backend.enqueue(queue_id, part, ENQUEUE_ADD)
                failures = 0
            except (BackendError, MixtapeError) as err:
                failures += 1
                _LOGGER.warning("Part of a list did not get into the queue of %s: %s", queue_id, err)
                if failures >= RUN_FAILURES:
                    return

    def _stop_run(self, queue_id: str) -> tuple[list[str], set[str]]:
        """Something else plays on a queue: what is still to come of a list stays out. Returns that, and its items."""
        run = self._runs.pop(queue_id, None)
        if run is None or run[0].done():
            return [], set()
        task, rest, ours = run
        task.cancel()
        return list(rest), ours

    async def _async_track_uris(self, uris: list[str], profile: int | None) -> list[str]:
        """The tracks behind albums, playlists, artists and tags, in their order."""
        found: list[str] = []
        for uri in uris:
            provider, media_type, item_id = split_uri(uri)
            if provider == OWN_PROVIDER:
                song_ids = await self.hass.async_add_executor_job(self.library.songs_of, uri, profile)
                found.extend(await self.hass.async_add_executor_job(self.library.play_uris, song_ids, profile))
            elif media_type in ("album", "playlist", "artist"):
                try:
                    children = await self._browse_backend().children(media_type, item_id, provider)
                except BackendError as err:
                    raise MixtapeError("backend_failed", str(err)) from err
                found.extend(entry.uri for entry in children.get("tracks", [])[:CHILDREN_LIMIT] if entry.uri)
            else:
                found.append(uri)
        if not found:
            raise MixtapeError("unknown_song")
        return list(dict.fromkeys(found))

    async def async_resume_rotation(self, queue_id: str, restore: bool = False) -> None:
        """Go on with a Rotation that something else replaced: behind what plays now, or with the queue from before."""
        self._queue_backend(queue_id)
        record = self.engine.interrupted(queue_id)
        if record is None:
            raise MixtapeError("nothing_to_resume")
        settings, preset_id, profile = record["settings"], record.get("preset_id"), record.get("profile_id")
        adopt = None
        if restore:
            if not self.engine.can_undo(queue_id):
                raise MixtapeError("too_late")
            backend = self._queue_backend(queue_id)
            before = [(str(uri), bool(ours)) for uri, ours in record["queue"]]
            try:
                await backend.enqueue(queue_id, [uri for uri, _ in before], ENQUEUE_REPLACE)
                after = await backend.queue_items(queue_id)
            except BackendError as err:
                raise MixtapeError("backend_failed", str(err)) from err
            adopt = _carried(before, [(entry.item_id, entry.uri) for entry in after])
        try:
            self._stop_run(queue_id)
            await self.engine.start(queue_id, settings, preset_id, UPCOMING_KEEP, profile, adopt=adopt)
        except RotationError as err:
            raise MixtapeError("rotation_failed", str(err)) from err
        await self._async_claim(queue_id, profile)

    async def async_dismiss_rotation(self, queue_id: str) -> None:
        self._queue_backend(queue_id)
        await self.engine.dismiss(queue_id)

    async def async_transfer(self, source_id: str, target_id: str) -> None:
        """Move the music from one player to another. A running Rotation moves along."""
        backend = self._queue_backend(source_id)
        self._queue_backend(target_id)
        if source_id == target_id:
            return
        session = self.engine.session(source_id)
        settings, preset_id = (dict(session.settings), session.preset_id) if session else (None, None)
        profile = session.profile_id if session else self.player_owners.get(source_id)
        before: list[tuple[str, bool]] = []
        if session is not None:
            ours = set(session.auto_items)
            try:
                before = [(entry.uri, entry.item_id in ours) for entry in await backend.queue_items(source_id)]
            except BackendError as err:
                _LOGGER.debug("Could not read the queue before moving it: %s", err)
            await self.engine.stop(source_id, forget=True)
        rest, items = self._stop_run(source_id)
        try:
            await backend.transfer_queue(source_id, target_id)
        except BackendError as err:
            self._start_run(source_id, rest, items)
            raise MixtapeError("backend_failed", str(err)) from err
        self._stop_run(target_id)
        await self.lights.async_moved(source_id, target_id)
        if rest:
            # A list that still goes in goes on there
            with contextlib.suppress(BackendError):
                self._start_run(target_id, rest, {entry.item_id for entry in await backend.queue_items(target_id)})
        await self._async_claim(target_id, profile)
        if settings is not None:
            try:
                # The whole queue came along: Rotation's part stays Rotation's on the new player
                after = await backend.queue_items(target_id)
                adopt = _carried(before, [(entry.item_id, entry.uri) for entry in after])
                await self.engine.start(target_id, settings, preset_id, UPCOMING_KEEP, profile, adopt=adopt)
            except (RotationError, BackendError) as err:
                _LOGGER.debug("Rotation did not move along to %s: %s", target_id, err)

    # ------------------------------------------------------------------- browse

    def _browse_backend(self) -> MusicAssistantBackend:
        if self.backend is None:
            raise MixtapeError("backend_failed", "Not connected")
        return self.backend

    async def _async_entries(self, entries: list[MediaEntry], profile: int | None = None) -> list[dict[str, Any]]:
        """Entries for a list. Tracks carry what a profile knows: rating, heart, and whether they are in its library."""
        known = await self.async_lookup([entry.uri for entry in entries if entry.media_type == "track"], profile)
        result = []
        for entry in entries:
            row: dict[str, Any] = {
                "media_type": entry.media_type,
                "uri": entry.uri,
                "item_id": entry.item_id,
                "provider": entry.provider,
                "title": entry.title,
                "version": entry.version,
                "artists": entry.artists,
                "album": entry.album,
                "duration": entry.duration,
                "year": entry.year,
                "owner": entry.owner,
                "image": entry.image,
                "favorite": entry.favorite,
                "in_library": entry.in_library,
            }
            if entry.media_type == "track":
                song = known.get(entry.uri)
                for field, value in ((song or {}).get("corrections") or {}).items():
                    if field in ("title", "artists", "album"):
                        row[field] = value
                row["song_id"] = song["song_id"] if song else None
                row["rating"] = song["rating"] if song else None
                row["tags"] = song["tags"] if song else []
                if song:
                    row["favorite"] = song["favorite"]
                    row["in_library"] = song["in_library"]
            result.append(row)
        return result

    async def async_browse(
        self,
        media_type: str,
        search: str | None,
        favorite: bool,
        limit: int,
        offset: int,
        profile: int | None = None,
        sort: str = SORT_NAME,
        reverse: bool = False,
    ) -> dict[str, Any]:
        """A page of a profile's library. A library that lives in Mixtape is read from there; playlists are shared.

        Sorted other than by name, tracks, albums and artists always come from Mixtape: only it knows
        when a profile added a song and how it rated it. While Music Assistant leads, that is the same library.
        """
        if media_type == "tag":
            tags = await self.hass.async_add_executor_job(self.library.tag_items, profile)
            words = (search or "").casefold().split()
            tags = [tag for tag in tags if all(word in tag["title"].casefold() for word in words)]
            return {"items": tags[offset : offset + limit], "offset": offset, "more": len(tags) > offset + limit}
        if media_type not in MEDIA_TYPES:
            raise MixtapeError("unknown_media_type")
        if media_type == "playlist" and self._own_playlists_lead(profile):
            return await self._async_own_playlist_page(search, limit, offset, profile)
        sorted_own = (sort != SORT_NAME or reverse) and media_type != "playlist"
        if (sorted_own or not self._backend_leads(profile)) and media_type != "playlist":
            items = await self.hass.async_add_executor_job(
                lambda: self.library.own_items(media_type, profile, search, favorite, limit, offset, sort, reverse)
            )
            return {"items": items, "offset": offset, "more": len(items) >= limit}
        accounts = await self.hass.async_add_executor_job(self._main_accounts_if_shared)
        try:
            entries = await self._browse_backend().browse(
                media_type,
                search=(search or "").strip() or None,
                favorite=favorite or None,
                limit=limit,
                offset=offset,
                accounts=accounts,
            )
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        items = await self._async_entries(entries, profile)
        if media_type == "playlist" and offset == 0:
            # Playlists other profiles share live in Mixtape; they come first
            words = (search or "").casefold().split()
            shared = await self.hass.async_add_executor_job(self.library.playlist_items, profile)
            items = [
                *(i for i in shared if not i["own"] and all(word in i["title"].casefold() for word in words)),
                *items,
            ]
        return {"items": items, "offset": offset, "more": len(entries) >= limit}

    async def _async_own_playlist_page(
        self, search: str | None, limit: int, offset: int, profile: int | None
    ) -> dict[str, Any]:
        """Mixtape's own playlists, then the automatic ones of the services, which stay there and are only shown."""
        words = (search or "").casefold().split()
        own = await self.hass.async_add_executor_job(self.library.playlist_items, profile)
        automatic: list[dict[str, Any]] = []
        with contextlib.suppress(BackendError, MixtapeError):
            found = await self._browse_backend().browse("playlist", search=None, favorite=None, limit=500, offset=0)
            # Music Assistant's own (random tracks, recently added, ...) draw from its library, not Mixtape's
            automatic = [
                {**entry, "automatic": True}
                for entry in await self._async_entries(
                    [e for e in found if not e.editable and e.origin != BUILTIN_PROVIDER], profile
                )
            ]
        items = [item for item in [*own, *automatic] if all(word in item["title"].casefold() for word in words)]
        return {"items": items[offset : offset + limit], "offset": offset, "more": len(items) > offset + limit}

    async def async_change_own_playlist(self, playlist_id: int, actor: Actor, **changes: Any) -> dict[str, Any]:
        try:
            result = await self.hass.async_add_executor_job(
                lambda: self.library.change_own_playlist(playlist_id, actor, **changes)
            )
        except KeyError as err:
            raise MixtapeError("unknown_playlist") from err
        except PermissionError as err:
            raise MixtapeError("not_allowed") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        if result["changed"]:
            self._background(self._async_playlist_round())
        return result

    async def async_delete_own_playlist(self, playlist_id: int, actor: Actor) -> None:
        try:
            await self.hass.async_add_executor_job(self.library.delete_own_playlist, playlist_id, actor)
        except KeyError as err:
            raise MixtapeError("unknown_playlist") from err
        except PermissionError as err:
            raise MixtapeError("not_allowed") from err

    async def _async_playlist_round(self) -> int:
        """Compare the main profile's own playlists with Music Assistant's, once Mixtape leads its library.

        Returns how many playlists went to Music Assistant. Preset playlists are Mixtape's output, not taken.
        """
        backend = self.backend
        if backend is None or not self._own_playlists_lead(self.main_profile):
            return 0
        written = 0
        async with self._playlist_lock:
            try:
                entries = await backend.browse("playlist", search=None, favorite=None, limit=500, offset=0)
                found = []
                for entry in entries:
                    if not entry.editable or entry.provider != "library" or entry.title.startswith(PLAYLIST_PREFIX):
                        continue
                    uris = [uri for _, uri in await backend.playlist_positions(entry.item_id) if uri]
                    found.append(
                        {"item_id": entry.item_id, "name": entry.title, "songs": await self._async_known_songs(uris)}
                    )
            except BackendError as err:
                _LOGGER.debug("Could not read the playlists of Music Assistant: %s", err)
                return 0
            plans = await self.hass.async_add_executor_job(
                self.library.take_backend_playlists, self.main_profile, found
            )
            for plan in plans:
                uris = await self.hass.async_add_executor_job(self.library.play_uris, plan["songs"], self.main_profile)
                try:
                    item_id = plan["item_id"]
                    if item_id is None:
                        item_id = (await backend.create_playlist(plan["name"])).item_id
                    await backend.replace_playlist(str(item_id), uris, plan["name"])
                except BackendError as err:
                    _LOGGER.debug("Playlist %s not taken by Music Assistant: %s", plan["name"], err)
                    continue
                kept = await self._async_known_songs(uris)
                await self.hass.async_add_executor_job(
                    self.library.playlist_mirrored, plan["playlist_id"], str(item_id), kept
                )
                written += 1
        return written

    async def _async_known_songs(self, uris: list[str]) -> list[int]:
        """The songs behind track URIs, in order; a track Mixtape does not know yet is asked for and noted."""
        known = await self.async_lookup(uris)
        songs = []
        for uri in uris:
            if uri in known:
                songs.append(known[uri]["song_id"])
                continue
            with contextlib.suppress(MixtapeError):
                songs.append(await self._async_own_song(uri))
        return songs

    async def async_search_elsewhere(self, query: str, limit: int, profile: int | None = None) -> list[dict[str, Any]]:
        """The third step of the search: songs from MusicBrainz that none of the profile's services can play."""
        if len(query.strip()) < SEARCH_ELSEWHERE_MIN:
            return []
        if self._musicbrainz is None:
            self._musicbrainz = MusicBrainz(async_get_clientsession(self.hass), self.frontend_version)
        try:
            found = await self._musicbrainz.search(query.strip(), limit)
        except MusicBrainzError as err:
            raise MixtapeError("search_failed", str(err)) from err
        results = await self.hass.async_add_executor_job(self.library.not_playable, profile, found)
        for result in results:
            words = " ".join([*result["artists"][:1], result["title"]])
            result["youtube"] = f"https://music.youtube.com/search?q={quote(words)}"
        return results

    async def async_search(self, query: str, limit: int, profile: int | None = None) -> dict[str, Any]:
        """Search the library and the providers."""
        if not query.strip():
            return {media_type: [] for media_type in MEDIA_TYPES}
        try:
            found = await self._browse_backend().search(query.strip(), limit)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        result = {media_type: await self._async_entries(entries, profile) for media_type, entries in found.items()}
        if self._backend_leads(profile):
            return result
        # A library of its own: what it has comes first, the backend's library counts as the catalog
        for media_type in ("track", "album", "artist"):
            own = await self.hass.async_add_executor_job(
                lambda kind=media_type: self.library.own_items(kind, profile, query, False, limit, 0)
            )
            songs = {entry.get("song_id") for entry in own if entry.get("song_id")}
            rest = [
                {**entry, "in_library": False} if media_type != "track" else entry
                for entry in result.get(media_type, [])
                if not (media_type == "track" and entry.get("song_id") in songs)
            ]
            result[media_type] = [*own, *rest]
        return result

    async def async_children(
        self, media_type: str, item_id: str, provider: str, profile: int | None = None
    ) -> dict[str, Any]:
        """The tracks of an album or a playlist, or the albums and tracks of an artist; the songs of a tag."""
        if media_type not in ("album", "playlist", "artist", "tag"):
            raise MixtapeError("unknown_media_type")
        if media_type == "tag" and provider != OWN_PROVIDER:
            raise MixtapeError("unknown_media_type")
        if provider == OWN_PROVIDER:
            return await self.hass.async_add_executor_job(self.library.own_children, media_type, item_id, profile)
        try:
            found = await self._browse_backend().children(media_type, item_id, provider)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        return {key: await self._async_entries(entries[:CHILDREN_LIMIT], profile) for key, entries in found.items()}

    def _own_playlists_lead(self, profile: int | None) -> bool:
        """Whether a profile keeps its own playlists: once Mixtape leads its library."""
        pid = profile or self.main_profile
        return self.settings_of(pid).get("library_mode") == MODE_MIXTAPE

    async def async_playlists(self, profile: int | None = None) -> list[dict[str, Any]]:
        """Playlists of the library that tracks can be added to: Mixtape's own once Mixtape leads the library."""
        if self._own_playlists_lead(profile):
            # Shared playlists of others only when they may be changed
            items = await self.hass.async_add_executor_job(self.library.playlist_items, profile)
            return [item for item in items if item["editable"]]
        try:
            found = await self._browse_backend().browse("playlist", search=None, favorite=None, limit=500, offset=0)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        return await self._async_entries([entry for entry in found if entry.editable])

    async def _async_playable(self, uris: list[str], profile: int | None) -> list[str]:
        """Addresses the backend can play: albums and artists of a library in Mixtape become their songs."""
        if not any(uri.startswith(f"{OWN_PROVIDER}://") for uri in uris):
            return uris
        playable: list[str] = []
        for uri in uris:
            if not uri.startswith(f"{OWN_PROVIDER}://"):
                playable.append(uri)
                continue
            song_ids = await self.hass.async_add_executor_job(self.library.songs_of, uri, profile)
            playable.extend(await self.hass.async_add_executor_job(self.library.play_uris, song_ids, profile))
        if not playable:
            raise MixtapeError("unknown_song")
        return playable

    async def async_add_to_playlist(
        self,
        playlist_id: str,
        uris: list[str],
        profile: int | None = None,
        actor: Actor | None = None,
        name: str | None = None,
    ) -> None:
        if self._own_playlists_lead(profile):
            song_ids = await self._async_song_ids(uris, [], profile, True)
            try:
                await self.hass.async_add_executor_job(
                    lambda: self.library.change_own_playlist(
                        int(playlist_id), actor or Actor(profile or self.main_profile), add=song_ids
                    )
                )
            except (KeyError, ValueError) as err:
                raise MixtapeError("unknown_playlist") from err
            self._background(self._async_playlist_round())
            return
        uris = await self._async_playable(uris, profile)
        try:
            await self._browse_backend().add_to_playlist(playlist_id, uris)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        await self.hass.async_add_executor_job(
            self.library.record,
            actor or Actor(profile or self.main_profile),
            CHANGE_PLAYLIST,
            f"playlist:{playlist_id}",
            name or playlist_id,
            None,
            {"playlist_id": playlist_id, "uris": uris},
        )

    async def async_create_playlist(self, name: str, actor: Actor | None = None) -> dict[str, Any]:
        """A new playlist with Music Assistant's own provider, the one that can create them; in Mixtape once it leads."""
        # Music Assistant refuses names with path separators
        name = " ".join(name.replace("/", "-").replace("\\", "-").split())
        if not name:
            raise MixtapeError("no_name")
        profile = actor.profile_id if actor is not None else None
        if self._own_playlists_lead(profile):
            # Only the main profile's playlists go to Music Assistant: its playlists are the main account's
            mirror = self._is_main_profile(profile)
            playlist_id = await self.hass.async_add_executor_job(
                lambda: self.library.create_own_playlist(name, (), mirror, actor or Actor(self.main_profile))
            )
            if mirror:
                self._background(self._async_playlist_round())
            items = await self.hass.async_add_executor_job(self.library.playlist_items, profile)
            return next(item for item in items if item["item_id"] == str(playlist_id))
        try:
            entry = await self._browse_backend().create_playlist(name)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        return (await self._async_entries([entry]))[0]

    async def async_remove_from_playlist(self, playlist_id: str, uris: list[str], actor: Actor | None = None) -> int:
        """Take each track out of a playlist once, where it comes last. That takes an addition back."""
        profile = actor.profile_id if actor is not None else None
        if self._own_playlists_lead(profile):
            song_ids = await self._async_song_ids(uris, [], profile, False)

            def remove() -> int:
                order = self.library.playlist_song_ids(int(playlist_id), profile)
                positions: list[int] = []
                for song_id in song_ids:
                    found = next(
                        (i for i in range(len(order) - 1, -1, -1) if order[i] == song_id and i not in positions), None
                    )
                    if found is not None:
                        positions.append(found)
                if positions:
                    self.library.change_own_playlist(
                        int(playlist_id), actor or Actor(self.main_profile), remove_positions=positions
                    )
                return len(positions)

            try:
                removed = await self.hass.async_add_executor_job(remove)
            except (KeyError, ValueError) as err:
                raise MixtapeError("unknown_playlist") from err
            self._background(self._async_playlist_round())
            return removed
        backend = self._browse_backend()
        try:
            tracks = await backend.playlist_positions(playlist_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        # A playlist may hold a track under another URI than the one it was added with
        known = await self.async_lookup([*uris, *(uri for _, uri in tracks)])

        def same(first: str, second: str) -> bool:
            if first == second:
                return True
            one, other = known.get(first), known.get(second)
            return bool(one and other and one["song_id"] == other["song_id"])

        positions: list[int] = []
        for uri in uris:
            position = next(
                (pos for pos, track_uri in reversed(tracks) if pos not in positions and same(uri, track_uri)), None
            )
            if position is not None:
                positions.append(position)
        if positions:
            try:
                await backend.remove_playlist_positions(playlist_id, sorted(positions))
            except BackendError as err:
                raise MixtapeError("backend_failed", str(err)) from err
        return len(positions)

    async def async_link(self, song_id: int, uri: str, actor: Actor | None = None) -> dict[str, Any]:
        """Join a song that left the library with the library track behind a URI, in every profile."""
        actor = actor or Actor(self.main_profile)
        target = await self.hass.async_add_executor_job(self.library.song_for_uri, uri)
        if target is None:
            raise MixtapeError("unknown_song")
        try:
            pushes = await self.hass.async_add_executor_job(self.library.link, song_id, target, actor)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        except ValueError as err:
            raise MixtapeError("link_failed", str(err)) from err
        return await self._async_after_rating(target, pushes, actor.profile_id)

    async def async_recent(self, limit: int, profile: int | None = None) -> list[dict[str, Any]]:
        """Playlists and albums that were played lately, for a start view.

        Music Assistant keeps one list for everybody. The main profile gets it, with playlists and
        radio; every other profile its own albums, from what it played itself.
        """
        if not self._is_main_profile(profile):
            return await self.hass.async_add_executor_job(self.library.recent_albums, profile, limit)
        try:
            return await self._async_entries(await self._browse_backend().recently_played(limit), profile)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err

    def _is_main(self, actor: Actor | None) -> bool:
        return actor is None or actor.profile_id in (None, self.main_profile)

    def _is_main_profile(self, profile: int | None) -> bool:
        return profile in (None, self.main_profile)

    def _backend_leads(self, profile: int | None) -> bool:
        """Whether a profile's library is the backend's: the main profile's, while Music Assistant leads it."""
        if not self._is_main_profile(profile):
            return False
        return self.settings_of(self.main_profile).get("library_mode", MODE_MA) == MODE_MA

    def _main_accounts_if_shared(self) -> list[str] | None:
        """The main profile's accounts, when the backend also holds accounts of others; else None for all."""
        accounts = self.library.accounts()
        if all(entry["profile_id"] == self.main_profile for entry in accounts):
            return None
        return [entry["id"] for entry in accounts if entry["profile_id"] == self.main_profile] or None

    # ------------------------------------------------------------------ titles

    async def async_title(self, song_id: int, profile: int | None = None) -> dict[str, Any]:
        """A title with its versions as a profile sees it."""
        try:
            return await self.hass.async_add_executor_job(self.library.title_info, song_id, profile)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err

    async def async_title_change(self, action: str, song_id: int, actor: Actor, **args: Any) -> bool:
        """Rate a title, prefer, block, split or join a version, or reset it. Returns whether something changed."""
        library = self.library
        call = {
            "rate": lambda: library.set_title_rating(song_id, args.get("rating"), actor),
            "prefer": lambda: library.prefer_version(song_id, bool(args.get("always")), actor),
            "prefer_reset": lambda: library.forget_preference(song_id, actor),
            "block": lambda: library.set_blocked(song_id, bool(args.get("blocked")), actor),
            "split": lambda: library.split_title(song_id, actor),
            "join": lambda: library.join_title(song_id, int(args["other_id"]), actor),
            "reset": lambda: library.reset_title(song_id, actor),
        }[action]
        try:
            changed = await self.hass.async_add_executor_job(call)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        if changed:
            await self._async_refresh_songs()
            async_dispatcher_send(self.hass, self.signal)
        return changed

    async def async_correct(self, song_ids: list[int], field: str, value: Any, actor: Actor) -> int:
        """A person's own value for a field of songs; None goes back to the sources. Holds for everybody."""
        try:
            changed = await self.hass.async_add_executor_job(self.library.correct, song_ids, field, value, actor)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        if changed:
            await self._async_refresh_songs()
        return changed

    async def async_choose_version(self, song_id: int, profile: int | None = None) -> dict[str, Any]:
        """The version that plays when a title is queued: preferred, else by chance after the stars."""
        try:
            chosen = await self.hass.async_add_executor_job(self.library.choose_version, song_id, profile)
            info = await self.hass.async_add_executor_job(self.library.title_info, chosen, profile)
        except KeyError as err:
            raise MixtapeError("unknown_song") from err
        version = next(v for v in info["versions"] if v["song_id"] == chosen)
        return {"song_id": chosen, "uri": version["uri"]}

    async def async_set_grouping(self, level: str, actor: Actor) -> None:
        try:
            changed = await self.hass.async_add_executor_job(self.library.set_grouping, level, actor)
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        pid = actor.profile_id or self.main_profile
        if pid in self.profile_settings:
            self.profile_settings[pid]["grouping"] = level
        if changed:
            await self._async_refresh_songs()
            async_dispatcher_send(self.hass, self.signal)

    async def async_open_items(self, profile: int | None = None) -> list[dict[str, Any]]:
        return await self.hass.async_add_executor_job(self.library.open_items, profile)

    async def async_resolve_open_item(self, item_id: int, action: str, actor: Actor) -> None:
        if action == "add":
            items = await self.async_open_items(actor.profile_id)
            item = next((entry for entry in items if entry["id"] == item_id), None)
            if item is None or not item["song"] or not item["song"]["uri"]:
                raise MixtapeError("not_playable")
            await self.async_add_to_library(item["song"]["uri"], actor)
        try:
            pushes = await self.hass.async_add_executor_job(self.library.resolve_open_item, item_id, action, actor)
        except KeyError as err:
            raise MixtapeError("unknown_item") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        await self._async_push(pushes)
        self._kick_pushes()
        await self._async_refresh_open_items()
        await self._async_refresh_stats()
        async_dispatcher_send(self.hass, self.signal)

    async def _async_refresh_open_items(self) -> None:
        self.open_items_count = await self.hass.async_add_executor_job(self.library.open_count)

    async def async_queue_swap(self, queue_id: str, item_id: str, song_id: int, profile: int | None = None) -> str:
        """Put another version in the place of a waiting queue item. Returns the new item's id."""
        backend = self._queue_backend(queue_id)
        try:
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        current = queue.current_index if queue is not None and queue.current_index is not None else -1
        upcoming = items[current + 1 :]
        position = next((i for i, entry in enumerate(upcoming) if entry.item_id == item_id), None)
        if position is None:
            raise MixtapeError("unknown_item")
        info = await self.async_title(song_id, profile)
        version = next((v for v in info["versions"] if v["song_id"] == song_id), None)
        if version is None or not version["uri"]:
            raise MixtapeError("not_playable")
        added = await self.async_queue_add(queue_id, [version["uri"]], position=position, profile=profile)
        if not added:
            raise MixtapeError("backend_failed", "The new version did not arrive")
        await self.async_queue_remove(queue_id, item_id)
        await self.engine.replace_item(queue_id, item_id, added[0])
        return added[0]

    # ------------------------------------------------------------------ accounts

    async def async_accounts(self) -> list[dict[str, Any]]:
        """The accounts at music services, with the name Music Assistant gives them and their owner."""
        if self.backend is not None:
            try:
                names = await self.backend.account_names()
            except (BackendError, MAConnectionError, MAError) as err:
                _LOGGER.debug("Could not read the account names: %s", err)
            else:
                await self.hass.async_add_executor_job(self.library.name_accounts, names)
        accounts = await self.hass.async_add_executor_job(self.library.accounts)
        profiles = {entry["id"]: entry["name"] for entry in self.profiles}
        return [{**entry, "profile_name": profiles.get(entry["profile_id"], "")} for entry in accounts]

    async def async_assign_account(self, account: str, profile: int | None, actor: Actor) -> None:
        """Give an account to a profile; None gives it to the main profile. The libraries follow."""
        if profile is not None and self.find_profile(profile) is None:
            raise MixtapeError("unknown_profile")
        try:
            changed = await self.hass.async_add_executor_job(self.library.assign_account, account, profile, actor)
        except KeyError as err:
            raise MixtapeError("unknown_account") from err
        if changed:
            await self._async_refresh_stats()
            async_dispatcher_send(self.hass, self.signal)

    async def async_library_mode(self, profile: int | None = None) -> dict[str, Any]:
        """Who leads a profile's library, what switching would move, and how each account is compared.

        Each account also says whether Music Assistant takes whole albums or playlists into it: then its
        library holds songs nobody added, and Mixtape cannot tell them apart.
        """
        state = await self.hass.async_add_executor_job(self.library.mode_state, profile)
        backend = self.backend
        for account in state["accounts"]:
            account["imports"] = await backend.import_settings(account["id"]) if backend is not None else None
        return state

    async def async_align_accounts(self, actor: Actor) -> int:
        """Take out at Music Assistant what the accounts of a Mixtape-led library hold beyond it.

        Music Assistant cannot remove from every service (Apple Music among them): what is really in such an
        account comes back with its next sync. What it took in by itself (whole albums) stays out.
        """
        try:
            queued = await self.hass.async_add_executor_job(self.library.align_accounts, actor.profile_id)
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        if queued:
            self._kick_pushes()
        if await self.hass.async_add_executor_job(self.library.aligns_backend, actor.profile_id):
            self._background(self._async_align_catalog(actor.profile_id))
        async_dispatcher_send(self.hass, self.signal)
        return queued

    async def _async_align_catalog(self, profile: int | None) -> None:
        """Take out at Music Assistant the albums and artists no song of the library belongs to.

        Album artists of kept albums stay: removing an artist takes its albums along at Music Assistant.
        What the service really holds comes back with Music Assistant's next sync.
        """
        backend = self.backend
        if backend is None:
            return
        albums_kept, artists_kept = await self.hass.async_add_executor_job(self.library.kept_names, profile)
        drop_albums: list[str] = []
        drop_artists: list[str] = []
        try:
            async for page in backend.library_albums():
                for album in page:
                    if album_key(album.title) in albums_kept:
                        artists_kept.update(artist_key([name]) for name in album.artists)
                    else:
                        drop_albums.append(album.item_id)
            offset = 0
            while True:
                page = await backend.browse("artist", search=None, favorite=None, limit=500, offset=offset)
                drop_artists.extend(entry.item_id for entry in page if artist_key([entry.title]) not in artists_kept)
                if len(page) < 500:
                    break
                offset += 500
        except BackendError as err:
            _LOGGER.warning("Could not read Music Assistant's albums and artists to align them: %s", err)
            return
        removed = 0
        for media_type, items in (("album", drop_albums), ("artist", drop_artists)):
            for item_id in items:
                if self._stopping:
                    return
                try:
                    await backend.remove_from_library(media_type, item_id)
                    removed += 1
                except BackendError as err:
                    _LOGGER.debug("Music Assistant kept %s %s: %s", media_type, item_id, err)
        _LOGGER.info(
            "Aligned Music Assistant: %s of %s albums and artists without a song in the library removed",
            removed,
            len(drop_albums) + len(drop_artists),
        )

    async def async_left_at_services(self, profile: int | None = None) -> list[dict[str, Any]]:
        return await self.hass.async_add_executor_job(self.library.left_at_services, profile)

    @callback
    def _kick_pushes(self) -> None:
        """Pass on what Music Assistant must still be told, beside everything else and by one worker.

        Music Assistant looks up a song's metadata before it answers that it added it, often for half a minute
        or more: after a big import that takes hours. Comparisons, events and plays never wait for it.
        """
        if self._stopping:
            return
        if self._push_task is not None and not self._push_task.done():
            self._push_again = True
            return
        self._push_again = False
        self._push_task = self.entry.async_create_background_task(
            self.hass, self._async_push_worker(), "cloudless_mixtape_pushes"
        )

    async def _async_push_worker(self) -> None:
        while True:
            await self._async_flush_all_pushes()
            if self._stopping or not self._push_again:
                return
            self._push_again = False

    async def _async_flush_all_pushes(self) -> None:
        """Pass on every queued change, batch after batch, until nothing goes through any more."""
        while not self._stopping and await self._async_flush_pushes():
            async_dispatcher_send(self.hass, self.signal)
        async_dispatcher_send(self.hass, self.signal)

    async def async_switch_mode(
        self,
        mode: str,
        actor: Actor,
        how: str,
        only_mixtape: str,
        only_backend: str,
        share: str | None = None,
        share_profiles: list[int] | None = None,
    ) -> dict[str, Any]:
        """Hand a profile's library to Mixtape or give it back to Music Assistant.

        Taking over is when sharing starts to matter, so the person says then whether others go on
        playing from the profile's accounts: everyone (as before), some, or nobody.
        """
        try:
            result = await self.hass.async_add_executor_job(
                self.library.switch_mode, actor.profile_id, mode, how, only_mixtape, only_backend, actor
            )
            if mode == MODE_MIXTAPE and share is not None and result.get("changed"):

                def apply_sharing() -> None:
                    for account in self.library.accounts_of(actor.profile_id):
                        self.library.set_account_sharing(
                            account, share == "everyone", (share_profiles or []) if share == "some" else [], actor
                        )

                await self.hass.async_add_executor_job(apply_sharing)
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        except KeyError as err:
            raise MixtapeError("unknown_profile") from err
        await self._async_refresh_settings()
        self._kick_pushes()
        await self._async_refresh_songs()
        await self._async_refresh_stats()
        return result

    async def async_set_account_sync(
        self, account: str, direction: str | None, on_removed: str | None, actor: Actor, admin: bool
    ) -> None:
        """How an account is compared with a Mixtape-led library. Its owner or an admin decides."""
        accounts = await self.hass.async_add_executor_job(self.library.accounts)
        entry = next((item for item in accounts if item["id"] == account), None)
        if entry is None:
            raise MixtapeError("unknown_account")
        if not admin and entry["profile_id"] != (actor.profile_id or self.main_profile):
            raise MixtapeError("not_owner")
        try:
            await self.hass.async_add_executor_job(self.library.set_account_sync, account, direction, on_removed, actor)
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        async_dispatcher_send(self.hass, self.signal)

    async def async_sources(self, profile: int | None = None) -> dict[str, Any]:
        """The order of services a profile plays from, the accounts it may use, and with whom its own are shared."""
        return await self.hass.async_add_executor_job(self.library.source_settings, profile)

    async def async_set_source_order(self, providers: list[str] | None, actor: Actor) -> None:
        await self.hass.async_add_executor_job(self.library.set_source_order, actor.profile_id, providers)
        async_dispatcher_send(self.hass, self.signal)

    async def async_share_account(
        self, account: str, everyone: bool, profiles: list[int], actor: Actor, admin: bool
    ) -> None:
        """Let other profiles play from an account. Its owner or an admin decides."""
        accounts = await self.hass.async_add_executor_job(self.library.accounts)
        entry = next((item for item in accounts if item["id"] == account), None)
        if entry is None:
            raise MixtapeError("unknown_account")
        if not admin and entry["profile_id"] != (actor.profile_id or self.main_profile):
            raise MixtapeError("not_owner")
        try:
            await self.hass.async_add_executor_job(self.library.set_account_sharing, account, everyone, profiles, actor)
        except KeyError as err:
            raise MixtapeError("unknown_profile") from err
        async_dispatcher_send(self.hass, self.signal)

    async def async_unavailable(
        self, provider: str | None, limit: int, offset: int, profile: int | None = None
    ) -> dict[str, Any]:
        """Songs of a profile's library that cannot play, or that one service does not have."""
        return await self.hass.async_add_executor_job(
            lambda: self.library.unavailable(profile, provider, limit, offset)
        )

    async def async_add_to_library(self, uri: str, actor: Actor | None = None) -> str | None:
        """Take an item into a library. Returns its library URI, if the backend tells it.

        The main profile's library is the backend's, at the provider too. Other profiles keep theirs in Mixtape.
        """
        if not self._backend_leads(actor.profile_id if actor is not None else None):
            await self._async_own_library(uri, True, actor or Actor(self.main_profile))
            return uri
        added = await self._async_backend_add(uri)
        await self._async_record_library(actor, uri, True)
        return added

    async def _async_backend_add(self, uri: str) -> str | None:
        try:
            return await self._browse_backend().add_to_library(uri)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err

    async def _async_own_library(self, uri: str, in_library: bool, actor: Actor) -> list[int]:
        """Put a track or a whole album into a profile's own library, or take it out. Returns the songs that moved."""
        provider, media_type, item_id = split_uri(uri)
        if provider == OWN_PROVIDER:
            song_ids = await self.hass.async_add_executor_job(self.library.songs_of, uri, actor.profile_id)
            label = ""
            if not song_ids:
                raise MixtapeError("unknown_song")
        elif media_type == "track":
            song_ids, label = [await self._async_own_song(uri)], ""
        elif media_type == "album":
            try:
                tracks = (await self._browse_backend().children("album", item_id, provider)).get("tracks", [])
            except BackendError as err:
                raise MixtapeError("backend_failed", str(err)) from err
            if not tracks:
                raise MixtapeError("unknown_song")
            known = await self.async_lookup([entry.uri for entry in tracks])
            song_ids = [
                known[entry.uri]["song_id"] if entry.uri in known else await self._async_own_song(entry.uri)
                for entry in tracks
            ]
            named = next((entry for entry in tracks if entry.album), None)
            label = _album_label(named) if named is not None else uri
        else:
            raise MixtapeError("unsupported")
        moved = await self.hass.async_add_executor_job(
            self.library.set_many_in_library, song_ids, in_library, actor, label
        )
        await self._async_library_pushes(actor, moved, in_library)
        await self._async_refresh_songs()
        return moved

    async def _async_library_pushes(self, actor: Actor, song_ids: list[int], in_library: bool) -> None:
        """A Mixtape-led library changed: tell the accounts it is compared with both ways or mirrored."""
        if not song_ids:
            return
        pid = actor.profile_id or self.main_profile
        if await self.hass.async_add_executor_job(self.library.library_pushes, pid, song_ids, in_library):
            self._kick_pushes()

    async def _async_own_song(self, uri: str) -> int:
        """The song behind a track URI; a track Mixtape does not know yet is asked for and noted."""
        if split_uri(uri)[1] != "track":
            raise MixtapeError("unsupported")
        song_id = await self.hass.async_add_executor_job(self.library.song_for_uri, uri)
        if song_id is not None:
            return song_id
        try:
            track = await self._browse_backend().track(uri)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        song_id = await self.hass.async_add_executor_job(self.library.song_for_track, track, True) if track else None
        if song_id is None:
            raise MixtapeError("unknown_song")
        return song_id

    async def _async_record_library(
        self, actor: Actor | None, uri: str, in_library: bool, restore: str | None = None
    ) -> None:
        """Note in the change log what went into the main library or out of it at the backend.

        A removal keeps the address that takes the item in again.
        """
        song_id = await self.hass.async_add_executor_job(self.library.song_for_uri, uri)
        song = await self.hass.async_add_executor_job(self.library.get_song, song_id) if song_id else None
        label = f"{song['artists'][0]} – {song['title']}" if song and song["artists"] else (song or {}).get("title", "")
        await self.hass.async_add_executor_job(
            self.library.record,
            actor or Actor(self.main_profile),
            CHANGE_LIBRARY,
            f"song:{song_id}" if song_id else uri,
            label or uri,
            {"in_library": not in_library, "uri": uri},
            {"in_library": in_library, "uri": uri, **({"restore": restore} if restore else {})},
        )

    async def async_remove_from_library(self, uri: str, actor: Actor | None = None) -> str | None:
        """Take a track or an album out of a library; the main profile's at the provider too.

        Mixtape keeps the songs with their ratings, as with everything that leaves a library.
        Returns the URI to take it into the library again.
        """
        if not self._backend_leads(actor.profile_id if actor is not None else None):
            moved = await self._async_own_library(uri, False, actor or Actor(self.main_profile))
            # Exactly these songs come back with an undo
            return own_uri("songs", ",".join(map(str, moved)))
        restore, library_uri = await self._async_backend_remove(uri)
        await self._async_record_library(actor, library_uri, False, restore)
        return restore

    async def _async_backend_remove(self, uri: str) -> tuple[str | None, str]:
        """Take a track or an album out of the backend's library. Returns the way back and its library URI."""
        backend = self._browse_backend()
        provider, media_type, item_id = split_uri(uri)
        if media_type not in ("track", "album"):
            raise MixtapeError("unsupported")
        if provider != "library":
            item_id = ""
            if media_type == "track":
                song = (await self.async_lookup([uri])).get(uri)
                if song and song["in_library"]:
                    ids = await self.hass.async_add_executor_job(self.library.library_item_ids, song["song_id"])
                    item_id = ids[0] if ids else ""
            if not item_id:
                raise MixtapeError("not_in_library")
        library_uri = f"library://{media_type}/{item_id}"
        try:
            restore = await backend.provider_uri(library_uri)
            await backend.remove_from_library(media_type, item_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        return restore, library_uri if media_type == "track" else uri

    # ---------------------------------------------------------------------- tags

    async def async_tags(self, profile: int | None = None) -> list[dict[str, Any]]:
        return await self.hass.async_add_executor_job(self.library.tags, profile)

    async def async_save_tag(
        self,
        name: str,
        color: str,
        tag_id: int | None = None,
        actor: Actor | None = None,
        shared: bool | None = None,
        editable: bool | None = None,
    ) -> dict[str, Any]:
        """Create a tag, or rename it, give it another colour, or share it with every profile."""
        actor = actor or Actor(self.main_profile)
        try:
            tag = await self.hass.async_add_executor_job(
                self.library.save_tag, name, color, tag_id, actor, shared, editable
            )
        except KeyError as err:
            raise MixtapeError("unknown_tag") from err
        except PermissionError as err:
            raise MixtapeError("not_owner") from err
        except ValueError as err:
            raise MixtapeError("tag_exists" if str(err) == "tag_exists" else "invalid_name") from err
        await self._async_refresh_settings()
        return tag

    async def async_delete_tag(self, tag_id: int, actor: Actor | None = None) -> dict[str, Any]:
        actor = actor or Actor(self.main_profile)
        try:
            songs = await self.hass.async_add_executor_job(self.library.delete_tag, tag_id, actor)
        except KeyError as err:
            raise MixtapeError("unknown_tag") from err
        except PermissionError as err:
            raise MixtapeError("not_owner") from err
        await self._async_refresh_settings()
        await self._async_refresh_songs()
        return {"songs": songs}

    async def _async_song_ids(
        self, uris: list[str], song_ids: list[int], profile: int | None, create: bool
    ) -> list[int]:
        """The songs behind tracks, albums, playlists, artists and tags. With `create`, unknown tracks get an entry."""
        found = list(song_ids)
        for uri in uris:
            provider, media_type, item_id = split_uri(uri)
            if provider == OWN_PROVIDER:
                found.extend(await self.hass.async_add_executor_job(self.library.songs_of, uri, profile))
                continue
            if media_type == "track":
                tracks = [uri]
            elif media_type in ("album", "playlist", "artist"):
                try:
                    children = await self._browse_backend().children(media_type, item_id, provider)
                except BackendError as err:
                    raise MixtapeError("backend_failed", str(err)) from err
                tracks = [entry.uri for entry in children.get("tracks", []) if entry.uri]
            else:
                raise MixtapeError("unsupported")
            known = await self.async_lookup(tracks)
            for track in tracks:
                if track in known:
                    found.append(known[track]["song_id"])
                elif create:
                    found.append(await self._async_own_song(track))
                else:
                    found.append(-1)  # a song nobody tagged yet, counted all the same
        return list(dict.fromkeys(found))

    async def async_tag_state(self, uris: list[str], song_ids: list[int], profile: int | None = None) -> dict[str, Any]:
        """How many of some songs carry each tag, for a window that tags them all."""
        ids = await self._async_song_ids(uris, song_ids, profile, create=False)
        state = await self.hass.async_add_executor_job(
            self.library.tag_state, [song_id for song_id in ids if song_id >= 0], profile
        )
        return {"songs": len(ids), "tags": {str(tag): count for tag, count in state["tags"].items()}}

    async def async_set_tags(
        self, uris: list[str], song_ids: list[int], add: list[int], remove: list[int], actor: Actor | None = None
    ) -> dict[str, Any]:
        """Put tags on songs and take others off: tracks, or all songs of albums, playlists and artists."""
        actor = actor or Actor(self.main_profile)
        ids = await self._async_song_ids(uris, song_ids, actor.profile_id, create=True)
        label = ""
        if len(uris) == 1 and not song_ids and split_uri(uris[0])[1] != "track":
            label = await self._async_label_of(uris[0])
        try:
            changed = await self.hass.async_add_executor_job(self.library.set_tags, ids, add, remove, actor, label)
        except KeyError as err:
            raise MixtapeError("unknown_tag" if "tag" in str(err) else "unknown_song") from err
        await self._async_refresh_settings()
        await self._async_refresh_songs()
        return {"songs": len(ids), "changed": changed}

    async def _async_label_of(self, uri: str) -> str:
        """The name of an album, playlist or artist, for the change log."""
        provider, media_type, _ = split_uri(uri)
        if provider == OWN_PROVIDER:
            return ""
        with contextlib.suppress(BackendError):
            item = await self._browse_backend().item(uri)
            if item is not None:
                artists = ", ".join(item.artists[:1])
                return f"{artists} – {item.title}" if artists and media_type == "album" else item.title
        return ""

    # ------------------------------------------------------------- former songs

    async def async_former(
        self,
        profile: int | None = None,
        sort: str = FORMER_SORT_REMOVED,
        which: str = FORMER_ALL,
        search: str | None = None,
        rated: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> dict[str, Any]:
        return await self.hass.async_add_executor_job(
            lambda: self.library.former(profile, sort, which, search, rated, limit, offset)
        )

    async def async_former_restore(self, song_ids: list[int], actor: Actor | None = None) -> dict[str, Any]:
        """Take former songs into the library again: the main profile's at the backend, others in Mixtape."""
        actor = actor or Actor(self.main_profile)
        if not self._backend_leads(actor.profile_id):
            moved = await self.hass.async_add_executor_job(self.library.set_many_in_library, song_ids, True, actor, "")
            await self._async_library_pushes(actor, moved, True)
            await self._async_refresh_songs()
            return {"restored": len(moved), "failed": []}
        by_song = dict(zip(song_ids, await self._async_uris_by_song(song_ids), strict=True))
        restored, failed = 0, []
        for song_id in song_ids:
            uri = by_song.get(song_id)
            if not uri or uri.startswith("library://"):
                failed.append(song_id)
                continue
            try:
                await self._async_backend_add(uri)
            except MixtapeError:
                failed.append(song_id)
                continue
            await self._async_record_library(actor, uri, True)
            restored += 1
        # Music Assistant reports the new library entries itself, like any other addition
        return {"restored": restored, "failed": failed}

    async def _async_uris_by_song(self, song_ids: list[int]) -> list[str | None]:
        def read() -> list[str | None]:
            return [next(iter(self.library.play_uris([song_id])), None) for song_id in song_ids]

        return await self.hass.async_add_executor_job(read)

    async def async_former_delete(
        self,
        song_ids: list[int] | None,
        removed_days: int | None,
        preview: bool,
        actor: Actor | None = None,
        which: str = FORMER_ALL,
    ) -> dict[str, int]:
        """Forget former songs for good: some, all of a filter, or those removed more than some days ago."""
        actor = actor or Actor(self.main_profile)
        if song_ids is None:
            song_ids = await self.hass.async_add_executor_job(
                self.library.former_ids, actor.profile_id, removed_days or 0, which
            )
        result = await self.hass.async_add_executor_job(self.library.purge, song_ids, actor, preview)
        if not preview and result["songs"]:
            await self._async_refresh_songs()
            await self._async_refresh_stats()
        return result

    # ---------------------------------------------------------- followed artists

    async def async_follows(self, profile: int | None = None) -> dict[str, Any]:
        pid = profile or self.main_profile
        artists = await self.hass.async_add_executor_job(self.library.follows, pid)
        auto = await self.hass.async_add_executor_job(self.library.get_profile_setting, pid, SETTING_FOLLOW_AUTO, 0)
        rating = await self.hass.async_add_executor_job(
            self.library.get_profile_setting, pid, SETTING_FOLLOW_AUTO_RATING, 0
        )
        checked = await self.hass.async_add_executor_job(self.library.get_setting, SETTING_FOLLOW_CHECKED, None)
        return {
            "artists": artists,
            "auto_min": auto or 0,
            "auto_rating": rating if rating in FOLLOW_RATING_CHOICES else 0,
            "checked_at": checked,
        }

    async def async_follow(self, uri: str, name: str | None = None, actor: Actor | None = None) -> dict[str, Any]:
        """Follow an artist from the library or a provider. Its releases are looked at once."""
        actor = actor or Actor(self.main_profile)
        pid = actor.profile_id or self.main_profile
        source, found_name, image, albums = await self._async_artist_source(uri, name, pid)
        entry = await self.hass.async_add_executor_job(
            lambda: self.library.follow(found_name, source, uri, image, False, pid)
        )
        await self.hass.async_add_executor_job(self.library.record_releases, source, albums, datetime.now(UTC).year)
        self._discover.pop(pid, None)
        return await self._async_follow_entry(pid, entry["id"]) if entry else entry

    async def _async_follow_entry(self, profile: int, follow_id: int) -> dict[str, Any]:
        follows = await self.hass.async_add_executor_job(self.library.follows, profile)
        return next((entry for entry in follows if entry["id"] == follow_id), {})

    async def async_unfollow(self, follow_id: int, actor: Actor | None = None) -> None:
        actor = actor or Actor(self.main_profile)
        try:
            await self.hass.async_add_executor_job(self.library.unfollow, follow_id, actor.profile_id)
        except KeyError as err:
            raise MixtapeError("unknown_follow") from err
        self._discover.pop(actor.profile_id or self.main_profile, None)

    async def async_follow_state(self, uri: str, name: str | None, profile: int | None = None) -> dict[str, Any]:
        found = await self.hass.async_add_executor_job(self.library.follow_state, uri, name or "", profile)
        return {"following": found is not None, **({"follow_id": found["id"]} if found else {})}

    async def async_follow_settings(
        self, auto_min: int | None = None, actor: Actor | None = None, auto_rating: int | None = None
    ) -> dict[str, Any]:
        """Following by itself: from how many liked songs of an artist, and whether hearts or stars count.

        Each part can be set alone; the answer holds what is set now.
        """
        actor = actor or Actor(self.main_profile)
        if (auto_min is not None and auto_min not in FOLLOW_AUTO_CHOICES) or (
            auto_rating is not None and auto_rating not in FOLLOW_RATING_CHOICES
        ):
            raise MixtapeError("unsupported")
        pid = actor.profile_id
        if auto_min is not None:
            await self.hass.async_add_executor_job(self.library.set_profile_setting, pid, SETTING_FOLLOW_AUTO, auto_min)
        if auto_rating is not None:
            await self.hass.async_add_executor_job(
                self.library.set_profile_setting, pid, SETTING_FOLLOW_AUTO_RATING, auto_rating
            )
        minimum = await self.hass.async_add_executor_job(self.library.get_profile_setting, pid, SETTING_FOLLOW_AUTO, 0)
        rating = await self.hass.async_add_executor_job(
            self.library.get_profile_setting, pid, SETTING_FOLLOW_AUTO_RATING, 0
        )
        if minimum:
            self._background(self.async_check_follows())
        return {"auto_min": minimum or 0, "auto_rating": rating if rating in FOLLOW_RATING_CHOICES else 0}

    async def _async_artist_source(
        self, uri: str, name: str | None, profile: int | None
    ) -> tuple[str, str, str | None, list[dict[str, Any]]]:
        """The address at a provider where an artist's releases are listed, with name, picture and releases."""
        backend = self._browse_backend()
        provider, media_type, _ = split_uri(uri)
        try:
            if provider == OWN_PROVIDER:
                # An artist of a library that lives in Mixtape: ask the backend through one of its songs
                song_ids = await self.hass.async_add_executor_job(self.library.songs_of, uri, profile)
                tracks = await self.hass.async_add_executor_job(self.library.play_uris, song_ids[:1])
                artists = await backend.track_artists(tracks[0]) if tracks else []
                if not artists:
                    raise MixtapeError("no_releases_source")
                uri = artists[0].uri
                provider, media_type, _ = split_uri(uri)
            elif media_type == "track":
                artists = await backend.track_artists(uri)
                if not artists:
                    raise MixtapeError("not_an_artist")
                uri = artists[0].uri
                provider, media_type, _ = split_uri(uri)
            if media_type != "artist":
                raise MixtapeError("not_an_artist")
            entry = await backend.item(uri)
            raw = await backend.raw_item(uri)
            candidates = [] if provider == "library" else [uri]
            for mapping in (raw or {}).get("provider_mappings") or []:
                domain, instance, item_id = (
                    mapping.get("provider_domain"),
                    mapping.get("provider_instance"),
                    mapping.get("item_id"),
                )
                if domain in ("library", "builtin") or not instance or not item_id:
                    continue
                candidates.append(f"{instance}://artist/{item_id}")
            for candidate in dict.fromkeys(candidates):
                with contextlib.suppress(BackendError):
                    albums = await backend.artist_albums(candidate)
                    if albums:
                        title = name or (entry.title if entry else "") or str((raw or {}).get("name") or "")
                        return candidate, title, entry.image if entry else None, albums
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        raise MixtapeError("no_releases_source")

    async def async_check_follows(self, due_only: bool = False) -> dict[str, int]:
        """Look for new releases of followed artists, follow artists with enough hearts, and tell people."""
        backend = self.backend
        if backend is None or self._stopping:
            return {"artists": 0, "new": 0}
        async with self._follow_lock:
            now = int(time.time())
            last = await self.hass.async_add_executor_job(self.library.get_setting, SETTING_FOLLOW_CHECKED, 0)
            if due_only and now - int(last or 0) < FOLLOW_DUE:
                return {"artists": 0, "new": 0}
            year = datetime.now(UTC).year
            for profile in [entry["id"] for entry in self.profiles]:
                minimum = await self.hass.async_add_executor_job(
                    self.library.get_profile_setting, profile, SETTING_FOLLOW_AUTO, 0
                )
                if not minimum:
                    continue
                rating = await self.hass.async_add_executor_job(
                    self.library.get_profile_setting, profile, SETTING_FOLLOW_AUTO_RATING, 0
                )
                liked = await self.hass.async_add_executor_job(
                    self.library.hearted_artists, profile, minimum, rating if rating in FOLLOW_RATING_CHOICES else None
                )
                for artist in liked[:20]:
                    try:
                        source, name, image, albums = await self._async_artist_source(
                            artist["uri"], artist["name"], profile
                        )
                    except MixtapeError as err:
                        _LOGGER.debug("Cannot follow %s: %s", artist["name"], err)
                        continue
                    await self.hass.async_add_executor_job(
                        lambda s=source, n=name, i=image, p=profile: self.library.follow(n, s, "", i, True, p)
                    )
                    await self.hass.async_add_executor_job(self.library.record_releases, source, albums, year)
            uris = await self.hass.async_add_executor_job(self.library.followed_artist_uris)
            fresh: list[dict[str, Any]] = []
            for uri in uris:
                try:
                    albums = await backend.artist_albums(uri)
                except BackendError as err:
                    _LOGGER.debug("No releases for %s: %s", uri, err)
                    continue
                fresh += await self.hass.async_add_executor_job(self.library.record_releases, uri, albums, year)
            await self.hass.async_add_executor_job(self.library.set_setting, SETTING_FOLLOW_CHECKED, now)
            for profile in [entry["id"] for entry in self.profiles]:
                await self._async_announce(profile, now)
            if fresh:
                self._discover.clear()
            return {"artists": len(uris), "new": len(fresh)}

    async def _async_announce(self, profile: int, now: int) -> None:
        """One notification per profile with the releases it was not told about yet."""
        told = await self.hass.async_add_executor_job(
            self.library.get_profile_setting, profile, SETTING_FOLLOW_TOLD, None
        )
        # Releases found from now on are told about; on the first look there are none yet anyway
        releases = await self.hass.async_add_executor_job(
            self.library.announced_since, profile, int(told) if told is not None else now - 1
        )
        if not releases:
            return
        german = (self.hass.config.language or "en").startswith("de")
        lines = "\n".join(
            f"- {release['artist']} – {release['name']}" + (f" ({release['year']})" if release.get("year") else "")
            for release in releases[:20]
        )
        several = len(self.profiles) > 1
        who = f" ({self.profile_name(profile)})" if several else ""
        title = f"Neu von deinen Künstlern{who}" if german else f"New from your artists{who}"
        hint = (
            "Zu finden in der Mixtape-Card unter Mediathek → Entdecken."
            if german
            else "Find them in the Mixtape card under Library → Discover."
        )
        # Told or not, these releases count as announced, so turning it on later brings no old news
        await self._async_tell(
            profile, "releases", title, f"{lines}\n\n{hint}", f"cloudless_mixtape_releases_{profile}"
        )
        newest = max(int(release["first_seen"]) for release in releases)
        await self.hass.async_add_executor_job(self.library.set_profile_setting, profile, SETTING_FOLLOW_TOLD, newest)

    # ------------------------------------------------------------------ discover

    def _discover_hidden(self, profile: int) -> list[str]:
        """The kinds of rows a profile chose not to see in Discover."""
        raw = self.library.get_profile_setting(profile, SETTING_DISCOVER_HIDDEN, [])
        return [family for family in DISCOVER_FAMILIES if isinstance(raw, list) and family in raw]

    async def async_discover_settings(
        self, hidden: list[str] | None = None, actor: Actor | None = None
    ) -> dict[str, Any]:
        """Which kinds of rows a profile sees in Discover; with a list, hide those. It shows at the next look."""
        actor = actor or Actor(self.main_profile)
        pid = actor.profile_id or self.main_profile
        if hidden is not None:
            chosen = [family for family in DISCOVER_FAMILIES if family in hidden]
            await self.hass.async_add_executor_job(
                self.library.set_profile_setting, pid, SETTING_DISCOVER_HIDDEN, chosen
            )
            # Rows left out before are built again when they come back
            self._discover.pop(pid, None)
        current = await self.hass.async_add_executor_job(self._discover_hidden, pid)
        return {"families": list(DISCOVER_FAMILIES), "hidden": current}

    async def async_discover(self, profile: int | None = None, refresh: bool = False) -> dict[str, Any]:
        """Suggestions for a profile: new releases of its artists, the provider's picks, similar artists, new songs.

        Kinds of rows the profile hid are neither asked for nor shown.
        """
        pid = profile or self.main_profile
        hidden = set(await self.hass.async_add_executor_job(self._discover_hidden, pid))
        result = await self._async_build_discover(pid, refresh, hidden)
        if not hidden:
            return result
        return {**result, "rows": [row for row in result["rows"] if row["id"].split(":", 1)[0] not in hidden]}

    async def _async_build_discover(self, pid: int, refresh: bool, hidden: set[str]) -> dict[str, Any]:
        """The rows of Discover, kept a while per profile."""
        cached = self._discover.get(pid)
        if cached and not refresh and time.time() - cached["built_at"] < DISCOVER_TTL:
            return cached
        async with self._discover_locks.setdefault(pid, asyncio.Lock()):
            cached = self._discover.get(pid)
            if cached and not refresh and time.time() - cached["built_at"] < DISCOVER_TTL:
                return cached
            rows: list[dict[str, Any]] = []
            releases = await self.hass.async_add_executor_job(self.library.new_releases, pid)
            if releases and "new_releases" not in hidden:
                rows.append(
                    {
                        "id": "new_releases",
                        "kind": "albums",
                        "title": "",
                        "source": "followed",
                        "items": [_release_entry(release) for release in releases[:40]],
                    }
                )
            if self._is_main_profile(pid) and "provider" not in hidden:
                rows += await self._async_provider_rows(pid)
            # The mix of new songs comes from the similar artists, so they are looked up for either
            if not {"similar", "fresh_tracks"} <= hidden:
                rows += await self._async_similar_rows(pid)
            with contextlib.suppress(MixtapeError):
                recent = await self.async_recent(12, pid) if "recent" not in hidden else []
                if recent:
                    rows.append(
                        {"id": "recent", "kind": "mixed", "title": "", "source": "music_assistant", "items": recent}
                    )
            result = {"rows": rows, "built_at": int(time.time())}
            # Rows that came out empty because the provider did not answer are tried again next time
            if rows:
                self._discover[pid] = result
            return result

    async def _async_provider_rows(self, profile: int) -> list[dict[str, Any]]:
        """The provider's own picks for its account, such as Apple Music's stations for you."""
        backend = self._browse_backend()
        try:
            listing = await asyncio.wait_for(backend.recommendations(), DISCOVER_CALL_TIMEOUT)
        except (BackendError, TimeoutError) as err:
            _LOGGER.debug("No recommendations: %s", err)
            return []
        rows = []
        for row in listing:
            provider = str(row.get("provider") or "")
            # Music Assistant's own rows come from the library and bring nothing new
            if not provider or provider in ("recommendations", "musicbrainz", "library", "builtin"):
                continue
            try:
                entries = await asyncio.wait_for(
                    backend.recommendation_items(provider, str(row.get("item_id"))), DISCOVER_CALL_TIMEOUT
                )
            except (BackendError, TimeoutError) as err:
                _LOGGER.debug("No items for %s: %s", row.get("name"), err)
                continue
            if not entries:
                continue
            kinds = {entry.media_type for entry in entries}
            rows.append(
                {
                    "id": f"provider:{provider}:{row.get('item_id')}",
                    "kind": f"{kinds.pop()}s" if len(kinds) == 1 else "mixed",
                    "title": str(row.get("name") or ""),
                    "source": provider.split("--")[0],
                    "items": await self._async_entries(entries[:30], profile),
                }
            )
        return rows

    async def _async_similar_rows(self, profile: int) -> list[dict[str, Any]]:
        """Artists like those a profile loves that it does not have yet, and their best songs."""
        backend = self._browse_backend()
        seeds = await self.hass.async_add_executor_job(self.library.taste_artists, profile, 10)
        if not seeds:
            return []
        known = await self.hass.async_add_executor_job(self.library.library_artist_keys, profile)
        chosen = random.sample(seeds, min(3, len(seeds)))

        async def similar(seed: dict[str, Any]) -> tuple[dict[str, Any], list[MediaEntry]]:
            artists = await asyncio.wait_for(backend.track_artists(seed["uri"]), DISCOVER_CALL_TIMEOUT)
            if not artists:
                return seed, []
            found = await asyncio.wait_for(backend.similar_artists(artists[0].uri, 15), DISCOVER_CALL_TIMEOUT)
            return seed, [artist for artist in found if follow_key(artist.title) not in known][:12]

        rows: list[dict[str, Any]] = []
        pool: list[MediaEntry] = []
        for outcome in await asyncio.gather(*(similar(seed) for seed in chosen), return_exceptions=True):
            if isinstance(outcome, BaseException):
                _LOGGER.debug("No similar artists: %s", outcome)
                continue
            seed, artists = outcome
            if not artists:
                continue
            rows.append(
                {
                    "id": f"similar:{seed['artist_key']}",
                    "kind": "artists",
                    "title": "",
                    "seed": seed["name"],
                    "source": "similar",
                    "items": await self._async_entries(artists, profile),
                }
            )
            pool.extend(artists[:4])
        fresh = await self._async_fresh_tracks(pool[:8], profile)
        if fresh:
            rows.append({"id": "fresh_tracks", "kind": "tracks", "title": "", "source": "similar", "items": fresh})
        return rows

    async def _async_fresh_tracks(self, artists: list[MediaEntry], profile: int) -> list[dict[str, Any]]:
        """Two of the best songs of each artist that the profile neither has nor rated low, mixed."""
        backend = self._browse_backend()
        found = await asyncio.gather(
            *(asyncio.wait_for(backend.artist_top_tracks(artist.uri, 6), DISCOVER_CALL_TIMEOUT) for artist in artists),
            return_exceptions=True,
        )
        picked: list[MediaEntry] = []
        for tracks in found:
            if isinstance(tracks, BaseException):
                continue
            known = await self.async_lookup([track.uri for track in tracks], profile)
            fitting = [
                track
                for track in tracks
                if not known.get(track.uri, {}).get("in_library")
                and (known.get(track.uri, {}).get("rating") or 100) >= 50
            ]
            picked.extend(fitting[:2])
        random.shuffle(picked)
        return await self._async_entries(picked[:16], profile)

    # ------------------------------------------------------------- player extras

    async def async_radio(
        self,
        queue_id: str,
        uri: str | None = None,
        mode: str = RADIO_NEXT,
        source: str = SOURCE_CATALOG,
        profile: int | None = None,
    ) -> list[str]:
        """More music like a track, by default like the one that plays.

        From the catalog come similar tracks and the best-known tracks of similar artists; from the
        library, the listener's songs of those artists. Artists take turns. The tracks play at once,
        next or at the end; nothing that waits is taken away, and a running Rotation goes on behind
        them. Returns the queue item ids of what came in, so it can be taken out again.
        """
        backend = self._queue_backend(queue_id)
        if uri is None:
            track = self.queues[queue_id].current_track
            if track is None or not track.uri:
                raise MixtapeError("no_song")
            uri = track.uri
        try:
            queue = await backend.queue(queue_id)
            items = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err

        # Each question may go unanswered; what does come in is enough
        similar: list[MediaEntry] = await _soft(backend.similar_tracks(uri, SIMILAR_LIMIT), [])
        artists: list[MediaEntry] = await _soft(backend.track_artists(uri), [])
        related: list[MediaEntry] = []
        if artists:
            related = await _soft(backend.similar_artists(artists[0].uri, SIMILAR_ARTISTS + 2), [])
        related = [artist for artist in related if artist.uri not in {seed.uri for seed in artists}]
        if source == SOURCE_LIBRARY:
            picks = await self._radio_from_library(uri, similar, [*artists, *related], profile)
        else:
            picks = await self._radio_from_catalog(backend, uri, similar, artists, related)
        if not picks:
            raise MixtapeError("no_similar")

        playing = queue is not None and queue.state in ("playing", "paused") and queue.current_index is not None
        if not playing:
            option = ENQUEUE_REPLACE
        else:
            option = {RADIO_PLAY: ENQUEUE_PLAY, RADIO_NEXT: ENQUEUE_NEXT}.get(mode, ENQUEUE_ADD)
        if option in (ENQUEUE_REPLACE, ENQUEUE_PLAY):
            await self._async_claim(queue_id, profile)
        before = {entry.item_id for entry in items}
        try:
            await backend.enqueue(queue_id, picks, option)
            after = await backend.queue_items(queue_id)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        return [entry.item_id for entry in after if entry.item_id not in before]

    async def _radio_from_catalog(
        self,
        backend: MusicBackend,
        uri: str,
        similar: list[MediaEntry],
        artists: list[MediaEntry],
        related: list[MediaEntry],
    ) -> list[str]:
        """Similar tracks, then the hits of similar artists and a few more of the song's own artist."""
        asks = [
            _soft(backend.artist_top_tracks(artist.uri, TOP_PER_ARTIST), []) for artist in related[:SIMILAR_ARTISTS]
        ]
        if artists:
            asks.append(_soft(backend.artist_top_tracks(artists[0].uri, SEED_ARTIST_TRACKS + 1), []))
        answers = await asyncio.gather(*asks)
        pool = list(similar)
        for index, tracks in enumerate(answers):
            own = artists and index == len(answers) - 1
            pool.extend(tracks[: SEED_ARTIST_TRACKS + 1] if own else tracks[:TOP_PER_ARTIST])
        known = await self.async_lookup([uri, *(entry.uri for entry in pool)])
        seed = known.get(uri, {}).get("song_id")
        chosen: list[MediaEntry] = []
        uris: set[str] = set()
        songs: set[int] = set()
        own_left = SEED_ARTIST_TRACKS
        own_name = artists[0].title.casefold() if artists else None
        for entry in pool:
            song = known.get(entry.uri)
            if entry.uri == uri or entry.uri in uris or (song and song["song_id"] == seed):
                continue
            if song:
                if song["song_id"] in songs:
                    continue
                songs.add(song["song_id"])
            if own_name and entry.artists and entry.artists[0].casefold() == own_name:
                if own_left <= 0:
                    continue
                own_left -= 1
            uris.add(entry.uri)
            chosen.append(entry)
        ordered = spread(chosen, lambda entry: entry.artists[0].casefold() if entry.artists else entry.uri)
        return [entry.uri for entry in ordered[:RADIO_LIMIT]]

    async def _radio_from_library(
        self, uri: str, similar: list[MediaEntry], artists: list[MediaEntry], profile: int | None = None
    ) -> list[str]:
        """The listener's own songs: similar tracks they have, and songs of the artists around the song."""
        known = await self.async_lookup([uri, *(entry.uri for entry in similar)], profile)
        seed = known.get(uri, {}).get("song_id")
        candidates = await self.hass.async_add_executor_job(self.library.candidates, profile)
        by_id = {candidate.song_id: candidate for candidate in candidates}
        chosen: list[Candidate] = []
        for entry in similar:
            song = known.get(entry.uri)
            if not song or not song["in_library"] or song["song_id"] == seed or song["song_id"] not in by_id:
                continue
            if by_id[song["song_id"]] not in chosen:
                chosen.append(by_id[song["song_id"]])
        exclude = {candidate.song_id for candidate in chosen} | ({seed} if seed is not None else set())
        names = [artist.title for artist in artists]
        chosen += library_picks(by_artists(candidates, names), RADIO_LIMIT - len(chosen), exclude=exclude)
        ordered = spread(chosen, lambda candidate: candidate.artist_key)
        return [candidate.uri for candidate in ordered[:RADIO_LIMIT]]

    async def async_sleep(self, queue_id: str, minutes: int) -> float | None:
        """Stop a player after some minutes. Zero clears the timer."""
        backend = self._queue_backend(queue_id)
        try:
            expires = await backend.set_sleep_timer(queue_id, minutes * 60)
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        self._set_sleep(queue_id, expires)
        return expires

    @callback
    def _set_sleep(self, queue_id: str, expires: float | None) -> None:
        if expires is None or expires <= time.time():
            self.sleep_until.pop(queue_id, None)
        else:
            self.sleep_until[queue_id] = expires
        async_dispatcher_send(self.hass, self.signal)

    async def async_set_lyrics_offset(self, queue_id: str, seconds: float) -> float:
        """Move the lyrics of a player later (positive) or earlier, for speakers that play late."""
        self._queue_backend(queue_id)
        seconds = round(max(-LYRICS_OFFSET_MAX, min(LYRICS_OFFSET_MAX, float(seconds))), 1)
        offsets = {**self.lyrics_offsets, queue_id: seconds}
        if not seconds:
            offsets.pop(queue_id)
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_LYRICS_OFFSETS, offsets)
        self.lyrics_offsets = offsets
        async_dispatcher_send(self.hass, self.signal)
        return seconds

    async def async_save_group(self, name: str, members: list[str], group_id: str | None = None) -> dict[str, Any]:
        """Keep a group of players under a name, or change one that is kept already."""
        before = next((entry for entry in self.saved_groups if entry["id"] == group_id), None) if group_id else None
        last_used = before["last_used"] if before else int(time.time())
        group = _clean_group(
            {"id": group_id or uuid.uuid4().hex[:10], "name": name, "members": members, "last_used": last_used}
        )
        if group is None:
            raise MixtapeError("bad_group")
        groups = [entry for entry in self.saved_groups if entry["id"] != group["id"]]
        position = next((i for i, entry in enumerate(self.saved_groups) if entry["id"] == group["id"]), len(groups))
        groups.insert(position, group)
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_SAVED_GROUPS, groups)
        self.saved_groups = groups
        await self.groups.async_saved_changed(before, group)
        async_dispatcher_send(self.hass, self.signal)
        return group

    async def async_use_group(self, group_id: str) -> None:
        """Note that a kept group plays together now; the last used come first."""
        if not any(entry["id"] == group_id for entry in self.saved_groups):
            raise MixtapeError("bad_group")
        now = int(time.time())
        groups = [dict(entry, last_used=now) if entry["id"] == group_id else entry for entry in self.saved_groups]
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_SAVED_GROUPS, groups)
        self.saved_groups = groups
        async_dispatcher_send(self.hass, self.signal)

    async def async_activate_group(self, group_id: str) -> str:
        """Bring a kept group together and hold it together. Returns its leader."""
        try:
            return await self.groups.async_activate(group_id)
        except KeyError as err:
            raise MixtapeError("bad_group") from err
        except LookupError as err:
            raise MixtapeError("group_unreachable") from err

    async def async_group_action(self, action: str, leader: str, member: str | None = None) -> None:
        """Keep the changes of an active group, reset it to the kept members, or bring a member back."""
        try:
            if action == "adopt":
                await self.groups.async_adopt(leader)
            elif action == "reset":
                await self.groups.async_reset(leader)
            elif action == "drop":
                await self.groups.async_drop(leader, member or "")
            else:
                await self.groups.async_rejoin(leader, member or "")
        except KeyError as err:
            raise MixtapeError("bad_group") from err

    async def async_delete_group(self, group_id: str) -> dict[str, Any] | None:
        """Forget a kept group. Returns it, so it can be taken back."""
        group = next((entry for entry in self.saved_groups if entry["id"] == group_id), None)
        if group is None:
            return None
        groups = [entry for entry in self.saved_groups if entry["id"] != group_id]
        await self.hass.async_add_executor_job(self.library.set_setting, SETTING_SAVED_GROUPS, groups)
        self.saved_groups = groups
        await self.groups.async_saved_deleted(group_id)
        async_dispatcher_send(self.hass, self.signal)
        return group

    async def async_lyrics(self, queue_id: str, online: bool) -> dict[str, Any]:
        """The lyrics of the song on a queue: from the backend, otherwise from LRCLIB if that is allowed."""
        backend = self._queue_backend(queue_id)
        track = self.queues[queue_id].current_track
        if track is None:
            raise MixtapeError("no_song")
        key = (track.uri or track.title, online)
        if key in self._lyrics:
            return self._lyrics[key]
        plain: str | None = None
        timed: str | None = None
        source: str | None = None
        slow = False
        if track.uri:
            try:
                # the backend may search its own sources for a long time
                async with asyncio.timeout(LYRICS_TIMEOUT):
                    plain, timed = await backend.track_lyrics(track.uri)
            except TimeoutError:
                slow = True
            except BackendError as err:
                _LOGGER.debug("No lyrics from the backend: %s", err)
        if plain or timed:
            source = "backend"
        elif online:
            plain, timed = await self._async_lrclib(track)
            source = "lrclib" if plain or timed else None
        lines = parse_lrc(timed) or parse_lrc(plain)
        result = {
            "uri": track.uri,
            "title": track.title,
            "synced": [[seconds, words] for seconds, words in lines] or None,
            "plain": strip_lrc(plain or timed) or None,
            "source": source,
        }
        if slow and source is None:
            return result  # the backend may still find something: ask again next time
        if len(self._lyrics) >= LYRICS_KEPT:
            self._lyrics.pop(next(iter(self._lyrics)))
        self._lyrics[key] = result
        return result

    async def _async_lrclib(self, track: BackendTrack) -> tuple[str | None, str | None]:
        """Ask LRCLIB, a free lyrics service. It gets title, artist, album and duration, nothing else."""
        if not track.title or not track.artists:
            return None, None
        params = {"track_name": track.title, "artist_name": track.artists[0]}
        if track.album:
            params["album_name"] = track.album
        if track.duration:
            params["duration"] = str(track.duration)
        try:
            async with async_get_clientsession(self.hass).get(
                LRCLIB_URL, params=params, headers={"User-Agent": LRCLIB_AGENT}, timeout=ClientTimeout(total=10)
            ) as response:
                if response.status != 200:
                    return None, None
                data = await response.json()
        except (ClientError, TimeoutError, ValueError) as err:
            _LOGGER.debug("LRCLIB did not answer: %s", err)
            return None, None
        if not isinstance(data, dict):
            return None, None
        return data.get("plainLyrics") or None, data.get("syncedLyrics") or None

    # ------------------------------------------------------------------- export

    @property
    def export_dir(self) -> Path:
        return Path(self.db.path).parent / EXPORT_DIR

    @property
    def import_dir(self) -> Path:
        return Path(self.db.path).parent / IMPORT_DIR

    # ------------------------------------------------------------------- import

    def _read_upload(
        self, upload: str, file_format: str | None, mapping: dict[str, str] | None, source_profile: str | None
    ) -> tuple[readers.ImportBatch, dict[str, Any]]:
        """Read the files of an upload in their format, found by itself unless given."""
        if not re.fullmatch(r"[0-9a-f]{32}", upload):
            raise MixtapeError("unknown_upload")
        folder = self.import_dir / upload
        if not folder.is_dir():
            raise MixtapeError("unknown_upload")
        files: list[tuple[str, bytes]] = []
        for path in sorted(folder.iterdir()):
            data = path.read_bytes()
            if path.suffix == ".gz":
                data = gzip.decompress(data)
                files.append((path.stem, data))
            elif path.suffix == ".zip":
                with zipfile.ZipFile(path) as archive:
                    for member in archive.namelist():
                        lowered = member.casefold()
                        if lowered.endswith((".json", ".jsonl", ".csv", ".xml", ".log", ".txt")) and (
                            "video" not in lowered
                        ):
                            files.append((member.rsplit("/", 1)[-1], archive.read(member)))
            else:
                files.append((path.name, data))
        if not files:
            raise MixtapeError("no_file")
        name, first = files[0]
        found = file_format or readers.detect(name, first)
        info: dict[str, Any] = {"format": found, "files": [n for n, _ in files]}
        try:
            if found == readers.FORMAT_OML:
                batch = readers.read_oml(first, source_profile)
                info["profiles"] = batch.profiles
            elif found == readers.FORMAT_ITUNES:
                batch = readers.read_itunes_xml(first)
            elif found == readers.FORMAT_SPOTIFY_HISTORY:
                batch = readers.read_spotify_history(
                    [data for n, data in files if n.casefold().endswith(".json") and b"ms_played" in data[:5000]]
                    or [first]
                )
            elif found == readers.FORMAT_LISTENBRAINZ:
                batch = readers.ImportBatch(readers.FORMAT_LISTENBRAINZ)
                for n, data in files:
                    if n.casefold().endswith((".json", ".jsonl")) and b"listened_at" in data[:5000]:
                        part = readers.read_listenbrainz(data)
                        batch.entries.update(part.entries)
                        batch.plays.extend(part.plays)
            elif found == readers.FORMAT_SCROBBLER_LOG:
                batch = readers.read_scrobbler_log(first)
            else:
                batch, csv_info = readers.read_csv(first, mapping)
                info.update(csv_info)
        except readers.ReaderError as err:
            raise MixtapeError("unreadable", str(err)) from err
        return batch, info

    async def async_import_preview(
        self,
        upload: str,
        actor: Actor,
        file_format: str | None = None,
        mapping: dict[str, str] | None = None,
        source_profile: str | None = None,
        rules: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """Read an upload and show what importing it would do; nothing changes yet."""
        batch, info = await self.hass.async_add_executor_job(
            self._read_upload, upload, file_format, mapping, source_profile
        )
        if info.get("needs_mapping"):
            return {"job_id": None, "info": info, "stats": None}
        name = ", ".join(info["files"])[:200]
        result = await self.hass.async_add_executor_job(importer.preview, self.library, batch, name, actor, rules)
        await self.hass.async_add_executor_job(self._forget_upload, upload)
        return {**result, "info": info}

    def _forget_upload(self, upload: str) -> None:
        shutil.rmtree(self.import_dir / upload, ignore_errors=True)

    async def async_import_apply(self, job_id: int, actor: Actor) -> dict[str, Any]:
        try:
            result = await self.hass.async_add_executor_job(importer.apply, self.library, job_id, actor)
        except KeyError as err:
            raise MixtapeError("unknown_job") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        await self._async_push(result.pop("pushes", []))
        await self._async_import_pushes(result, True)
        await self._async_after_import()
        if result["questions"]:
            # What the file had that the library does not know is looked for at the services
            self._background(self._async_import_search())
        return result

    async def _async_import_search(self) -> None:
        async with self._import_lock:
            found = await self._async_import_round()
        if found:
            await self._async_after_import()

    async def _async_import_round(self, limit: int | None = None) -> int:
        """Songs imports did not find: matched again with what the library knows now, then looked for in catalogs.

        Without `limit` it goes on until every such song was looked for once, as after an import; after a
        comparison only `limit` searches. Returns how many songs were found.
        """
        found = queued = 0
        try:
            settled = await self.hass.async_add_executor_job(importer.rematch, self.library)
            found += await self._async_settled(settled)
            queued += settled.get("queued", 0)
            backend = self.backend
            while backend is not None and not self._stopping:
                work = await self.hass.async_add_executor_job(
                    importer.search_work, self.library, limit or IMPORT_SEARCHES
                )
                for task in work:
                    if self._stopping:
                        return found
                    try:
                        tracks = await backend.catalog_search(task["query"], task["provider"], CATALOG_RESULTS)
                    except (BackendError, MAConnectionError, MAAuthError, MAError) as err:
                        _LOGGER.debug("Catalog search for %s stopped: %s", task["query"], err)
                        return found
                    track, sure = best_match(task, tracks, task["provider"], unnamed_version=True)
                    settled = await self.hass.async_add_executor_job(
                        importer.search_found, self.library, task, track, sure
                    )
                    found += await self._async_settled(settled)
                    queued += settled.get("queued", 0)
                    if limit is None:
                        await asyncio.sleep(IMPORT_PAUSE)
                if limit is not None or not work:
                    break
        except Exception:
            _LOGGER.exception("Unexpected error while looking for the songs of an import")
        finally:
            if queued:
                # Songs that went into a Mixtape-led library go on to its accounts
                self._kick_pushes()
        return found

    async def _async_settled(self, settled: dict[str, Any]) -> int:
        """Hearts of songs found for an import go to the backend; the card hears of new answers and questions."""
        await self._async_push(settled.get("pushes", []))
        if settled.get("found") or settled.get("asked"):
            await self._async_refresh_open_items()
            async_dispatcher_send(self.hass, self.signal)
        return int(settled.get("found") or 0)

    async def _async_import_pushes(self, result: dict[str, Any], in_library: bool) -> None:
        """What an import put into a Mixtape-led library, or took out again, goes to its accounts."""
        song_ids = result.pop("library", [])
        pid = result.pop("profile", None)
        if song_ids and await self.hass.async_add_executor_job(self.library.library_pushes, pid, song_ids, in_library):
            self._kick_pushes()
        result["into_library"] = len(song_ids)

    async def async_import_undo(self, job_id: int, actor: Actor) -> dict[str, Any]:
        try:
            result = await self.hass.async_add_executor_job(importer.undo, self.library, job_id, actor)
        except KeyError as err:
            raise MixtapeError("unknown_job") from err
        except ValueError as err:
            raise MixtapeError("invalid", str(err)) from err
        await self._async_push(result.pop("pushes", []))
        await self._async_import_pushes(result, False)
        await self._async_after_import()
        return result

    async def async_import_jobs(self, profile: int | None = None) -> list[dict[str, Any]]:
        return await self.hass.async_add_executor_job(importer.jobs, self.library, profile)

    async def async_import_discard(self, job_id: int) -> None:
        await self.hass.async_add_executor_job(importer.discard, self.library, job_id)

    async def _async_after_import(self) -> None:
        await self._async_refresh_open_items()
        await self._async_refresh_stats()
        await self._async_refresh_songs()
        async_dispatcher_send(self.hass, self.signal)

    async def async_export(
        self,
        file_format: str,
        profile: int | None = None,
        contents: dict[str, Any] | None = None,
        everyone: bool = False,
        packed: bool = False,
    ) -> dict[str, Any]:
        """Write a profile's library, or every profile's, into a file beside the database.

        Formats: oml (also "json"), csv (songs), csv_plays, jspf, m3u8, xspf (tags as playlists, in a zip).
        """
        if file_format == "json":
            file_format = EXPORT_OML
        if file_format not in EXPORT_FORMATS:
            raise MixtapeError("invalid", file_format)
        return await self.hass.async_add_executor_job(self._export, file_format, profile, contents, everyone, packed)

    def _export(
        self,
        file_format: str,
        profile: int | None,
        contents: dict[str, Any] | None,
        everyone: bool,
        packed: bool,
    ) -> dict[str, Any]:
        profile = profile or self.main_profile
        chosen = oml.normalize_contents(contents)
        if file_format == EXPORT_CSV_PLAYS:
            chosen = {**chosen, "plays": oml.PLAYS_ALL, "library": False}
        elif file_format in (EXPORT_CSV, *EXPORT_PLAYLISTS):
            chosen = {**chosen, "library": True, "tags": True}
        profiles = [p for p in self.library.profiles() if everyone or p["id"] == profile]
        with self.db.lock:
            document = oml.build(
                self.db.conn,
                profiles,
                chosen,
                generator=f"Cloudless Mixtape {self.frontend_version}".strip(),
                backend=self.library.backend,
            )
        folder = self.export_dir
        folder.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y-%m-%d_%H%M%S")
        base = f"mixtape_{stamp}_{'all' if everyone else f'p{profile}'}"
        omitted: list[str] = []
        if file_format == EXPORT_OML:
            data = json.dumps(document, ensure_ascii=False, indent=1).encode("utf-8")
            name = f"{base}{oml.EXTENSION}" + (".gz" if packed else "")
            (folder / name).write_bytes(gzip.compress(data) if packed else data)
        elif file_format in (EXPORT_CSV, EXPORT_CSV_PLAYS):
            text = oml.songs_csv(document) if file_format == EXPORT_CSV else oml.plays_csv(document)
            name = f"{base}.csv"
            (folder / name).write_text(text, encoding="utf-8-sig")
            if file_format == EXPORT_CSV:
                omitted = ["single_plays", "tag_details", "playlists", "presets", "profiles", "settings", "history"]
        else:
            name = f"{base}.zip"
            with zipfile.ZipFile(folder / name, "w", zipfile.ZIP_DEFLATED) as archive:
                for tag_name, items in oml.tag_playlists(document):
                    safe = re.sub(r"[^\w\- ]+", "_", tag_name).strip() or "tag"
                    if file_format == EXPORT_JSPF:
                        archive.writestr(
                            f"{safe}.jspf", json.dumps(oml.jspf(tag_name, items), ensure_ascii=False, indent=1)
                        )
                    elif file_format == EXPORT_M3U8:
                        archive.writestr(f"{safe}.m3u8", oml.m3u8(tag_name, items))
                    else:
                        archive.writestr(f"{safe}.xspf", oml.xspf(tag_name, items))
        path = folder / name
        return {
            "name": name,
            "path": str(path),
            "url": f"/api/cloudless_mixtape/export/{name}",
            "size": path.stat().st_size,
            "songs": len(document.get("items", [])),
            "plays": len(document.get("plays", [])),
            "omitted": omitted,
        }

    async def _async_queue_action(self, action: Coroutine[Any, Any, None]) -> None:
        try:
            await action
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err

    # ----------------------------------------------------------------- settings

    async def _async_refresh_settings(self) -> None:
        (
            self.profiles,
            self._user_profiles,
            self.profile_settings,
            self.profile_presets,
            self.profile_tags,
        ) = await self.hass.async_add_executor_job(self._read_settings)
        known = {entry["id"] for entry in self.profiles}
        for key, target in ((SETTING_PLAYER_PROFILES, "player_owners"), (SETTING_PLAYER_DEFAULTS, "player_defaults")):
            raw = await self.hass.async_add_executor_job(self.library.get_setting, key, {})
            setattr(
                self,
                target,
                {
                    str(queue): int(profile)
                    for queue, profile in (raw or {}).items()
                    if isinstance(profile, int) and profile in known
                },
            )
        offsets = await self.hass.async_add_executor_job(self.library.get_setting, SETTING_LYRICS_OFFSETS, {})
        self.lyrics_offsets = {
            str(key): float(value) for key, value in (offsets or {}).items() if isinstance(value, (int, float))
        }
        groups = await self.hass.async_add_executor_job(self.library.get_setting, SETTING_SAVED_GROUPS, [])
        self.saved_groups = [group for raw in groups or [] if (group := _clean_group(raw)) is not None]
        async_dispatcher_send(self.hass, self.signal)

    async def _async_frontend_version(self) -> str:
        """The hash in the address of the card that Home Assistant hands out, so a card can tell it is old."""
        url = self.hass.data.get(DATA_CARD_URL)
        if isinstance(url, str) and "?v=" in url:
            return url.rsplit("?v=", 1)[1]
        return await self.hass.async_add_executor_job(card_version)

    def _read_settings(
        self,
    ) -> tuple[
        list[dict[str, Any]],
        dict[str, int],
        dict[int, dict[str, Any]],
        dict[int, list[dict[str, Any]]],
        dict[int, list[dict[str, Any]]],
    ]:
        profiles = self.library.profiles()
        users = {user_id: entry["id"] for entry in profiles for user_id in entry["users"]}
        settings = {
            entry["id"]: {
                "rating_mode": self.library.rating_mode_for(entry["id"]),
                "favorite_threshold": self.library.threshold_for(entry["id"]),
                "half_stars": self.library.half_stars_for(entry["id"]),
                "grouping": self.library.grouping_for(entry["id"]),
                "library_mode": self.library.library_mode(entry["id"]),
                "card": self._card_prefs(entry["id"]),
            }
            for entry in profiles
        }
        presets = {entry["id"]: self.library.presets(entry["id"]) for entry in profiles}
        tags = {entry["id"]: self.library.tags(entry["id"]) for entry in profiles}
        return profiles, users, settings, presets, tags

    def _card_prefs(self, profile: int) -> dict[str, Any] | None:
        """How the card behaves for a profile; None until it stored anything, so a card can bring its own."""
        raw = self.library.get_profile_setting(profile, SETTING_CARD_PREFS, None)
        if not isinstance(raw, dict):
            return None
        return {key: value for key, value in raw.items() if _card_pref_valid(key, value)}

    async def async_set_card_prefs(self, changes: dict[str, Any], actor: Actor | None = None) -> dict[str, Any]:
        """Change how the card behaves for a profile, on every device. Only the parts given change."""
        actor = actor or Actor(self.main_profile)
        pid = actor.profile_id or self.main_profile

        def write() -> dict[str, Any]:
            merged = {**(self._card_prefs(pid) or {})}
            merged.update({key: value for key, value in changes.items() if _card_pref_valid(key, value)})
            self.library.set_profile_setting(pid, SETTING_CARD_PREFS, merged)
            return merged

        merged = await self.hass.async_add_executor_job(write)
        if pid in self.profile_settings:
            self.profile_settings[pid]["card"] = merged
        async_dispatcher_send(self.hass, self.signal)
        return merged

    def _seed_presets(self, profile: int) -> None:
        """A profile starts with a few presets, once."""
        if self.library.get_profile_setting(profile, SETTING_PRESETS_SEEDED):
            return
        language = "de" if (self.hass.config.language or "en").startswith("de") else "en"
        if not self.library.presets(profile):
            system = Actor(profile, None, ORIGIN_SYSTEM)
            for names, settings in DEFAULT_PRESETS:
                self.library.save_preset(names[language], normalize_settings(settings), None, system)
        self.library.set_profile_setting(profile, SETTING_PRESETS_SEEDED, True)

    def settings_of(self, profile: int) -> dict[str, Any]:
        return self.profile_settings.get(profile) or self.profile_settings.get(self.main_profile) or {}

    def presets_of(self, profile: int) -> list[dict[str, Any]]:
        return self.profile_presets.get(profile, [])

    def tags_of(self, profile: int) -> list[dict[str, Any]]:
        return self.profile_tags.get(profile, [])

    def find_tag(self, wanted: str | int, profile: int | None = None) -> dict[str, Any] | None:
        """A tag a profile can use, by id or by name; case and punctuation do not matter."""
        tags = self.tags_of(profile or self.main_profile)
        if isinstance(wanted, int) or str(wanted).strip().isdigit():
            return next((tag for tag in tags if tag["id"] == int(wanted)), None)
        spoken = _plain_name(str(wanted))
        return next((tag for tag in tags if _plain_name(tag["name"]) == spoken), None)

    async def async_play_tag(
        self, queue_id: str, wanted: str | int, shuffle: bool = True, profile: int | None = None
    ) -> dict[str, Any]:
        """Play the songs of a tag at once: in random order, or in the order of its list."""
        tag = self.find_tag(wanted, profile)
        if tag is None:
            raise MixtapeError("unknown_tag", str(wanted))
        await self.async_queue_add(queue_id, [own_uri("tag", str(tag["id"]))], "play", profile=profile, shuffle=shuffle)
        return tag

    async def async_rating_mode_changes(self, mode: str, threshold: int, profile: int | None = None) -> int:
        return await self.hass.async_add_executor_job(self.library.rating_mode_changes, mode, threshold, profile)

    async def async_set_rating_settings(
        self, mode: str, threshold: int, half_stars: bool, actor: Actor | None = None
    ) -> None:
        pushes = await self.hass.async_add_executor_job(
            self.library.set_rating_mode, mode, threshold, actor or Actor(self.main_profile), bool(half_stars)
        )
        await self._async_push(pushes)
        await self._async_refresh_settings()
        await self._async_refresh_songs()
        await self._async_refresh_stats()

    async def async_save_preset(
        self, name: str, settings: dict[str, Any], preset_id: int | None = None, actor: Actor | None = None
    ) -> int:
        saved = await self.hass.async_add_executor_job(
            self.library.save_preset,
            name.strip(),
            normalize_settings(settings),
            preset_id,
            actor or Actor(self.main_profile),
        )
        await self._async_refresh_settings()
        return saved

    async def async_delete_preset(self, preset_id: int, actor: Actor | None = None) -> None:
        await self.hass.async_add_executor_job(self.library.delete_preset, preset_id, actor or Actor(self.main_profile))
        await self._async_refresh_settings()

    # ----------------------------------------------------------------- rotation

    @callback
    def _rotation_changed(self, _queue_id: str) -> None:
        async_dispatcher_send(self.hass, self.signal)

    @callback
    def _process_rotation(self, queue_id: str) -> None:
        """Let Rotation look at a queue. Several changes in a row become one look."""
        if self.engine.session(queue_id) is None or queue_id in self._processing or self._stopping:
            return
        self._processing.add(queue_id)
        self._background(self._async_process_rotation(queue_id))

    async def _async_process_rotation(self, queue_id: str) -> None:
        await asyncio.sleep(PROCESS_DELAY)
        self._processing.discard(queue_id)
        await self.engine.process(queue_id)

    async def async_start_rotation(
        self,
        queue_id: str,
        preset: int | str | None = None,
        settings: dict[str, Any] | None = None,
        upcoming: str = UPCOMING_AUTO,
        profile: int | None = None,
    ) -> None:
        """Start Rotation for a profile, or change it while it runs.

        Without a profile it is the one the running Rotation draws for, else the player's.
        Without a preset and without settings, the queue takes what it used last, or the first preset.
        Settings given on top of a preset change single values of it. `upcoming` decides on a fresh start
        what happens to songs that already wait: auto, replace or keep.
        """
        if queue_id not in self.queues:
            raise MixtapeError("unknown_player")
        session = self.engine.session(queue_id)
        if profile is None:
            profile = session.profile_id if session and session.profile_id else self.player_profile(queue_id)
        presets = self.presets_of(profile)
        base: dict[str, Any] | None = None
        preset_id: int | None = None
        if preset is not None:
            found = await self.hass.async_add_executor_job(self.library.get_preset, preset, profile)
            if found is None:
                raise MixtapeError("unknown_preset")
            base, preset_id = found["settings"], found["id"]
        elif session is not None:
            base, preset_id = session.settings, session.preset_id
        elif settings is None:
            last = await self.engine.last_used(queue_id)
            if last:
                base, preset_id = last.get("settings"), last.get("preset_id")
            elif presets:
                base, preset_id = presets[0]["settings"], presets[0]["id"]
        if settings and preset is None:
            preset_id = None  # changed by hand: no longer the preset
        if preset_id is not None and not any(entry["id"] == preset_id for entry in presets):
            preset_id = None  # another profile's preset: the settings stay, the name does not
        try:
            self._stop_run(queue_id)
            await self.engine.start(queue_id, normalize_settings(settings, base), preset_id, upcoming, profile)
        except RotationError as err:
            raise MixtapeError("rotation_failed", str(err)) from err
        except BackendError as err:
            raise MixtapeError("backend_failed", str(err)) from err
        await self._async_claim(queue_id, profile)

    async def async_stop_rotation(self, queue_id: str) -> None:
        await self.engine.stop(queue_id)

    async def async_preview(self, settings: dict[str, Any], profile: int | None = None) -> dict[str, Any]:
        try:
            return await self.engine.preview(settings, profile)
        except RotationError as err:
            raise MixtapeError("rotation_failed", str(err)) from err

    async def async_explain(
        self, queue_id: str | None, song_id: int, settings: dict[str, Any] | None, profile: int | None = None
    ) -> dict[str, Any]:
        """Why a song comes up as often as it does, with the settings given or those running on a queue.

        A running Rotation answers for the profile it draws for.
        """
        session = self.engine.session(queue_id) if queue_id else None
        base = session.settings if session else None
        if settings is None and base is None:
            raise MixtapeError("rotation_not_running")
        if session is not None and session.profile_id:
            profile = session.profile_id
        try:
            found = await self.engine.explain(normalize_settings(settings, base), song_id, profile)
        except RotationError as err:
            raise MixtapeError("rotation_failed", str(err)) from err
        return found or {"song_id": song_id, "songs": 0, "excluded": True}

    async def async_statistics(self, profile: int | None = None) -> dict[str, Any]:
        return await self.hass.async_add_executor_job(self.library.statistics, 10, profile)

    async def async_genres(self, profile: int | None = None) -> list[str]:
        return await self.hass.async_add_executor_job(self.library.genres, profile)

    # ----------------------------------------------------------------- snapshot

    def player_state(self, queue_id: str, profile: int | None = None) -> dict[str, Any] | None:
        """A player as a profile sees it: the song with its own rating, and whom the player plays for."""
        queue = self.queues.get(queue_id)
        if queue is None:
            return None
        profile = profile or self.main_profile
        session = self.engine.session(queue_id)
        rotation_profile = (session.profile_id or self.main_profile) if session else None
        preset = next(
            (p for p in self.presets_of(rotation_profile or profile) if session and p["id"] == session.preset_id), None
        )
        owner = self.player_profile(queue_id)
        return {
            "player_id": queue_id,
            "entity_id": self.entity_for_queue(queue_id),
            "name": queue.name,
            "available": queue.available,
            "state": queue.state,
            "shuffle": queue.shuffle,
            "current_item_id": queue.current_item_id,
            "queue_revision": self.revisions.get(queue_id, 0),
            "sleep_until": expires if (expires := self.sleep_until.get(queue_id)) and expires > time.time() else None,
            "lyrics_offset": self.lyrics_offsets.get(queue_id, 0),
            "light_show": self.lights.brief(queue_id),
            "song": self.song_view(queue_id, profile),
            "profile": {"id": owner, "name": self.profile_name(owner)},
            "interrupted": self._interruption(queue_id, profile),
            "rotation": None
            if session is None
            else {
                "preset_id": session.preset_id,
                "preset": preset["name"] if preset else None,
                "settings": session.settings,
                "auto_items": list(session.auto_items),
                "profile_id": rotation_profile,
            },
        }

    def _interruption(self, queue_id: str, profile: int) -> dict[str, Any] | None:
        record = self.engine.interrupted(queue_id)
        if record is None or self.engine.session(queue_id) is not None:
            return None
        owner = record.get("profile_id") or self.main_profile
        preset = next((p for p in self.presets_of(owner) if p["id"] == record.get("preset_id")), None)
        return {
            "at": record.get("at"),
            "preset": preset["name"] if preset else None,
            "profile_id": owner,
            "undo": self.engine.can_undo(queue_id),
        }

    def snapshot(self, profile: int | None = None) -> dict[str, Any]:
        """Everything a player surface needs to draw itself, as a profile sees it."""
        profile = profile or self.main_profile
        return {
            "api_version": API_VERSION,
            "connected": self.connected,
            "backend": self.backend_view(),
            "frontend_version": self.frontend_version,
            "profile": {"id": profile, "name": self.profile_name(profile), "main": profile == self.main_profile},
            "settings": self.settings_of(profile),
            "presets": self.presets_of(profile),
            "tags": [
                {key: tag[key] for key in ("id", "name", "color", "shared", "own", "can_edit")}
                for tag in self.tags_of(profile)
            ],
            "token_expires": self.token_expires,
            "open_items": self.open_items_count,
            "saved_groups": self.saved_groups,
            "active_groups": self.groups.snapshot(),
            "players": [
                state for queue_id in self.queues if (state := self.player_state(queue_id, profile)) is not None
            ],
        }


def _clean_group(raw: Any) -> dict[str, Any] | None:
    """A kept group as it may be stored: a name, an id and at least two media players, each once."""
    if not isinstance(raw, dict):
        return None
    name = str(raw.get("name") or "").strip()[:GROUP_NAME_MAX]
    group_id = str(raw.get("id") or "").strip()
    members: list[str] = []
    for member in raw.get("members") or []:
        if isinstance(member, str) and member.startswith("media_player.") and member not in members:
            members.append(member)
    if not name or not group_id or len(members) < 2:
        return None
    last_used = raw.get("last_used")
    return {
        "id": group_id,
        "name": name,
        "members": members,
        "last_used": int(last_used) if isinstance(last_used, (int, float)) and last_used > 0 else 0,
    }


class MixtapeError(Exception):
    """Something the caller asked for cannot be done. `key` names the reason."""

    def __init__(self, key: str, detail: str | None = None) -> None:
        super().__init__(detail or key)
        self.key = key


async def _soft[T](action: Coroutine[Any, Any, T], fallback: T) -> T:
    """The answer of a question that may go unanswered, or the fallback."""
    try:
        async with asyncio.timeout(RADIO_CALL_TIMEOUT):
            return await action
    except (BackendError, TimeoutError) as err:
        _LOGGER.debug("No answer for More like this: %s", err)
        return fallback


def _plain_name(text: str) -> str:
    """A name as it may be spoken or typed: lower case, words only."""
    return " ".join("".join(ch if ch.isalnum() else " " for ch in text.casefold()).split())


def stars_to_rating(stars: float) -> int | None:
    """Stars up to 5, also halves, as a rating up to 100. Zero stars mean no rating."""
    rating = min(100, round(float(stars) * 2) * RATING_STEP // 2)
    return rating if rating > 0 else None


def playlist_name(preset: str) -> str:
    """The playlist of a preset. Music Assistant refuses names with path separators."""
    return PLAYLIST_PREFIX + preset.replace("/", "-").replace("\\", "-").replace("..", ".")


def _release_entry(release: dict[str, Any]) -> dict[str, Any]:
    """A release of a followed artist as an entry of a list."""
    provider, _, item_id = split_uri(release["uri"])
    return {
        "media_type": "album",
        "uri": release["uri"],
        "item_id": item_id,
        "provider": provider,
        "title": release["name"],
        "version": "",
        "artists": [release["artist"]],
        "album": "",
        "duration": 0,
        "year": release.get("year"),
        "owner": "",
        "image": release.get("image"),
        "favorite": False,
        "in_library": False,
        "album_type": release.get("album_type") or "",
        "first_seen": release.get("first_seen"),
    }


def _carried(before: list[tuple[str, bool]], after: list[tuple[str, str]]) -> list[str]:
    """The items of a moved queue that were Rotation's, matched by their songs from the end.

    `before` is the old queue as (uri, Rotation's), `after` the new one as (item id, uri). The player may
    have dropped songs that already played, so both are lined up from their ends.
    """
    found: list[str] = []
    for (uri, ours), (item_id, new_uri) in zip(reversed(before), reversed(after), strict=False):
        if uri != new_uri:
            break
        if ours:
            found.append(item_id)
    return found[::-1]


def _album_label(entry: MediaEntry) -> str:
    """How an album is named in the change log: its first artist and its title."""
    return f"{entry.artists[0]} – {entry.album}" if entry.artists else entry.album


def _track_key(track: BackendTrack | None) -> tuple[str, str] | None:
    return None if track is None else (track.uri, track.title)
