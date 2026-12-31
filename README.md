<img src="https://raw.githubusercontent.com/MadisonMedia/cloudless-mixtape/main/custom_components/cloudless_mixtape/brand/icon@2x.png" alt="Mixtape logo: two cassettes" width="120">

# Cloudless Mixtape

Ratings and a weighted mix for [Music Assistant](https://www.music-assistant.io), as a Home Assistant integration. Mixtape keeps its own record of every song: rating, heart, the date you added it and what you played. That record does not depend on Music Assistant's database or on your music provider, so it survives a rebuild of Music Assistant and a move from one provider to another.

[Deutsche Version](README.de.md)

> **Early beta.** Ratings, the weighted mix "Rotation" and a first version of the player card work. Lyrics and device groups in the card and the import from Apple Music follow in the next versions.

## What this version does

- **Knows your library.** Mixtape reads all tracks of the Music Assistant library and keeps a song entry of its own for each. Changes in Music Assistant arrive at once, a full comparison runs every hour.
- **Recognises songs again.** By the provider's catalog id, by ISRC or MusicBrainz id, and otherwise by artist, title and duration. A song that disappears from the library keeps its rating and dates and is linked again when it comes back, also from another provider.
- **Keeps the date you added a song.** Taken from Music Assistant the first time Mixtape sees a song, and never changed by a rebuild or a provider change.
- **Keeps your hearts.** Favorites are stored in Mixtape and kept in step with Music Assistant in both directions. After a rebuild of Music Assistant, Mixtape sets them again.
- **Logs what you play.** One entry per listen, with the player and whether the song ran to its end or was skipped.
- **Rates songs.** With a heart or with stars, through actions, so a dashboard button, an automation or a voice command can rate what is playing. Each player has a sensor with the rating of its current song.
- **Plays Rotation.** A weighted random mix of your library: better rated and newer songs come up more often, as steeply as you like. Filters, presets and a queue that keeps your own picks in front. See below.
- **Brings a player card.** Cover, controls, stars or heart, the queue and all Rotation settings in one card that adapts to its space. See below.
- **Is in your backups.** The database is a single file in `/config/cloudless_mixtape/` and part of every Home Assistant backup.

## Install

1. In Home Assistant, open the Marketplace (HACS on older versions), add `https://github.com/MadisonMedia/cloudless-mixtape` as a custom repository of the type *Integration* and install **Cloudless Mixtape**. Pre-releases must be switched on.
2. Restart Home Assistant.
3. In Music Assistant, open your user profile and create a long-lived token.
4. In Home Assistant, go to **Settings → Devices & services → Add integration → Cloudless Mixtape** and enter the address of Music Assistant and the token.

Mixtape needs Music Assistant 2.10 or newer. It talks to Music Assistant directly and does not change it.

## The sensor

`sensor.cloudless_mixtape_library` (the id follows your language) shows the number of songs in the library of Music Assistant. Its attributes tell whether Mixtape is connected, when it last compared the library, how many songs carry a heart or a rating, how many rated songs are not in the library right now, and how many plays are logged.

## Profiles

Everybody who signs in to Home Assistant has their own profile: ratings, hearts, plays, presets, the rating settings and a library of their own. The owner of Home Assistant has the main profile. Its library and hearts are those of Music Assistant and are kept in step with it; the libraries of the other profiles live in Mixtape and never reach the provider's account. A user who only stands for a shared screen can act as an existing profile.

In the card's settings everybody names their profile and chooses hearts or stars for it; a profile with a library of its own can take over another profile's songs. Admins choose which profile each Home Assistant user acts as, delete profiles and set whom each player plays for by default. The Library tab shows a library of its own from Mixtape, with tracks, albums and artists.

A player plays for whoever started the music on it, otherwise for the profile set as its default, otherwise for the main profile. Plays, the player's sensor and voice commands without a person follow that profile.

Mixtape keeps a change log of every rating, heart, preset, setting, link, playlist addition and change to a library: when, who, in which profile and where it came from, also when it came from Music Assistant or the provider. The Statistics tab shows it as the history, filtered by time, kind and origin. Single changes or everything shown can be taken back after a preview; a value changed again since stays unless you choose otherwise, and what reached Music Assistant is set back there too. When somebody changes another person's profile, a notification says so. Entries are kept for a year.

## Tags and former songs

Tags are words of your own such as "Party", "sad" or "German", each with a colour. You give them in the rating window, from a song's menu, to all songs of an album, a playlist or an artist at once, or to songs you choose in a list. A mix in the Mix tab picks songs with one of some tags, with all of them, or without some, like a playlist that keeps itself up to date. The Library tab lists your tags; each opens and plays like a playlist.

Every profile has its own tags. A tag can be shared with everybody: then everybody can put it on songs, from their library or from the catalog, and a mix with it plays every song that has it, whoever tagged it and whether or not it is in one's own library. Think of "80th birthday", where the whole family collects songs for the party. Everybody may rename and recolour a shared tag unless the person who made it switches that off; sharing and deleting stay with that person.

The settings list your former songs: songs outside your library that you removed, or rated or tagged without adding them. They keep their rating, tags, dates and plays. From there a song is played, taken back into the library, linked to a track, or forgotten for good. Buttons empty the list of songs removed more than 30 days, six months or a year ago, or all of it; Mixtape asks first and never empties it by itself.

## Discover and follow

The Library tab starts with Discover: new releases of the artists you follow, the provider's own picks for its account holder (for example Apple Music's stations for you), artists similar to the ones you love that are not in your library yet, a mix of their best songs, and what was played lately. Albums, playlists, artists and tags also play shuffled.

You follow an artist from its view or its menu, or let Mixtape follow every artist with two, three or five hearts. Once a day Mixtape looks for new albums and singles at the provider and tells you in a notification.

When something else replaces the queue while Rotation runs, for example an album started in the Music Assistant app, the player offers to resume the mix after it and, for ten minutes, to bring the queue from before back.

Before the Music Assistant token runs out, Home Assistant shows a repair 30 days ahead that leads to signing in with a new token.

## Actions

All actions take a media player of Music Assistant as their target. `rate`, `set_favorite`, `start_rotation`, `set_rotation` and `export` also take a `profile` by name or id; without it they act for the person who runs them, or for whom the player plays. Only admins and automations act in another person's profile.

| Action | What it does |
| --- | --- |
| `cloudless_mixtape.rate` | Rates the playing song with `stars` (0.5 to 5, halves allowed), or removes the rating with `clear` or with 0 stars. |
| `cloudless_mixtape.set_favorite` | Sets or clears the heart. Music Assistant follows, and the stars follow the threshold. |
| `cloudless_mixtape.start_rotation` | Starts Rotation, optionally with a `preset` by name and single `settings` on top. The playing song goes on. Up to ten waiting songs stay in front; a longer list, such as the rest of an album, is replaced. |
| `cloudless_mixtape.set_rotation` | Changes a running Rotation. Its part of the queue is drawn anew at once. |
| `cloudless_mixtape.adjust_rotation` | "More new songs" or "more older songs": moves the age slider one step. |
| `cloudless_mixtape.stop_rotation` | Ends Rotation. What is in the queue plays out. |
| `cloudless_mixtape.sync` | Compares the whole library now. |
| `cloudless_mixtape.export` | Writes all songs with rating, heart, dates and plays as JSON or CSV to `/config/cloudless_mixtape/export/`. |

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
| `weight_favorite`, `weight_other`, `weight_new` | With hearts instead of stars: the weights of favorites, other songs and songs never played to the end | 3, 1, 2 |
| `added_since`, `added_last_months` | Only songs added since a date, or in the last months | off |
| `released_from`, `released_to` | Only songs released between two dates | off |
| `min_rating`, `include_unrated` | Lowest rating from 0 to 100, and whether unrated songs take part | off, yes |
| `genres` | Only these genres | all |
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
| `large` | Also a panel with the tabs Queue, Library, Devices, Mix, Statistics and Settings |

Below `large`, a tap on the cover opens the large player over the whole screen.

- **Rating.** Tap a star or the heart. A second tap on the same star takes the rating away again. Every change can be undone for a few seconds.
- **Rotation.** The shuffle button starts and ends Rotation with what the player used last. A long press opens the Mix tab.
- **Queue.** With Rotation running, it shows "Queued by you" and "Automatic". Tap a title for its actions; on a wide card they show right away. Swipe right to queue it next, left to remove it. Swipe a little to pick an action, all the way to run it at once. A removal can be undone. Drag a title to change the order; a song of Rotation you pull in front of others becomes yours.
- **Library.** Playlists, albums, artists and tracks of your library, with a filter for favorites. The search also looks into the catalog of your music provider and marks what is already in your library. Open an album, a playlist or an artist, and play it now, next or at the end. “Play from here” starts a song and then the ones behind it in the list, up to 500, in the order the list is sorted in. Swiping a row to the right adds it to the end (or plays it next, as set in the card's settings); swiping a song or an album to the left removes it from the library, after asking, and can be undone. The song also leaves the provider's library, while Mixtape keeps its rating and dates. Playing at once asks first while music runs. Every action shows a short confirmation with Undo.
- **Menu (⋮).** Lyrics that follow the song (from Music Assistant, otherwise from LRCLIB if allowed), with an offset per player for speakers that play late; a sleep timer; "More like this", which brings up to 25 tracks around the song that plays: similar tracks and the best-known ones of similar artists from your provider, or your own songs of those artists, with the artists taking turns, to play at once, next or later; "Why this song?"; adding to the library or to a playlist, also a new one; and Music Assistant's own shuffle and repeat.
- **After a pause** the card offers recently played playlists and albums over the cover; with nothing loaded it shows them in its start view.
- **Devices.** On top, the player shown here: its song with play and next, and its volume; with a group, the volume of the whole group, this player with its own volume and the other members. Other groups follow as blocks of their own, then all other players on one line each, ordered by room (room names are an option), with an icon for their kind, a small cover when they play, and the unreachable ones folded away at the end. Icons let you group a player, listen along, bring its music here, take it out of a group, pause it or control it from here; a tap on the speaker mutes. A running Rotation moves along.
- **Kept groups.** A group can be kept under a name from its menu (⋯ or right click), and brought back with one tap on its chip above the list; the last used come first, and a long press or right click renames, deletes or edits the members. The group menu also starts Rotation, sets a sleep timer for the whole group and splits it up. A kept group stays together: a speaker that cannot be reached stays in it with a warning sign and comes back by itself when it is free, or with "Bring back" when it plays something else. Players taken in or out by hand show as a change that can be kept for the group or reset; editing the members of a kept group changes the running group at once.
- **Mix.** Besides the presets: a playlist instead of the whole library as the source, a rating round that plays only unrated songs, and a curve that shows how often songs of each age come up. "Learn from skips" lets songs you skip often come up less; it is off unless you switch it on.
- **Statistics.** Songs, ratings, plays of the last 14 days, the spread of the ratings, the most played songs and favorites you have not heard for long.
- **Mix.** Presets, the weighting, filters, and a preview in words of how often songs of each age come up. Changes apply at once while Rotation runs.
- **Settings.** Heart or stars, the threshold for favorites and half stars (administrators only). Heart and stars always agree: a heart sets the threshold's stars, so switching between the two loses no rating. Per device: the player that is this device (the card starts with it there), asking before removing from the library, what a full swipe to the right does, and room names in the device list. Also export as JSON or CSV, and linking songs that left the library to the matching track.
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

- **Voice commands for Assist.** Puts sentences into `/config/custom_sentences/`, for example "Rate this song with five stars", "Play my mix New and good", "More new songs" and "Stop the rotation". The player is the one in the named room or in the room of the voice device; with one player playing, that one.
- **Presets as playlists.** Writes a playlist "Rotation · name" with 200 tracks per preset into Music Assistant every hour, so a mix also plays in the Music Assistant app.
- **Sidebar entry.** The large player as a page in the sidebar, also made for phones: the tabs become an app bar, and the top folds into a slim bar while you scroll. Without the entry it is at `/cloudless-mixtape`.

## Part of Cloudless

Mixtape belongs to the Cloudless family, together with [Crescendo](https://github.com/MadisonMedia/cloudless-crescendo) and [Maestro](https://github.com/MadisonMedia/cloudless-maestro).

## License

MIT. The player card contains [Lit](https://lit.dev) (BSD 3-Clause) and icons from [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0); see [NOTICE.md](NOTICE.md).
