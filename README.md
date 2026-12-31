<img src="https://raw.githubusercontent.com/MadisonMedia/cloudless-mixtape/main/custom_components/cloudless_mixtape/brand/icon@2x.png" alt="Mixtape logo: two cassettes" width="120">

# Cloudless Mixtape

Ratings and a weighted mix for [Music Assistant](https://www.music-assistant.io), as a Home Assistant integration. Mixtape keeps its own record of every song: rating, heart, the date you added it and what you played. That record does not depend on Music Assistant's database or on your music provider, so it survives a rebuild of Music Assistant and a move from one provider to another.

[Deutsche Version](README.de.md)

> **Early beta.** Everything described here works, but much of it is young. The light show is the newest part and has run in few homes so far. Keep your backups, and please report what goes wrong.

## What this version does

- **Knows your library.** Mixtape reads all tracks of the Music Assistant library and keeps a song entry of its own for each. Changes in Music Assistant arrive at once, a full comparison runs every hour.
- **Recognises songs again.** By the provider's catalog id, by ISRC or MusicBrainz id, and otherwise by artist, title and duration. A song that disappears from the library keeps its rating and dates and is linked again when it comes back, also from another provider.
- **Keeps the date you added a song.** Taken from Music Assistant the first time Mixtape sees a song, and never changed by a rebuild or a provider change.
- **Keeps your hearts.** Favorites are stored in Mixtape and kept in step with Music Assistant in both directions. After a rebuild of Music Assistant, Mixtape sets them again.
- **Logs what you play.** One entry per listen, with the player and whether the song ran to its end or was skipped.
- **Rates songs.** With a heart or with stars, through actions, so a dashboard button, an automation or a voice command can rate what is playing. Each player has a sensor with the rating of its current song.
- **Plays Rotation.** A weighted random mix of your library: better rated and newer songs come up more often, as steeply as you like. Filters, presets and a queue that keeps your own picks in front. See below.
- **Brings a player card.** Cover, controls, stars or heart, the queue and all Rotation settings in one card that adapts to its space. See below.
- **Takes your history with it.** Imports ratings, plays and tags from Apple Music, Spotify, ListenBrainz and tables, and exports everything in an open format.
- **Runs parties.** A view for the television with the song, lyrics, guests' requests and the code to join.
- **Moves the lights.** A light show that goes with the music, on the beat with Hue color lights.
- **Is in your backups.** The database is a single file in `/config/cloudless_mixtape/` and part of every Home Assistant backup.

## Install

1. In Home Assistant, open the Marketplace (HACS on older versions), add `https://github.com/MadisonMedia/cloudless-mixtape` as a custom repository of the type *Integration* and install **Cloudless Mixtape**. Pre-releases must be switched on.
2. Restart Home Assistant.
3. In Music Assistant, open your user profile and create a long-lived token.
4. In Home Assistant, go to **Settings → Devices & services → Add integration → Cloudless Mixtape** and enter the address of Music Assistant and the token.

Mixtape needs Home Assistant 2026.10 and Music Assistant 2.10, or newer. It talks to Music Assistant directly and does not change it. Home Assistant installs two small packages for the light show on the first start.

When Music Assistant moves to another address, Mixtape follows Home Assistant's own Music Assistant integration if both mean the same server. Otherwise choose **Reconfigure** in the menu of the integration; nothing is lost.

## The sensor

`sensor.cloudless_mixtape_library` (the id follows your language) shows the number of songs in the library of Music Assistant. Its attributes tell whether Mixtape is connected, when it last compared the library, how many songs carry a heart or a rating, how many rated songs are not in the library right now, and how many plays are logged.

## Profiles

Everybody who signs in to Home Assistant has their own profile: ratings, hearts, plays, presets, the rating settings and a library of their own. The owner of Home Assistant has the main profile. Its library and hearts are those of Music Assistant and are kept in step with it; the libraries of the other profiles live in Mixtape and never reach the provider's account. A user who only stands for a shared screen can act as an existing profile.

In the card's settings everybody names their profile and chooses hearts or stars for it; a profile with a library of its own can take over another profile's songs. Admins choose which profile each Home Assistant user acts as, delete profiles and set whom each player plays for by default. The Library tab shows a library of its own from Mixtape, with tracks, albums and artists.

A player plays for whoever started the music on it, otherwise for the profile set as its default, otherwise for the main profile. Plays, the player's sensor and voice commands without a person follow that profile.

Mixtape keeps a change log of every rating, heart, preset, setting, link, playlist addition and change to a library: when, who, in which profile and where it came from, also when it came from Music Assistant or the provider. The settings show it as the history, filtered by time, kind, origin and person. Single changes, everything shown, or everything since a moment can be taken back after a preview; a value changed again since stays unless you choose otherwise, and what reached Music Assistant is set back there too. When somebody changes another person's profile, a notification says so. Entries are kept for a year unless an admin chooses otherwise.

## Library

By default Music Assistant leads: the main profile's library is the one of Music Assistant. In the settings a profile can let Mixtape lead instead. Then the library lives in Mixtape, and every music account is compared with it in the direction you choose. Playlists become Mixtape's own as well, can be renamed, reordered and shared with everybody, and the main profile's are mirrored to Music Assistant.

- **Accounts and services.** Each account of a music service belongs to a profile. You set the order of the services a song plays from, and which accounts other profiles may use. Songs no service can play are listed, and Rotation passes over them.
- **Own files.** Folders in Music Assistant are a catalog: everybody finds and plays what is there, and a library only holds what you add. A file joins the same song of a streaming service.
- **Versions.** Remasters, edits, remixes and live recordings of a song can form one title, all of them, only the edits, or none. You choose which version plays and which never does.
- **Corrections.** Title, artists, album, genres, year or kind of version can be corrected by hand. When Mixtape is not sure whether two entries are the same song, it asks under "Open questions".
- **Cyrillic names** show as the service writes them, in German spelling, or both, and are found either way.

## Import and export

The settings import the XML file of Apple Music or iTunes, tables and lists (CSV, for example from Soundiiz or Exportify), Spotify's extended streaming history, ListenBrainz exports, `.scrobbler.log` and [OML](https://github.com/MadisonMedia/openmedialibrary). A preview shows what was recognised and what changes before anything is written, and a whole import can be taken back. Songs that were not found keep their values and are looked for again later.

Exports are written as OML with everything Mixtape knows, as CSV of songs or plays, or as playlists made from your tags (JSPF, M3U8, XSPF). A regular export writes an OML file at night when something changed and keeps the last ones, plus one per month if you like.

## Tags and former songs

Tags are words of your own such as "Party", "sad" or "German", each with a colour. You give them in the rating window, from a song's menu, to all songs of an album, a playlist or an artist at once, or to songs you choose in a list. A mix in the Mix tab picks songs with one of some tags, with all of them, or without some, like a playlist that keeps itself up to date. The Library tab lists your tags; each opens and plays like a playlist, in the order its list is sorted in. The settings show the songs of each tag, where you take the tag away, find more songs for it and listen in on them for 30 seconds on the device in your hand.

Every profile has its own tags. A tag can be shared with everybody: then everybody can put it on songs, from their library or from the catalog, and a mix with it plays every song that has it, whoever tagged it and whether or not it is in one's own library. Think of "80th birthday", where the whole family collects songs for the party. Everybody may rename and recolour a shared tag unless the person who made it switches that off; sharing and deleting stay with that person.

The settings list your former songs: songs outside your library that you removed, or rated or tagged without adding them. They keep their rating, tags, dates and plays. From there a song is played, taken back into the library, linked to a track, or forgotten for good. Buttons empty the list of songs removed more than 30 days, six months or a year ago, or all of it; Mixtape asks first and never empties it by itself.

## Discover and follow

The Library tab starts with Discover: new releases of the artists you follow, the provider's own picks for its account holder (for example Apple Music's stations for you), artists similar to the ones you love that are not in your library yet, a mix of their best songs, and what was played lately. Albums, playlists, artists and tags also play shuffled.

You follow an artist from its view or its menu, or let Mixtape follow every artist with two, three or five songs you love or rated well. Once a day Mixtape looks for new albums and singles at the provider and tells you in a notification, in Home Assistant or on your phone.

When something else replaces the queue while Rotation runs, for example an album started in the Music Assistant app, the player offers to resume the mix after it and, for ten minutes, to bring the queue from before back.

Before the Music Assistant token runs out, Home Assistant shows a repair 30 days ahead that leads to signing in with a new token.

## Party

The party view fills a television or tablet. It shows the song, what comes next with the guests' requests marked, and a QR code to join. There are four views: cover, karaoke with large lyrics, stage and poster. Open it from the player's menu; it can be used with a remote control. A screen that only shows the party opens `/cloudless-mixtape?view=party`.

Starting a party opens the guest access of Music Assistant's Party plugin, which must be switched on there. Guests scan the code and request songs without an account. When nobody requests anything, a preset plays. You decide whether guests may add, boost and skip songs. A party ends by itself when nobody has used it for a while, six hours by default. Everybody in the house may start one; admins can take that away per profile.

## Light show

Lights go with what a player plays: calm in quiet parts, stronger the harder and faster a song gets. Tap the lamp in the player and tick areas or single lights. Rooms and groups of Home Assistant are already there, and you can make areas of your own.

- **Modes.** Every area has its own: *Mood* only changes slowly, *Gentle* sways along, *Balanced* pulses on the beats, *Party* uses the full contrast. All can be adjusted or saved as your own, with colors from the cover, by strength, from your own palette, or white only.
- **Quick effects** need color lights on a Hue bridge. Pair it once under Settings → Light show by pressing its button. Mixtape makes an area of its own on the bridge and moves up to ten lights. A bridge takes only one such stream at a time; when somebody else uses it, Mixtape asks before it takes over.
- **All other lights** change slowly through Home Assistant, whatever the mode.
- **Your light comes back.** After a pause and at the end the lights return to how they were, also after a restart of Home Assistant. A light somebody switches or sets in Home Assistant during the show leaves it and stays that way.
- **It learns.** After a song has played once from start to end, Mixtape judges its strength right from the first second the next time. In the song's menu you make the show calmer or stronger for that song.
- **Flashing.** No light flashes more than three times a second. This limit is fixed. Even so, take care with people who are sensitive to flashing light.

The show runs on players that take part in Sendspin at Music Assistant, or are in a group that does. On others it cannot listen in, and the card says so.

## Actions

All actions except `sync` and `export` take a media player of Music Assistant as their target. `rate`, `set_favorite`, `start_rotation`, `set_rotation`, `play_tag` and `export` also take a `profile` by name or id; without it they act for the person who runs them, or for whom the player plays. Only admins and automations act in another person's profile.

| Action | What it does |
| --- | --- |
| `cloudless_mixtape.rate` | Rates the playing song with `stars` (0.5 to 5, halves allowed), or removes the rating with `clear` or with 0 stars. |
| `cloudless_mixtape.set_favorite` | Sets or clears the heart. Music Assistant follows, and the stars follow the threshold. |
| `cloudless_mixtape.start_rotation` | Starts Rotation, optionally with a `preset` by name and single `settings` on top. The playing song goes on. Up to ten waiting songs stay in front; a longer list, such as the rest of an album, is replaced. |
| `cloudless_mixtape.set_rotation` | Changes a running Rotation. Its part of the queue is drawn anew at once. |
| `cloudless_mixtape.adjust_rotation` | "More new songs" or "more older songs": moves the age slider one step. |
| `cloudless_mixtape.stop_rotation` | Ends Rotation. What is in the queue plays out. |
| `cloudless_mixtape.play_tag` | Plays the songs of a `tag`, shuffled or in the order of its list. |
| `cloudless_mixtape.start_light_show` | Starts the light show of a player with `areas`, `mode`, `strength` and `brightness`. The mode is `calm` (Mood), `gentle`, `balanced`, `party` or the name of your own. Without areas it takes the last choice. |
| `cloudless_mixtape.stop_light_show` | Ends the light show and brings the previous light back. |
| `cloudless_mixtape.sync` | Compares the whole library now. |
| `cloudless_mixtape.export` | Writes the songs of a profile to `/config/cloudless_mixtape/export/`: as `oml` with everything (default), as `csv` of the songs, `csv_plays` of the plays, or the tags as playlists with `jspf`, `m3u8` or `xspf`. |

## Rotation

A song's weight is its rating factor times its age factor. Three presets come with the installation: *Whole library*, *New & good* and *Top 6 months*.

| Setting | Meaning | Default |
| --- | --- | --- |
| `rating_strength` | 0 = all alike, 1 = five stars play five times as often as one, 3 = very steep | 1 |
| `date` | Age counts from `added` or `released` | `added` |
| `peak_days` | The age with the highest weight; 0 = today | 0 |
| `steepness` | Factor per doubling of the distance to the peak; negative prefers older songs | 1 |
| `curvature` | Positive = the drop grows with age, negative = it levels out | -1 |
| `unrated_stars` | What an unrated song counts as, from 0.5 to 5. Raise it to hear unrated songs more often. | 3 |
| `weight_favorite`, `weight_other`, `weight_new` | With hearts instead of stars: the weights of favorites, other songs and new songs. New is what was added in the last 90 days, never played to the end and skipped at most once. | 3, 1, 2 |
| `added_since`, `added_last_months` | Only songs added since a date, or in the last months | off |
| `released_from`, `released_to` | Only songs released between two dates | off |
| `min_rating`, `include_unrated` | Lowest rating from 0 to 100, and whether unrated songs take part | off, yes |
| `genres` | Only these genres | all |
| `tags`, `tags_match`, `tags_without` | Only songs with one (`any`) or `all` of these tags, and none with the others | off |
| `playlist` | Only songs of this playlist | off |
| `only_unrated` | A rating round with unrated songs only | off |
| `skip_learning` | Songs you skip often come up less | off |
| `repeat_hours`, `repeat_tracks`, `artist_gap` | A song again only after hours or tracks; tracks between two songs of one artist | off |

Rotation keeps ten songs waiting and tops them up at every change: when a song ends, is skipped or removed. After the current song come your own picks, then what Rotation drew. Whatever you add or pull up stays yours and is never replaced. When you start Rotation again after stopping it, what the last Rotation left in the queue is replaced; your own picks stay. When you start Rotation in the card while more than ten songs wait, the card asks whether to replace them or to start after them. While Rotation runs, Music Assistant's own shuffle and autoplay are off for that player. Playing something else on the player ends Rotation.

## The player card

The card **Cloudless Mixtape** is added to your dashboards by the integration; nothing needs to be installed separately. Add it through the card picker, or in YAML:

```yaml
type: custom:cloudless-mixtape-card
entity: media_player.kitchen
```

The card draws itself by the room it has:

| Size | Shows |
| --- | --- |
| `icon` | A symbol that opens the large player |
| `mini` | Cover with play and pause |
| `compact` | Cover, title, stars or heart, controls, what comes next |
| `medium` | Also the next three titles and the active preset |
| `large` | Also a panel with the tabs Queue, Library, Mix and Settings |

Below `large`, a tap on the cover opens the large player over the whole screen.

- **Rating.** Tap a star or the heart. A second tap on the same star takes the rating away again. Every change can be undone for a few seconds.
- **Rotation.** The shuffle button starts and ends Rotation with what the player used last. A long press opens the Mix tab.
- **Queue.** With Rotation running, it shows "Queued by you" and "Automatic". Tap a title for its actions; on a wide card they show right away. Swipe right to queue it next, left to remove it. Swipe a little to pick an action, all the way to run it at once. A removal can be undone. Drag a title to change the order; a song of Rotation you pull in front of others becomes yours.
- **Library.** Playlists, albums, artists and tracks of your library, with a filter for favorites. The search also looks into the catalog of your music provider and marks what is already in your library. Open an album, a playlist or an artist, and play it now, next or at the end. “Play from here” starts a song and then the ones behind it in the list, up to 500, in the order the list is sorted in. Lists are sorted by name, date added, release or rating. Swiping a row to the right adds it to the end (or plays it next, as set in the card's settings); swiping a song or an album to the left removes it from the library, after asking, and can be undone. With the main profile, the song also leaves the provider's library where Music Assistant can delete there, while Mixtape keeps its rating and dates. Playing at once asks first while music runs. Every action shows a short confirmation with Undo.
- **Menu (⋮).** Lyrics that follow the song (from Music Assistant, otherwise from LRCLIB if allowed), with an offset per player for speakers that play late; a sleep timer; "More like this", which brings up to 25 tracks around the song that plays: similar tracks and the best-known ones of similar artists from your provider, or your own songs of those artists, with the artists taking turns, to play at once, next or later; "Why this song?"; the album and the artists of the song; adding to the library or to a playlist, also a new one; removing it from the library or never playing it again; the light show; the party view; and Music Assistant's own shuffle and repeat.
- **After a pause** the card offers recently played playlists and albums over the cover; with nothing loaded it shows them in its start view.
- **Devices.** A tap on the player's name opens them. On top, the player shown here: its song with play and next, and its volume; with a group, the volume of the whole group, this player with its own volume and the other members. Other groups follow as blocks of their own, then all other players on one line each, ordered by room (room names are an option), with an icon for their kind, a small cover when they play, and the unreachable ones folded away at the end. Icons let you group a player, listen along, bring its music here, take it out of a group, pause it or control it from here; a tap on the speaker mutes. A running Rotation moves along.
- **Kept groups.** A group can be kept under a name from its menu (⋯ or right click), and brought back with one tap on its chip above the list; the last used come first, and a long press or right click renames, deletes or edits the members. The group menu also starts Rotation, sets a sleep timer for the whole group and splits it up. A kept group stays together: a speaker that cannot be reached stays in it with a warning sign and comes back by itself when it is free, or with "Bring back" when it plays something else. Players taken in or out by hand show as a change that can be kept for the group or reset; editing the members of a kept group changes the running group at once.
- **Statistics**, in the settings. Songs, ratings, plays of the last 14 days, the spread of the ratings, the most played songs and favorites you have not heard for long.
- **Mix.** Presets, the weighting, filters, and a preview of how often songs of each age come up, as a curve and in words. A playlist can be the source instead of the whole library, and a rating round plays only unrated songs. "Learn from skips" lets songs you skip often come up less; it is off unless you switch it on. Changes apply at once while Rotation runs.
- **Settings.** An overview with a page for each topic. For your profile: heart or stars, from three, four or five stars on a song is a favorite, half stars, what a tap and a swipe do, when the card asks first, which notifications come and what Discover shows. For this device: the player it is (the card starts with it there), lite mode, the accent colour, lyrics from the web and suggestions after a pause. Heart and stars always agree: a heart sets the threshold's stars, so switching between the two loses no rating. For admins: profiles, permissions, areas and modes of the light show, and the token.
- **Sliders** move only on a clear sideways drag, so scrolling over them or touching them changes nothing; they show their value while dragged.

| Option | Meaning | Default |
| --- | --- | --- |
| `entity` | A media player of Music Assistant. Without it, the card takes the player of the View Assist display, or the one that plays | none |
| `size` | `auto`, `icon`, `mini`, `compact`, `medium` or `large` | `auto` |
| `show_next` | Show what comes next | `true` |
| `show_volume` | Show the volume | `true` |
| `swipe` | Swipe over the cover for the next and the previous track | `true` |
| `accent_from_cover` | Take the accent colour from the cover | `true` |
| `lyrics_online` | Also look for lyrics at LRCLIB; it gets title, artist, album and duration | `true` |
| `pause_view` | `overlay` shows suggestions after a pause, `none` nothing | `overlay` |
| `pause_delay` | Seconds before the suggestions show | `3` |
| `effects` | `lite` turns off blur and animations for weak displays | `full` |
| `view_assist_sensor`, `fallback_entity` | For View Assist displays: the sensor that names the player, and a player to fall back on | none |

## Options of the integration

Under **Settings → Devices & services → Cloudless Mixtape → Configure**:

- **Voice commands for Assist.** Puts sentences into `/config/custom_sentences/`, for example "Rate this song with five stars", "Play my mix New and good", "More new songs", "Play the tag Party" and "Stop the rotation". The player is the one in the named room or in the room of the voice device; with one player playing, that one.
- **Presets as playlists.** Writes a playlist "Rotation · name" with 200 tracks per preset into Music Assistant every hour, so a mix also plays in the Music Assistant app.
- **Sidebar entry.** The large player as a page in the sidebar, also made for phones: the tabs become an app bar, and the top folds into a slim bar while you scroll. Without the entry it is at `/cloudless-mixtape`.

## Part of Cloudless

Mixtape belongs to the Cloudless family, together with [Crescendo](https://github.com/MadisonMedia/cloudless-crescendo) and [Maestro](https://github.com/MadisonMedia/cloudless-maestro).

## License

MIT. The player card contains [Lit](https://lit.dev) (BSD 3-Clause) and icons from [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0); see [NOTICE.md](NOTICE.md).
