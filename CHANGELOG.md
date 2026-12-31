# Changelog

## 0.1.0b1

The foundation. Not released yet.

### Added

- Setup with the address of Music Assistant and a token; signing in again when the token stops working.
- An own database in `/config/cloudless_mixtape/` with songs, identifiers, ratings, favorites, dates and plays. It is written out completely before every backup.
- Library comparison with Music Assistant: at once on every change, and in full at an interval (60 minutes by default).
- Songs are recognised by catalog id, ISRC, MusicBrainz id, or artist, title and duration. They keep their data when they leave the library.
- Favorites in both directions, restored after a rebuild of Music Assistant. With stars, heart and rating follow each other at a threshold of four or five stars.
- A play log with one entry per listen.
- A sensor with the number of songs and the state of the comparison.
- Rating: the actions `rate` and `set_favorite`, for the song a player is playing or a song by id. Songs outside the library can be rated too. Hearts or stars is a setting. Heart and stars always agree at the threshold, so switching between them loses no rating.
- A sensor per player with the rating of the current song, its heart and whether Rotation runs.
- Rotation, the weighted mix: the actions `start_rotation`, `set_rotation`, `adjust_rotation` and `stop_rotation`. Weights by rating and age, filters, presets, an optional repeat guard and artist distance. The queue keeps what you put in ahead of what Rotation draws, and is refilled as songs pass. On a start, a long list of waiting songs is replaced; the card asks first.
- A first version of the player card, added to the dashboards by the integration: cover, controls, seeking, swiping, stars or heart with undo, the queue in the two parts "Queued by you" and "Automatic", the Mix tab with presets, weighting, filters and the preview, the rating settings, five sizes, a large player over the whole screen, and a visual editor. German and English.
- Lyrics in the card that follow the song, from Music Assistant or, if allowed, from LRCLIB.
- A menu in the card with a sleep timer, "More like this", "Why this song?", adding to the library or to a playlist, and Music Assistant's shuffle and repeat.
- Suggestions after a pause and in the start view: recently played playlists and albums.
- Groups and "Listen along" in the Devices tab; playing a library item on another device.
- A Statistics tab; a curve of the weight by age in the Mix tab.
- Rotation: a playlist as the source, a rating round with only unrated songs, and learning from skips (off by default).
- Linking songs that left the library to the matching track, and export buttons in the card's settings.
- Voice commands for Assist in German and English, presets written into Music Assistant playlists, and the large player as a sidebar page. All three are options, off by default.
- Lite mode for weak displays.
- The card's Library tab: playlists, albums, artists and tracks with a favorites filter, a search across the library and the provider's catalog, detail views, and playing now, next or at the end. Tracks show Mixtape's rating, heart and whether they are in the library.
- Pictures that only Music Assistant can serve, such as the covers of most playlists, are passed on by Home Assistant, so they also show away from home.
- The card's Devices tab: volume per player, controlling another player, and bringing its music here; a running Rotation moves along.
- Swiping titles in the queue (right: play next, left: remove) and undo after a removal.
- The action `export` writes all songs with ratings, hearts, dates, identifiers and play counts to a JSON or CSV file in `/config/cloudless_mixtape/export/`.
- A websocket API for the player card and apps: live state, rating, lookups for list rows, Rotation, presets, the queue and a preview of how often songs come up.
- Swipe actions in queue and library with visible actions: a short swipe offers buttons, a full swipe acts at once; removing from the library asks first (can be switched off) and can be undone; removed rows stay a moment with Undo. Rows show their actions right away on wide cards, and lists rate through a small rating window.
- Drag and drop in the queue; "More like this" from similar tracks and the hits of similar artists, from the catalog or only your library, to play at once, next or later; a new playlist from "Add to playlist"; a lyrics offset per player.
- Animations throughout the card, a short confirmation with Undo for every action, and a notice with "Reload" when the card is older than the integration.
- Devices tab: the player shown on top with its song, controls and volume, its group with a group volume, other groups as blocks, other players on one line ordered by room, device icons, covers, mute, play and pause, and unreachable players folded away. A device can be marked as this device, so the page starts with it there.
- Kept groups: saved under a name, brought back with one tap, renamed, edited, with Rotation, a group sleep timer and splitting up in their menu. An active kept group holds its members, also speakers that are away, brings them back when they are free, and shows changes made by hand to keep or reset.
- “Play from here” in the library: a song and up to 500 behind it, from the tracks, an album, a playlist, an artist or a tag, in the order the list shows. It can also be what a tap on a song does.
- The sidebar page fits phones: an app-like tab bar, and the top folds into a slim bar while scrolling.
- Sliders move only on a clear sideways drag, so scrolling over them changes nothing.
- Brand icon: two cassettes, one in front of the other.
- Profiles: everybody who signs in to Home Assistant has their own ratings, hearts, plays, presets, rating settings and library. The owner of Home Assistant keeps everything Mixtape knew so far and is the only one whose library and hearts are kept in step with Music Assistant; the libraries of the others live in Mixtape. Further Home Assistant users can act as an existing profile, for example the user of a shared screen.
- A player plays for whoever started the music on it, otherwise for a default of its own: plays, the sensor and voice commands follow that profile.
- The actions `rate`, `set_favorite`, `start_rotation`, `set_rotation` and `export` take an optional `profile`. Only admins and automations act in another person's profile.
- Profiles in the card: the settings show the own profile with its name, and a profile with a library of its own can take over the songs of another profile, all or only the favorites. Admins choose which profile each Home Assistant user acts as, delete profiles and set whom each player plays for by default. Everybody chooses hearts or stars for their own profile.
- A library of its own in the Library tab: tracks, albums and artists come from Mixtape, with search, covers and hearts; whole albums go in and out, with an exact undo. The player shows whom it plays for when that is somebody else.
- A change log: every rating, heart, preset, setting, link and change to a library is written down with time, person, profile and where it came from, also changes made in Music Assistant or at the provider. Bigger changes such as a new threshold are one entry with their songs as parts. Entries are kept for a year. The rating history of earlier versions is its start.
- The history in the Statistics tab: the change log by day, filtered by time, kind and origin, for admins across all profiles; bigger changes fold open. Single changes, or everything shown, can be taken back after a preview. A value that was changed again since stays unless chosen otherwise; hearts, the library and playlist additions are set back at Music Assistant too. Taking back is an entry itself and can be taken back.
- A notification when somebody changes another person's profile, one per person and profile, kept current for the day.
- Tags: words of your own such as "Party", "sad" or "German", with a colour, in every profile. They are given in the rating window, from the menu, to all songs of an album, a playlist or an artist at once, and to songs chosen in a list. Songs show their tags. A mix picks songs with one of some tags, with all of them, or without some. The Library tab lists the tags, and each opens and plays like a playlist. Tagging is in the change log and can be taken back, a deleted tag included.
- Shared tags: a tag can be shared with every profile. Everybody can put it on songs, from their library or the catalog, and a mix with it plays every song that has it, also those outside one's own library. Everybody may rename and recolour a shared tag unless its owner switches that off; sharing and deleting stay with the owner.
- Listening in on songs in the settings of a tag: a clip of 30 seconds plays on the device that shows the card, without touching a player or its queue.
- Former songs in the settings: every song outside the library that the profile knows something about, removed ones and others rated or tagged, with rating, tags, dates and plays, sorted and filtered. From there a song is played, taken back into the library, linked, or forgotten for good. Buttons empty the list of songs removed more than 30 days, six months or a year ago, or all of it, after a question with the numbers. The list of unlinked songs is part of it now.

- Rotation remembers an interruption: when something else replaces the queue, the player offers "Resume" (the mix goes on after what plays now) and, for ten minutes, "Undo", which brings the queue from before back with Rotation's part. It survives a restart.
- A repair in Home Assistant before the Music Assistant token runs out: a warning 30 days ahead, an error 7 days ahead, and fixing it opens the sign-in for a new token. The date is also on the library sensor and in the card's settings for admins.
- Discover: the Library tab starts with new releases of followed artists, the provider's picks for the main profile (such as Apple Music's stations for you), artists similar to the ones you love that you do not have yet, new songs by them, and what was played lately. Suggestions are kept for six hours and can be reloaded.
- Following artists: from an artist's view or menu, or automatically for artists with 2, 3 or 5 hearts. Mixtape looks for new albums and singles every day and tells each profile in a notification. Followed artists are listed in the settings.
- Shuffle: albums, playlists, artists and tags play in a random order from their view or menu, without Music Assistant's own shuffle.
- A visible "Add to library" button in the player for a song that is not in the library, for example from one of the provider's automatic playlists.
- Access for the Mixtape app: an app signed in with Home Assistant gets a Music Assistant token for its own Sendspin player from Mixtape, with the addresses where it reaches Music Assistant. The tokens belong to a Music Assistant user "Mixtape App" with normal rights that Mixtape creates, one per device, renewed before they run out and revoked when the app signs out.

### Changed

- Zero stars are gone: zero means not rated, the lowest rating is half a star. Old zero ratings become unrated.
- Rotation keeps ten songs waiting after the one that plays and refills on every change; songs left from a stopped Rotation are replaced when it starts again. It waits a few seconds after a skip before it touches the queue.
- Genres are cleaned of blanks, stray quotes and doubles.
