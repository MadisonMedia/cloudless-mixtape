"""Constants of Cloudless Mixtape."""

from __future__ import annotations

DOMAIN = "cloudless_mixtape"
NAME = "Cloudless Mixtape"

CONF_SYNC_INTERVAL = "sync_interval"  # minutes
DEFAULT_SYNC_INTERVAL = 60
CONF_PRESET_PLAYLISTS = "preset_playlists"  # write the presets into playlists of the backend
CONF_VOICE_COMMANDS = "voice_commands"  # install sentences for Assist
CONF_SIDEBAR = "sidebar"  # the large player as an entry in the sidebar
PANEL_URL = "cloudless-mixtape"
PLAYLIST_PREFIX = "Rotation · "
PLAYLIST_SIZE = 200
PLAYLIST_INTERVAL = 60  # minutes
DEFAULT_URL = "http://localhost:8095"

URL_STATIC = "/cloudless_mixtape_static"

DATABASE_DIR = DOMAIN
DATABASE_FILE = "mixtape.db"

# One signal for every change, the same for every config entry: a player surface keeps listening
# across a reload of the integration, when the manager behind it is a new one.
SIGNAL_UPDATE = f"{DOMAIN}_update"
SIGNAL_PLAYERS = f"{DOMAIN}_players_{{}}"

# Presets a new installation starts with: names by language, then the settings that differ from the defaults
DEFAULT_PRESETS: list[tuple[dict[str, str], dict[str, object]]] = [
    ({"de": "Ganze Mediathek", "en": "Whole library"}, {}),
    ({"de": "Neu & gut", "en": "New & good"}, {"steepness": 2.0, "rating_strength": 2.0}),
    ({"de": "Top 6 Monate", "en": "Top 6 months"}, {"added_last_months": 6, "steepness": 0.0, "rating_strength": 2.0}),
]

# The version of Mixtape's websocket interface for cards and apps. Raised when a command or a
# field changes in a way an older card or app would misread; additions alone do not raise it.
API_VERSION = 1
