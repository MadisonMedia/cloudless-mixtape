// What the card knows about Home Assistant and about Mixtape.

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

export interface SavedGroup {
  id: string;
  name: string;
  members: string[];
  /** When the group last played together (Unix seconds); the last used come first. */
  last_used?: number;
}

/** A kept group that Mixtape holds together right now. */
export interface ActiveGroup {
  leader: string;
  group_id: string;
  /** Who should be in it, also speakers that cannot be reached. */
  members: string[];
  /** Differences to the kept group, made by hand. */
  added: string[];
  removed: string[];
  /** Members that can be reached but play something else meanwhile. */
  waiting: string[];
}

export interface Hass {
  states: Record<string, HassEntity>;
  /** The registries the frontend keeps: entity → device and area, device → model and area, area names. */
  entities?: Record<string, { device_id?: string | null; area_id?: string | null }>;
  devices?: Record<string, { area_id?: string | null; model?: string | null; manufacturer?: string | null; name?: string | null }>;
  areas?: Record<string, { name: string }>;
  language: string;
  user?: { is_admin: boolean };
  connection: {
    subscribeMessage<T>(callback: (message: T) => void, message: Record<string, unknown>): Promise<() => void>;
  };
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  hassUrl(path?: string): string;
}

export type RatingMode = "heart" | "stars";

export interface RatingSettings {
  rating_mode: RatingMode;
  favorite_threshold: number;
  half_stars: boolean;
}

export interface MixSettings {
  rating_strength: number;
  date: "added" | "released";
  peak_days: number;
  steepness: number;
  curvature: number;
  unrated_stars: number;
  weight_favorite: number;
  weight_other: number;
  weight_new: number;
  added_since: string | null;
  added_last_months: number | null;
  released_from: string | null;
  released_to: string | null;
  min_rating: number | null;
  include_unrated: boolean;
  genres: string[];
  repeat_hours: number;
  repeat_tracks: number;
  artist_gap: number;
  only_unrated: boolean;
  playlist: { item_id: string; provider: string; name: string } | null;
  skip_learning: boolean;
}

export interface Song {
  song_id: number | null;
  uri: string;
  title: string;
  artists: string[];
  album: string;
  rating: number | null;
  favorite: boolean;
  in_library: boolean;
}

export interface Rotation {
  preset_id: number | null;
  preset: string | null;
  settings: MixSettings;
  auto_items: string[];
  /** The profile Rotation draws for: its library, ratings and plays. */
  profile_id?: number | null;
}

/** A person in Mixtape. The main profile's library and hearts are Music Assistant's. */
export interface ProfileRef {
  id: number;
  name: string;
  main?: boolean;
}

export interface ProfileInfo extends ProfileRef {
  main: boolean;
  /** Home Assistant users that act as this profile; only admins see them. */
  users?: { user_id: string; name: string }[];
  /** Players that play for this profile when nobody started what plays. */
  default_players?: string[];
}

/** An entry of the change log. */
export interface Change {
  id: number;
  at: number;
  user_id: string | null;
  user_name: string;
  profile_id: number | null;
  profile_name: string;
  origin: string;
  kind: string;
  subject: string;
  label: string;
  old: Record<string, any> | null;
  new: Record<string, any> | null;
  parent_id: number | null;
  undone_by: number | null;
  /** How many single changes it consists of. */
  parts: number;
}

/** What taking changes back did, or would do. */
export interface UndoResult {
  entries: number;
  steps: number;
  conflicts: { id: number; label: string; reason: string; current?: unknown }[];
  impossible: { id: number; label: string; reason: string }[];
  outside: number;
  failed: { action: string; error: string }[];
  group: number | null;
}

/** Somebody who can sign in to Home Assistant, with the profile they act as. */
export interface ProfileUser {
  user_id: string;
  name: string;
  admin: boolean;
  profile: number | null;
}

export interface PlayerState {
  player_id: string;
  entity_id: string | null;
  name: string;
  available: boolean;
  state: string;
  shuffle: boolean;
  current_item_id: string | null;
  queue_revision: number;
  sleep_until: number | null;
  song: Song | null;
  rotation: Rotation | null;
  /** Whom the player plays for: who started what plays there, otherwise its default. */
  profile?: ProfileRef;
  /** Seconds the lyrics run later than the player reports, for players that delay the sound. */
  lyrics_offset?: number;
}

export interface Preset {
  id: number;
  name: string;
  settings: MixSettings;
}

export interface Snapshot {
  connected: boolean;
  /** The version of the card the integration serves, as in the `?v=` of its address. */
  frontend_version?: string;
  /** The profile of who looks: ratings, presets and settings are its own. */
  profile?: ProfileRef & { main: boolean };
  settings: RatingSettings;
  presets: Preset[];
  saved_groups?: SavedGroup[];
  active_groups?: ActiveGroup[];
  players: PlayerState[];
}

export interface QueueItem {
  item_id: string;
  uri: string;
  title: string;
  artists: string[];
  album: string;
  duration: number;
  image: string | null;
  auto: boolean;
  song_id: number | null;
  rating: number | null;
  favorite: boolean;
  in_library: boolean;
}

export interface QueueData {
  player_id: string;
  current_item_id: string | null;
  total: number;
  items: QueueItem[];
}

export interface PreviewGroup {
  group: "month" | "months" | "years" | "decade";
  songs: number;
  interval_days: number;
}

export interface Preview {
  songs: number;
  plays_per_day: number;
  groups: PreviewGroup[];
}

export type Size = "auto" | "icon" | "mini" | "compact" | "medium" | "large";
export type Tier = Exclude<Size, "auto">;
export type Tab = "queue" | "library" | "devices" | "mix" | "stats" | "settings";

export type MediaType = "track" | "album" | "artist" | "playlist";

export interface MediaItem {
  media_type: MediaType;
  uri: string;
  item_id: string;
  provider: string;
  title: string;
  version: string;
  artists: string[];
  album: string;
  duration: number;
  year: number | null;
  owner: string;
  image: string | null;
  favorite: boolean;
  in_library: boolean;
  song_id?: number | null;
  rating?: number | null;
}

export interface MediaPage {
  items: MediaItem[];
  offset: number;
  more: boolean;
}

export type SearchResult = Record<MediaType, MediaItem[]>;

export interface CardConfig {
  type?: string;
  entity?: string;
  view_assist_sensor?: string;
  fallback_entity?: string;
  size?: Size;
  show_next?: boolean;
  show_volume?: boolean;
  swipe?: boolean;
  accent_from_cover?: boolean;
  lyrics_online?: boolean;
  pause_view?: "overlay" | "none";
  pause_delay?: number;
  effects?: "full" | "lite";
}

export interface Explain {
  song_id: number;
  songs: number;
  excluded?: boolean;
  rank?: number;
  share?: number;
  interval_days?: number | null;
  relative?: number;
  rating_factor?: number;
  age_factor?: number;
  skip_factor?: number | null;
  age_days?: number;
  rating?: number | null;
  favorite?: boolean;
  completed_plays?: number;
  skipped_plays?: number;
  date?: "added" | "released";
}

export interface Lyrics {
  uri: string;
  title: string;
  synced: [number, string][] | null;
  plain: string | null;
  source: "backend" | "lrclib" | null;
}

export interface StatSong {
  song_id: number;
  title: string;
  artists: string[];
  plays: number;
  last_played: number | null;
  rating: number | null;
  favorite: boolean;
}

export interface Statistics {
  songs: number;
  rated: number;
  favorites: number;
  plays: number;
  completed_plays: number;
  seconds: number;
  songs_heard: number;
  ratings: number[];
  days: number[];
  top_month: StatSong[];
  top_ever: StatSong[];
  forgotten: StatSong[];
}

export interface UnlinkedSong {
  id: number;
  title: string;
  artists: string[];
  album: string;
  duration: number;
  rating: number | null;
  favorite: boolean;
  added_at: number | null;
}

/** A song to rate in the rating window, from a list. */
export interface RatingItem {
  song_id: number | null;
  uri: string;
  title: string;
  artists: string[];
  image: string | null;
  rating: number | null;
  favorite: boolean;
}

/** A sheet that slides over the player: the menu and the pickers it opens. */
export type Sheet =
  | { kind: "menu" }
  | { kind: "sleep" }
  | { kind: "playlists"; uris: string[]; title: string }
  | { kind: "device"; uri: string; title: string }
  | { kind: "explain"; title: string; data: Explain | null }
  | { kind: "item"; item: MediaItem; queueItemId?: string }
  | { kind: "rate"; target: RatingItem }
  | { kind: "radio"; uri: string; title: string };
