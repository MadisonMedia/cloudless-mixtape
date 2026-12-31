# Changelog

## 0.1.0b1

The first release, as an early beta. It needs Home Assistant 2026.10 and Music Assistant 2.10, or newer. Restart Home Assistant after installing and reload the browser.

### Added

- Setup with the address of Music Assistant and a token; signing in again when the token stops working.
- An own database in `/config/cloudless_mixtape/` with songs, identifiers, ratings, favorites, dates and plays. It is written out completely before every backup.
- Library comparison with Music Assistant: at once on every change, and in full at an interval (60 minutes by default).
- Songs are recognised by catalog id, ISRC, MusicBrainz id, or artist, title and duration. They keep their data when they leave the library.
- Favorites in both directions, restored after a rebuild of Music Assistant. With stars, heart and rating follow each other at a threshold of three, four or five stars.
- A play log with one entry per listen.
- A sensor with the number of songs and the state of the comparison.
- Rating: the actions `rate` and `set_favorite`, for the song a player is playing or a song by id. Songs outside the library can be rated too. Hearts or stars is a setting. Heart and stars always agree at the threshold, so switching between them loses no rating.
- A sensor per player with the rating of the current song, its heart and whether Rotation runs.
- Rotation, the weighted mix: the actions `start_rotation`, `set_rotation`, `adjust_rotation` and `stop_rotation`. Weights by rating and age, filters, presets, an optional repeat guard and artist distance. The queue keeps what you put in ahead of what Rotation draws, and is refilled as songs pass. On a start, a long list of waiting songs is replaced; the card asks first.
- The player card, added to the dashboards by the integration: cover, controls, seeking, swiping, stars or heart with undo, the queue in the two parts "Queued by you" and "Automatic", the Mix tab with presets, weighting, filters and the preview, the rating settings, five sizes, a large player over the whole screen, and a visual editor. German and English.
- Lyrics in the card that follow the song, from Music Assistant or, if allowed, from LRCLIB.
- A menu in the card with a sleep timer, "More like this", "Why this song?", adding to the library or to a playlist, and Music Assistant's shuffle and repeat.
- Suggestions after a pause and in the start view: recently played playlists and albums.
- Groups and "Listen along" among the devices; playing a library item on another device.
- Statistics in the settings; a curve of the weight by age in the Mix tab.
- Rotation: a playlist as the source, a rating round with only unrated songs, and learning from skips (off by default).
- Voice commands for Assist in German and English, presets written into Music Assistant playlists, and the large player as a sidebar page. All three are options, off by default.
- Lite mode for weak displays.
- The card's Library tab: playlists, albums, artists and tracks with a favorites filter, a search across the library and the provider's catalog, detail views, and playing now, next or at the end. Tracks show Mixtape's rating, heart and whether they are in the library.
- Pictures that only Music Assistant can serve, such as the covers of most playlists, are passed on by Home Assistant, so they also show away from home.
- A websocket API for the player card and apps: live state, rating, lookups for list rows, Rotation, presets, the queue and a preview of how often songs come up.
- Swipe actions in queue and library with visible actions: a short swipe offers buttons, a full swipe acts at once; removing from the library asks first (can be switched off) and can be undone; removed rows stay a moment with Undo. Rows show their actions right away on wide cards, and lists rate through a small rating window.
- Drag and drop in the queue; "More like this" from similar tracks and the hits of similar artists, from the catalog or only your library, to play at once, next or later; a new playlist from "Add to playlist"; a lyrics offset per player.
- Animations throughout the card, a short confirmation with Undo for every action, and a notice with "Reload" when the card is older than the integration.
- Devices, in a window that opens from the player's name: the player shown on top with its song, controls and volume, its group with a group volume, bringing the music of another player here, other groups as blocks, other players on one line ordered by room, device icons, covers, mute, play and pause, and unreachable players folded away. A device can be marked as this device, so the page starts with it there.
- Kept groups: saved under a name, brought back with one tap, renamed, edited, with Rotation, a group sleep timer and splitting up in their menu. An active kept group holds its members, also speakers that are away, brings them back when they are free, and shows changes made by hand to keep or reset.
- “Play from here” in the library: a song and up to 500 behind it, from the tracks, an album, a playlist, an artist or a tag, in the order the list shows. It can also be what a tap on a song does.
- The sidebar page fits phones: an app-like tab bar, and the top folds into a slim bar while scrolling.
- Sliders move only on a clear sideways drag, so scrolling over them changes nothing.
- Brand icon: two cassettes, one in front of the other.
- Profiles: everybody who signs in to Home Assistant has their own ratings, hearts, plays, presets, rating settings and library. The owner of Home Assistant has the main profile, the only one whose library and hearts are kept in step with Music Assistant; the libraries of the others live in Mixtape. Further Home Assistant users can act as an existing profile, for example the user of a shared screen.
- A player plays for whoever started the music on it, otherwise for a default of its own: plays, the sensor and voice commands follow that profile.
- The actions `rate`, `set_favorite`, `start_rotation`, `set_rotation`, `play_tag` and `export` take an optional `profile`. Only admins and automations act in another person's profile.
- Profiles in the card: the settings show the own profile with its name, and a profile with a library of its own can take over the songs of another profile, all or only the favorites. Admins choose which profile each Home Assistant user acts as, delete profiles and set whom each player plays for by default. Everybody chooses hearts or stars for their own profile.
- A library of its own in the Library tab: tracks, albums and artists come from Mixtape, with search, covers and hearts; whole albums go in and out, with an exact undo. The player shows whom it plays for when that is somebody else.
- A change log: every rating, heart, preset, setting, link and change to a library is written down with time, person, profile and where it came from, also changes made in Music Assistant or at the provider. Bigger changes such as a new threshold are one entry with their songs as parts. Entries are kept for a year unless an admin chooses otherwise.
- The history in the settings: the change log by day, filtered by time, kind, origin and person, for admins across all profiles; bigger changes fold open. Single changes, everything shown, or everything since a moment can be taken back after a preview, with conflicts chosen one by one. A value that was changed again since stays unless chosen otherwise; hearts, the library and playlist additions are set back at Music Assistant too. Taking back is an entry itself and can be taken back.
- A notification when somebody changes another person's profile, one per person and profile, kept current for the day.
- Tags: words of your own such as "Party", "sad" or "German", with a colour, in every profile. They are given in the rating window, from the menu, to all songs of an album, a playlist or an artist at once, and to songs chosen in a list. Songs show their tags. A mix picks songs with one of some tags, with all of them, or without some. The Library tab lists the tags, and each opens and plays like a playlist. Tagging is in the change log and can be taken back, a deleted tag included.
- Shared tags: a tag can be shared with every profile. Everybody can put it on songs, from their library or the catalog, and a mix with it plays every song that has it, also those outside one's own library. Everybody may rename and recolour a shared tag unless its owner switches that off; sharing and deleting stay with the owner.
- Listening in on songs in the settings of a tag: a clip of 30 seconds plays on the device that shows the card, without touching a player or its queue.
- Former songs in the settings: every song outside the library that the profile knows something about, removed ones and others rated or tagged, with rating, tags, dates and plays, sorted and filtered. From there a song is played, taken back into the library, linked, or forgotten for good. Buttons empty the list of songs removed more than 30 days, six months or a year ago, or all of it, after a question with the numbers.
- Rotation remembers an interruption: when something else replaces the queue, the player offers "Resume" (the mix goes on after what plays now) and, for ten minutes, "Undo", which brings the queue from before back with Rotation's part. It survives a restart.
- A repair in Home Assistant before the Music Assistant token runs out: a warning 30 days ahead, an error 7 days ahead, and fixing it opens the sign-in for a new token. The date is also on the library sensor and in the card's settings for admins.
- Discover: the Library tab starts with new releases of followed artists, the provider's picks for the main profile (such as Apple Music's stations for you), artists similar to the ones you love that you do not have yet, new songs by them, and what was played lately. Suggestions are kept for six hours and can be reloaded.
- Following artists: from an artist's view or menu, or automatically for artists with 2, 3 or 5 songs that are loved or rated well. Mixtape looks for new albums and singles every day and tells each profile in a notification. Followed artists are listed in the settings.
- Shuffle: albums, playlists, artists and tags play in a random order from their view or menu, without Music Assistant's own shuffle.
- A visible "Add to library" button in the player for a song that is not in the library, for example from one of the provider's automatic playlists.
- Groundwork for a Mixtape app, which is not released yet: an app signed in with Home Assistant gets a Music Assistant token for its own Sendspin player from Mixtape, with the addresses where it reaches Music Assistant. The tokens belong to a Music Assistant user "Mixtape App" with normal rights that Mixtape creates, one per device, renewed before they run out and revoked when the app signs out.
- **Light show:** lights go with the music, chosen in the player with the lamp button. Areas from Home Assistant or of your own, each with its own mode: Mood, Gentle, Balanced, Party, or one you make. Color lights on a paired Hue bridge follow the beat, up to ten at once; all others change slowly. Colors come from the cover, by strength, from a palette or are white only. The previous light comes back on pause and at the end, and a light somebody changes in Home Assistant leaves the show. Calmer or stronger per song, a memory of how strong each song is, an offset per area, and never more than three flashes a second. Also as the actions `start_light_show` and `stop_light_show`.
- **Party:** a view over the whole screen with the song, what comes next, the guests' requests and the code to join, in four looks: cover, karaoke, stage and poster. Parties start and end in Mixtape, with a preset for when nobody requests anything, limits for guests, and an automatic end after a time without use. It uses the Party plugin of Music Assistant. Admins set who may start one.
- **Import** of Apple Music and iTunes (XML), CSV and text lists, Spotify's streaming history, ListenBrainz, `.scrobbler.log` and OML, with a preview, questions for unsure matches, a later search for songs that were not found, and taking back a whole import.
- **Export** as OML (Open Media Library) with everything Mixtape knows, as CSV of songs or plays, and of tags as JSPF, M3U8 or XSPF playlists, from the settings or with the action `export`. A regular export writes a file at night when something changed.
- **Mixtape can lead the library.** A profile chooses whether Music Assistant or Mixtape leads. When Mixtape does, each account is compared in a direction of its own, playlists become Mixtape's and are mirrored back, and songs an account holds beyond the library can be removed there.
- Accounts of music services belong to profiles, with an order of services to play from, sharing between profiles, and a list of songs no service can play, which Rotation passes over.
- Folders with own files are a catalog for everybody, and a file joins the same song of a streaming service.
- Versions of a song form one title: remasters, edits, remixes and live recordings are recognised and grouped as much as you like, with a preferred version and versions that never play. The info view of a song shows them.
- Corrections by hand of title, artists, album, genres, year and kind of version, and "Open questions" for probable duplicates and unsure matches.
- Playlists can be shared with all profiles, to play or also to change.
- The settings are an overview with a page for each topic. It holds what a tap on a song does, asking before replacing what plays, the start view, notifications to Home Assistant or a phone, the rows of Discover, permissions, and display choices for each device.
- The player's menu goes to the album and the artists, follows an artist, removes the song from the library and stops playing it.
- Lists sort by name, date added, release or rating, and a tag plays in the order its list shows. The action `play_tag` and a voice command play a tag.
- Cyrillic names as the service writes them, in German spelling or both, found under either name.
- Mixtape follows Music Assistant to a new address, and the address can be changed without setting Mixtape up again.
- A second build of the card for old browsers and televisions (from Chrome 68 and Safari 15), and compressed files, so a browser loads about a quarter of the bytes.
