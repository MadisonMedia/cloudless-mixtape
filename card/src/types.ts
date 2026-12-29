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

/**
 * What the Mixtape app adds to `hass` when the card runs inside it. Its presence alone switches the
 * card to the app mode; the card never guesses that from the surroundings.
 */
export interface MixtapeApp {
  /** The Sendspin id of the phone's own player; null until the player has started once. */
  sendspin_id: string | null;
  /** The phone's name, as Music Assistant shows it in the token's name. */
  device_name: string;
  /** Who is signed in, and where. */
  user: string | null;
  ha_url: string;
  /** Sign out: Mixtape and Home Assistant forget the phone's access. */
  sign_out(): Promise<void>;
  /** A speaker tapped in the phone's media controls: the card controls it. A new `seq` each tap. */
  control?: { entity_id: string; seq: number } | null;
  /** No connection to Home Assistant: what the card shows comes from the phone. */
  offline?: boolean;
  /** Changes made without a connection that Mixtape does not have yet. */
  pending?: number;
  /** Grows when data the phone kept turned out outdated: the open view loads anew. */
  fresh?: number;
  /** Minutes of music the phone keeps ahead to play alone without a network (the Puffer). */
  buffer_minutes?: number;
  /** Minutes of music in the phone's Vorrat right now; only while it plays alone. */
  stored_minutes?: number;
  /** Change the Puffer; the app keeps it. Missing in app versions without local playback. */
  set_buffer_minutes?(minutes: number): Promise<void>;
  /** Minutes the app stays connected while paused; 0: always. */
  pause_minutes?: number;
  /** Change how long the app stays connected while paused. Missing in older app versions. */
  set_pause_minutes?(minutes: number): Promise<void>;
  /** A picture of Home Assistant as an address the page may read (for the accent colour). Missing in older app versions. */
  image_src?(url: string): Promise<string>;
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
  /** A request to Home Assistant with the signed-in person's token, as the frontend offers it. */
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  /** The frontend's sign-in: its token, to send a file with progress. */
  auth?: { data: { access_token: string }; expired?: boolean; refreshAccessToken?(): Promise<void> };
  /** Only inside the Mixtape app. */
  mixtape_app?: MixtapeApp;
}

export type RatingMode = "heart" | "stars";

export interface RatingSettings {
  rating_mode: RatingMode;
  favorite_threshold: number;
  half_stars: boolean;
  /** Which versions of a song count as one title for the profile. */
  grouping?: Grouping;
  /** Who leads the profile's library. */
  library_mode?: LibraryMode;
  /** How the card behaves for the profile; null while it has stored nothing, absent from older integrations. */
  card?: Record<string, unknown> | null;
}

/** Who leads a profile's library: Music Assistant, or Mixtape itself. */
export type LibraryMode = "ma" | "mixtape";

/** How an account is compared with a library Mixtape leads: take from it, both ways, or make it look like Mixtape. */
/** How an account is compared; "catalog" is a folder of own files: found and played, never taken in. */
export type SyncDirection = "read" | "both" | "mirror" | "catalog";

/** What happens when a service drops a song: ask, remove it in Mixtape too, or put it back at the service. */
export type OnRemoved = "report" | "remove" | "readd";

/** An account of a profile and how it is compared; null is the default, `effective_…` what applies. */
export interface SyncAccount {
  id: string;
  provider: string;
  name: string;
  songs: number;
  direction: SyncDirection | null;
  /** The direction it has without a choice: the biggest account both ways, the others mirrored. */
  default_direction: SyncDirection;
  effective_direction: SyncDirection;
  on_removed: OnRemoved | null;
  effective_on_removed: OnRemoved;
  /** Songs the account holds that are not in the library. */
  extra?: number;
  /** Songs on their way out at Music Assistant. */
  removing?: number;
  /** Removed in Mixtape, but the service keeps them: Music Assistant cannot delete there. */
  left?: number;
  /** Whether a removal reaches the service; Apple Music keeps everything. */
  can_remove?: boolean;
  /** Whether Music Assistant takes whole albums or the tracks of playlists into the account; null if unknown. */
  imports?: { album_tracks: boolean; playlist_tracks: string[] } | null;
}

/** A song the library removed that an account still holds. */
export interface LeftSong {
  song_id: number;
  title: string;
  artists: string[];
  album: string;
  account: string;
  name: string;
  provider: string;
}

/** Who leads a profile's library, what switching would move, and its accounts. */
export interface LibraryModeState {
  mode: LibraryMode;
  can_switch: boolean;
  /** Songs in the library now. */
  songs: number;
  /** Songs at the profile's accounts. */
  at_accounts: number;
  /** In Mixtape's library, not at the accounts. */
  only_mixtape: number;
  /** At the accounts, not in Mixtape's library. */
  only_backend: number;
  /** Songs of a kept Mixtape library that can be resumed. */
  saved: number;
  /** Former songs from an old library or a kept Mixtape library, both together. */
  old: number;
  /** Former songs from the old library. */
  old_library: number;
  /** Former songs from a kept Mixtape library. */
  mixtape_library: number;
  /** Changes of this profile Music Assistant did not take, after all tries. */
  failed_pushes: number;
  accounts: SyncAccount[];
}

/** An account a profile may play from: its own, one shared with it, or one of a profile Music Assistant leads. */
export interface UsableAccount {
  id: string;
  provider: string;
  own: boolean;
  owner: number;
}

/** One of the profile's own accounts and with whom it is shared. */
export interface OwnAccount {
  id: string;
  provider: string;
  name: string;
  everyone: boolean;
  profiles: number[];
}

/** Where a profile's songs play from: the order of services, the usable accounts, and its own accounts' sharing. */
export interface SourceSettings {
  /** Provider domains, the first one that has a song plays it. */
  order: string[];
  custom_order: boolean;
  usable: UsableAccount[];
  own: OwnAccount[];
}

/** A song of the library that cannot play, or that one service lacks. */
export interface UnavailableSong {
  song_id: number;
  title: string;
  artists: string[];
  album: string;
  image: string | null;
  duration: number;
  /** The services that have it. */
  services: string[];
}

export interface UnavailablePage {
  items: UnavailableSong[];
  total: number;
  offset: number;
  more: boolean;
  /** Songs no usable account can play. */
  nowhere: number;
  /** Per usable service, how many songs of the library it lacks. */
  missing: Record<string, number>;
}

/** A song Rotation drew lately for a player that could not play and was passed over. */
export interface PassedOver {
  song_id: number;
  title: string;
  artists: string[];
  image: string | null;
  at: number;
}

/** Which versions of a song form one title: none, only edits and remasters, or all of them. */
export type Grouping = "none" | "edits" | "all";

export type VersionKind =
  | "original"
  | "remaster"
  | "edit"
  | "extended"
  | "remix"
  | "live"
  | "acoustic"
  | "instrumental"
  | "demo"
  | "language"
  | "other";

/** How a song stands among the versions of its title, as lists and the queue tell it. */
export interface VersionFields {
  /** Its title as the profile sees it; negative for a title of its own because the profile split it. */
  title_id?: number | null;
  version_kind?: VersionKind;
  /** The version in words, e.g. "2015 Remaster"; empty for an original. */
  version_label?: string;
  /** How many versions of its title are in the library, this one included. */
  versions?: number;
  /** The rating of the title, which versions without one of their own inherit. */
  title_rating?: number | null;
  /** Not to be played ("Don't play"). */
  blocked?: boolean;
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
  /** Only songs with these tags: with one of them, or with all of them. */
  tags: number[];
  tags_match: "any" | "all";
  /** No songs with any of these tags. */
  tags_without: number[];
}

/** A tag of a profile: a word of one's own for songs, with a colour. */
export interface Tag {
  id: number;
  name: string;
  color: string;
  /** Songs of the library that carry it, where the answer tells. */
  songs?: number;
  /** Given to all profiles: everybody may tag songs with it, and a mix with it plays every song that has it. */
  shared?: boolean;
  /** It belongs to the own profile; only then it can be renamed, recoloured, shared or deleted. */
  own?: boolean;
  /** Whose it is, for a shared tag of somebody else. */
  owner_name?: string;
  /** A shared tag everybody may rename and recolour. */
  editable?: boolean;
  /** Whether the own profile may rename and recolour it: its own, or shared and open. */
  can_edit?: boolean;
}

export interface Song extends VersionFields {
  song_id: number | null;
  uri: string;
  title: string;
  artists: string[];
  album: string;
  rating: number | null;
  favorite: boolean;
  in_library: boolean;
  tags?: number[];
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
  /** A Rotation that something else replaced the queue of: it can go on, or the old queue come back. */
  interrupted?: Interruption | null;
  /** The light show that goes with what plays here; missing before Mixtape knew any. */
  light_show?: { state: LightShowState; revision: number } | null;
}

export type LightShowState = "connecting" | "waiting" | "starting" | "running";

/** How the lights of an area move with the music. Shares are 0 to 100. */
export interface LightMode {
  id: string;
  /** Empty for those that come along. */
  name: string;
  max_stage: number;
  beats: number;
  bass: number;
  loudness: number;
  highs: number;
  bright_min: number;
  bright_max: number;
  colors: "cover" | "stage" | "palette" | "white";
  palette: string[];
  pulse: number;
  soft: number;
  unison: number;
  white: boolean;
  breath: boolean;
  peaks: boolean;
  own: boolean;
  /** One that comes along, with changed values. */
  changed: boolean;
}

export interface LightArea {
  key: string;
  name: string;
  kind: "room" | "group" | "own";
  lamps: string[];
  hidden: boolean;
  /** The mode it starts with. */
  mode: string;
  /** Milliseconds its lights are ahead. */
  offset: number;
}

export interface LightLamp {
  id: string;
  name: string;
  /** Whether it can follow the beat; others only change slowly. */
  fast: boolean;
  /** The player whose show it belongs to, when that is another one. */
  player_id: string | null;
}

export interface LightShow {
  state: LightShowState;
  /** Area or light, and its mode. */
  choice: Record<string, string>;
  strength: number;
  brightness: number;
  stage: number;
  zones: { key: string; fast: string[]; slow: string[] }[];
  /** Lights somebody changed by hand. */
  out: string[];
  problem: { key: string; detail: string } | null;
}

export interface LightsView {
  modes: LightMode[];
  areas: LightArea[];
  lamps: LightLamp[];
  bridges: { id: string; name: string; paired: boolean }[];
  include_off: boolean;
  pause_seconds: number;
  pause_choices: number[];
  /** How many lights a bridge can move quickly. */
  max_fast: number;
  last: { choice: Record<string, string>; strength: number; brightness: number } | null;
  show: LightShow | null;
}

export interface Interruption {
  /** When the queue was replaced, unix seconds. */
  at: number;
  preset: string | null;
  profile_id: number | null;
  /** Whether the old queue can still come back. */
  undo: boolean;
}

export interface Preset {
  id: number;
  name: string;
  settings: MixSettings;
}

/** The music server: what it is and what it can do beyond Music Assistant. */
export interface BackendInfo {
  kind: string;
  version: string;
  /** Whether it is a Music Assistant with Mixtape's additions. */
  mixtape: boolean;
  /** song_files, own_files, local_playback, offline_plays, play_item */
  capabilities: string[];
  /** The integration whose media players cards control. */
  player_integration: string;
}

export interface Snapshot {
  /** The version of Mixtape's websocket interface; missing before version 1. */
  api_version?: number;
  backend?: BackendInfo;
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
  /** The tags of the profile, by name. */
  tags?: Tag[];
  /** When Mixtape's token for Music Assistant runs out, unix seconds. */
  token_expires?: number | null;
  /** How many questions wait for an answer, e.g. probable duplicates. */
  open_items?: number;
}

/** A row of the Discover view: releases, provider picks, similar artists or fresh tracks. */
export interface DiscoverRow {
  id: string;
  kind: "albums" | "playlists" | "artists" | "tracks";
  title: string;
  source: string;
  seed?: string;
  items: MediaItem[];
}

export interface DiscoverResult {
  rows: DiscoverRow[];
  built_at: number | null;
}

/** An artist a profile follows, for news of releases. */
export interface FollowedArtist {
  id: number;
  name: string;
  uri: string;
  image: string | null;
  auto: boolean;
  new_releases: number;
}

export interface FollowList {
  artists: FollowedArtist[];
  auto_min: number;
  /** With stars, the rating songs need to count (60, 80 or 100); 0 counts hearts. */
  auto_rating: number;
  checked_at: number | null;
}

/** How a song came into the queue at a party: a guest asked for it, or moved it ahead. */
export type Guest = "request" | "boost";

/** Music Assistant's party, as its Party plugin has it set up. */
export type PartyLook = "cover" | "karaoke" | "stage" | "poster";
export type CodeSize = "small" | "medium" | "large";

/** What can be set up about the party. */
export type PartyChange = Partial<Pick<PartyInfo, "idle_hours" | "name" | "text" | "view" | "code_size" | "can_add" | "can_boost" | "can_skip">>;

export interface PartyInfo {
  /** Where guests join; null while they have no access. */
  url: string | null;
  player_id: string | null;
  name: string;
  /** What stands beside the code. */
  text: string;
  karaoke: boolean;
  /** Missing from an older integration. */
  view?: PartyLook;
  code_size?: CodeSize;
  lyrics_ahead: boolean;
  burn_in_guard: boolean;
  can_add: boolean;
  can_boost: boolean;
  can_skip: boolean;
  request_color: string;
  boost_color: string;
  /** Whether who looks may start, end and set up the party. */
  can_manage: boolean;
  /** After so many unused hours it ends by itself; 0: never. */
  idle_hours: number;
  idle_choices: number[];
}

export interface QueueItem extends VersionFields {
  item_id: string;
  uri: string;
  title: string;
  artists: string[];
  album: string;
  duration: number;
  image: string | null;
  auto: boolean;
  guest?: Guest | null;
  song_id: number | null;
  rating: number | null;
  favorite: boolean;
  in_library: boolean;
  tags?: number[];
}

export interface QueueData {
  player_id: string;
  current_item_id: string | null;
  /** Whether a guest asked for the song that plays. */
  current_guest?: Guest | null;
  total: number;
  items: QueueItem[];
  /** Songs Rotation drew lately that could not play anywhere. */
  unavailable?: PassedOver[];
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
export type Tab = "queue" | "library" | "mix" | "settings";

/** What a search finds. */
export type SearchType = "track" | "album" | "artist" | "playlist";
/** What lists show: a tag opens like a playlist. */
export type MediaType = SearchType | "tag";

export interface MediaItem extends VersionFields {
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
  /** Songs of a library in Mixtape: when released (YYYY, YYYY-MM or YYYY-MM-DD) and when the profile added them (unix seconds). */
  released?: string | null;
  added?: number | null;
  tags?: number[];
  /** A tag's colour and how many songs carry it, whether it is shared and whose it is. */
  color?: string;
  songs?: number;
  shared?: boolean;
  own?: boolean;
  owner_name?: string;
  /** One of the profile's own playlists: whether Mixtape mirrors it back to Music Assistant, and that it can be changed. */
  mirror?: boolean;
  editable?: boolean;
  /** A shared playlist: whether profiles other than its owner may change it. */
  others_edit?: boolean;
  /** A playlist a service keeps by itself: only shown, not taken over. */
  automatic?: boolean;
  /** A song of an own playlist: its place (from 0), and whether any service can play it. */
  position?: number;
  available?: boolean;
}

export interface MediaPage {
  items: MediaItem[];
  offset: number;
  more: boolean;
}

export type SearchResult = Record<SearchType, MediaItem[]>;

/** A song from MusicBrainz that none of the profile's services can play, found by a search. */
export interface ElsewhereSong {
  mbid: string;
  title: string;
  version: string;
  artists: string[];
  album: string;
  year: number | null;
  duration: number;
  isrcs: string[];
  score: number;
  song_id: number | null;
  /** A search for it at YouTube Music. */
  youtube: string;
}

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

/** A song the profile knows that is not in its library: removed, or rated without ever being in it. */
export interface FormerSong {
  song_id: number;
  title: string;
  artists: string[];
  album: string;
  image: string | null;
  duration: number;
  /** Where it plays from, if it still can. */
  uri: string | null;
  rating: number | null;
  favorite: boolean;
  tags: number[];
  added_at: number | null;
  removed_at: number | null;
  /** Why it left the library, when not by hand: an old library, a kept Mixtape library, or a service. */
  removed_reason?: "old_library" | "mixtape_library" | "account" | null;
  plays: number;
  last_played: number | null;
}

export interface FormerPage {
  items: FormerSong[];
  total: number;
  more: boolean;
}

/** What deleting songs for good takes away, or took away. */
export interface PurgeCount {
  songs: number;
  rated: number;
  plays: number;
}

/** Which songs carry which tags: of `songs` songs, how many carry each tag. */
export interface TagState {
  songs: number;
  tags: Record<string, number>;
}

/** Songs to tag: by Mixtape's song ids or by addresses (tracks, albums, playlists, artists). */
export interface TagTarget {
  song_ids?: number[];
  uris?: string[];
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
  tags?: number[];
}

/** Where a version lies: an entry at a music service with its accounts, or an identifier such as an ISRC. */
export type TitleSource = { uri: string; present: boolean; accounts: string[] } | { kind: string; value: string };

/** A version of a title, as the info view shows it. */
export interface TitleVersion {
  song_id: number;
  title: string;
  version: string;
  version_kind: VersionKind;
  version_label: string;
  artists: string[];
  album: string;
  duration: number;
  image: string | null;
  uri: string | null;
  /** Its own rating; null when it has none. */
  rating: number | null;
  /** Whether it has no rating of its own and takes the title's. */
  rating_inherited: boolean;
  effective_rating: number | null;
  favorite: boolean;
  in_library: boolean;
  blocked: boolean;
  added_at: number | null;
  released: string | null;
  completed_plays: number;
  skipped_plays: number;
  last_played: number | null;
  /** Whether it belongs to the title at the profile's grouping level. */
  joined: boolean;
  sources: TitleSource[];
  genres?: string[];
  /** What the household corrected, by field; such a field shows the correction above. */
  corrections?: Partial<Record<CorrectField, string | string[] | null>>;
  /** The values as the source has them, before any correction. */
  source_values?: { title: string; artists: string[]; album: string; genres: string[]; released: string | null };
}

/** What a correction can change, for everybody in the household. */
export type CorrectField = "title" | "artists" | "album" | "genres" | "released" | "version_kind";

/** A title with all its versions, as the profile sees it. */
export interface TitleInfo {
  title_id: number | null;
  name: string;
  artists: string[];
  /** A title of its own, because the profile took the song out of its title. */
  own_title: boolean;
  grouping: Grouping;
  /** The title's own rating, which versions without one inherit. */
  rating: number | null;
  /** The highest rating of its versions. */
  effective_rating: number | null;
  preferred_song: number | null;
  /** The preferred version always plays, nobody is asked. */
  always_preferred: boolean;
  versions: TitleVersion[];
}

/** A song in a question of the open items. */
export interface OpenSong {
  song_id: number;
  title: string;
  version: string;
  artists: string[];
  album: string;
  duration: number;
  image: string | null;
  uri: string | null;
}

/** What an import knows about a song of a question: from the file, not from Mixtape. */
export interface OpenItemData {
  gap?: number;
  field?: string;
  ours?: number | null;
  theirs?: number | null;
  title?: string;
  artists?: string[];
  album?: string;
  version?: string;
  duration?: number;
  values?: { rating?: number; loved?: boolean; plays?: number; skips?: number; added_at?: number; tags?: string[] };
  /** When Mixtape last looked for a song an import did not find at the services (unix seconds). */
  searched_at?: number;
  /** A search result at a service that may be the song (catalog_match): where, why it was looked for, and its link. */
  provider?: string;
  reason?: "mirror" | "unavailable" | string;
  item_id?: string;
  uri?: string;
}

/**
 * A question that waits for a person: two songs that are probably the same recording (kind same_recording,
 * origin "sync"), or from an import (origin "import:<job>"): import_conflict, import_match, import_missing, import_add.
 */
export interface OpenItem {
  id: number;
  kind: string;
  origin: string;
  state: "open" | "later";
  data: OpenItemData & Record<string, unknown>;
  song: OpenSong | null;
  other: OpenSong | null;
  created_at: number;
}

/** What choosing a version leads to: play it, put it into the queue, or swap a waiting one for it. */
export type VersionMode = "play" | "queue" | "swap";

/** A sheet that slides over the player: the menu and the pickers it opens. */
export type Sheet =
  | { kind: "menu" }
  | { kind: "devices" }
  | { kind: "sleep" }
  | { kind: "lights" }
  | { kind: "playlists"; uris: string[]; title: string }
  | { kind: "device"; uri: string; title: string }
  | { kind: "explain"; title: string; data: Explain | null }
  /** `from` plays the list the item was opened in, from it on. */
  | { kind: "item"; item: MediaItem; queueItemId?: string; from?: () => void }
  | { kind: "rate"; target: RatingItem }
  | { kind: "radio"; uri: string; title: string }
  | { kind: "tags"; title: string; target: TagTarget; known?: number[] }
  | { kind: "title"; song_id: number; title: string }
  | { kind: "versions"; item: MediaItem; mode: VersionMode; ask?: boolean; queueItemId?: string; info?: TitleInfo };

/** Export formats: the whole library as OML, songs or plays as CSV, tags as playlists in a zip. */
export type ExportFormat = "oml" | "csv" | "csv_plays" | "jspf" | "m3u8" | "xspf";

/** What an OML export contains. */
export interface ExportContents {
  library: boolean;
  known: boolean;
  ratings: boolean;
  tags: boolean;
  plays: "none" | "sum" | "all";
  presets: boolean;
  followed: boolean;
  rules: boolean;
  settings: boolean;
}

/** A written export: where it lies on Home Assistant and how to download it. */
export interface ExportResult {
  name: string;
  path: string;
  url: string;
  size: number;
  songs: number;
  plays: number;
  omitted: string[];
}

/** The regular export (admins): settings, the last run and the files kept. */
export interface AutoExport {
  enabled: boolean;
  keep: number;
  monthly: boolean;
  folder: string;
  everyone: boolean;
  default_folder: string;
  last: { at: number; name: string; folder: string } | null;
  files: string[];
}

export type ImportFormat = "oml" | "itunes_xml" | "csv" | "spotify_history" | "listenbrainz" | "scrobbler_log";

/** How an import treats what Mixtape knows already. */
export interface ImportRules {
  conflicts: "newer" | "ask";
  plays: boolean;
  tags: boolean;
  blocked: boolean;
}

/** What importing a file would do, or did. */
export interface ImportStats {
  entries: number;
  sure: number;
  unsure: number;
  missing: number;
  outside: number;
  /** Songs that go straight into a library Mixtape leads. */
  into_library?: number;
  ratings: number;
  hearts: number;
  added: number;
  blocked: number;
  tags: number;
  counts: number;
  plays: number;
  plays_known: number;
  conflicts: number;
  playlists: number;
  /** Songs the file had that were found after the import: in the library later, or at a service. */
  found_later?: number;
}

/** What reading a file found: its format, and for a table its columns. */
export interface ImportInfo {
  format: ImportFormat;
  files: string[];
  profiles?: { id: string; name: string }[];
  columns?: string[];
  mapping?: Record<string, string>;
  delimiter?: string;
  sample?: string[][];
  rows?: number;
  needs_mapping?: boolean;
}

/** The answer of import/preview: a job to apply, or a table whose columns a person maps first. */
export interface ImportPreview {
  job_id: number | null;
  format?: ImportFormat;
  name?: string;
  stats: ImportStats | null;
  warnings?: string[];
  info: ImportInfo;
}

/** An import of the profile, as import/jobs lists it. */
export interface ImportJob {
  job_id: number;
  format: ImportFormat;
  name: string;
  state: "preview" | "applied" | "undone";
  stats: ImportStats;
  questions: number;
  created_at: number;
  applied_at: number | null;
}
