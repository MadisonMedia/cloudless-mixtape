"""Looking for songs in catalogs: mirroring onto a second service, and songs that cannot play."""

from __future__ import annotations

from custom_components.cloudless_mixtape.core import catalog, modes
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack

APPLE = "apple_music--matt"
SPOTIFY = "spotify--matt"


def track(item_id: str, title: str, accounts: list[str], **kwargs) -> BackendTrack:
    kwargs.setdefault("duration", 200 + int(item_id))
    return BackendTrack(
        item_id=item_id, uri=f"library://track/{item_id}", title=title, artists=["Artist"], accounts=accounts, **kwargs
    )


def found(title: str, item_id: str, duration: int, **kwargs) -> BackendTrack:
    return BackendTrack(
        item_id="",
        uri=f"spotify://track/{item_id}",
        title=title,
        artists=["Artist"],
        duration=duration,
        provider_ids=[("spotify", item_id)],
        **kwargs,
    )


def sync(library: Library, tracks: list[BackendTrack]) -> None:
    run = library.begin_sync()
    library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    library.process_account_changes()


def song(library: Library, title: str) -> int:
    return int(library.db.conn.execute("SELECT id FROM songs WHERE title = ?", (title,)).fetchone()["id"])


def test_best_match() -> None:
    wanted = {"title": "Heroes", "version": "", "artists": ["Artist"], "duration": 371, "isrcs": ["GB-AYK-77-00011"]}
    by_isrc = found("Helden", "x", 200, isrcs=["GBAYK7700011"])
    assert catalog.best_match(wanted, [by_isrc], "spotify") == (by_isrc, True)
    close = found("Heroes", "y", 372)
    assert catalog.best_match(wanted, [close], "spotify") == (close, True)
    far = found("Heroes", "z", 379)
    assert catalog.best_match(wanted, [far], "spotify") == (far, False)
    live = found("Heroes - Live", "l", 371)
    assert catalog.best_match(wanted, [live], "spotify") == (live, False)
    assert catalog.best_match(wanted, [found("Low", "w", 371)], "spotify") == (None, False)
    assert catalog.best_match(wanted, [close], "deezer") == (None, False)


def test_mirroring_a_second_service(library: Library) -> None:
    sync(
        library,
        [
            track("1", "One", [APPLE], provider_ids=[("apple_music", "a1"), ("spotify", "s1")]),
            track("2", "Two", [APPLE], provider_ids=[("apple_music", "a2")]),
            track("3", "Three", [APPLE], provider_ids=[("apple_music", "a3")]),
            track("9", "Nine", [SPOTIFY]),
        ],
    )
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    assert {a["id"]: a["effective_direction"] for a in library.account_settings()}[SPOTIFY] == "mirror"

    work = library.catalog_work()
    # One already has a Spotify id: queued at once; Two and Three are looked for
    assert {(p["account"], library.get_song(p["song_id"])["title"]) for p in library.pending_pushes()} == {
        (SPOTIFY, "One")
    }
    assert sorted(task["title"] for task in work) == ["Three", "Two"]
    assert all(task["reason"] == catalog.REASON_MIRROR for task in work)

    two = next(task for task in work if task["title"] == "Two")
    three = next(task for task in work if task["title"] == "Three")
    assert library.catalog_found(two, found("Two", "s2", 202), True) == "found"
    assert library.catalog_found(three, found("Three", "s3", 212), False) == "asked"
    pushed = {library.get_song(p["song_id"])["title"] for p in library.pending_pushes()}
    assert pushed == {"One", "Two"}
    # Searched once a week only
    assert library.catalog_work() == []

    (question,) = [item for item in library.open_items() if item["kind"] == catalog.OPEN_CATALOG_MATCH]
    assert question["data"]["uri"] == f"{SPOTIFY}://track/s3"
    # Searched again, the same track is one question still
    assert library.catalog_found(three, found("Three", "s3", 212), False) == "asked"
    assert [item["id"] for item in library.open_items() if item["kind"] == catalog.OPEN_CATALOG_MATCH] == [
        question["id"]
    ]
    library.resolve_open_item(question["id"], "merge")
    assert {library.get_song(p["song_id"])["title"] for p in library.pending_pushes()} == {"One", "Two", "Three"}
    assert library.song_for_uri("spotify://track/s3") == song(library, "Three")


def test_a_song_kept_out_of_a_mirror_stays_out(library: Library) -> None:
    sync(
        library, [track("1", "One", [APPLE, SPOTIFY], provider_ids=[("spotify", "s1")]), track("9", "Nine", [SPOTIFY])]
    )
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    library.set_account_sync(SPOTIFY, modes.DIRECTION_MIRROR, modes.REMOVED_REPORT)
    sync(library, [track("1", "One", [APPLE], provider_ids=[("spotify", "s1")]), track("9", "Nine", [SPOTIFY])])
    (question,) = [item for item in library.open_items() if item["kind"] == modes.OPEN_ACCOUNT_REMOVED]
    library.resolve_open_item(question["id"], "keep")
    library.catalog_work()
    assert library.pending_pushes() == []


def test_songs_that_cannot_play_are_looked_for(library: Library) -> None:
    sync(library, [track("1", "One", [APPLE], provider_ids=[("apple_music", "a1")])])
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    lost = library.song_for_track(BackendTrack(item_id="", uri="x://track/1", title="Lost", artists=["Artist"]), True)
    library.set_many_in_library([lost], True, Actor())
    (task,) = library.catalog_work()
    assert (task["reason"], task["provider"], task["title"]) == (catalog.REASON_UNAVAILABLE, "apple_music", "Lost")
    apple = BackendTrack(
        item_id="", uri="apple_music://track/a7", title="Lost", artists=["Artist"], provider_ids=[("apple_music", "a7")]
    )
    assert library.catalog_found(task, apple, True) == "found"
    assert library.play_sources(None, [lost]) == {lost: f"{APPLE}://track/a7"}


def test_a_track_said_to_be_another_song_is_not_asked_about_again(library: Library) -> None:
    sync(library, [track("1", "One", [APPLE], provider_ids=[("apple_music", "a1")]), track("9", "Nine", [SPOTIFY])])
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    (task,) = library.catalog_work()
    assert library.catalog_found(task, found("One", "s1", 212), False) == "asked"
    (question,) = [item for item in library.open_items() if item["kind"] == catalog.OPEN_CATALOG_MATCH]
    library.resolve_open_item(question["id"], "apart")

    def asked() -> list[dict]:
        return [item for item in library.open_items() if item["kind"] == catalog.OPEN_CATALOG_MATCH]

    # The next search finds the same track: no question
    assert library.catalog_found(task, found("One", "s1", 212), False) == "missing"
    assert asked() == []
    # Another track is a new question, in the place of the old one
    assert library.catalog_found(task, found("One", "s7", 213), False) == "asked"
    (again,) = asked()
    assert again["id"] == question["id"] and again["data"]["item_id"] == "s7"
    # Not to be asked any more: nothing at all
    library.resolve_open_item(again["id"], "ignore")
    assert library.catalog_found(task, found("One", "s8", 214), False) == "missing"
    assert asked() == []


def test_a_file_spelling_the_song_otherwise_is_the_song_at_the_same_length() -> None:
    def found(title: str, artist: str, duration: int, item: str) -> BackendTrack:
        return BackendTrack(
            item_id="", uri=f"apple_music://track/{item}", title=title, artists=[artist], duration=duration,
            provider_ids=[("apple_music", item)],
        )  # fmt: skip

    def look(title: str, artist: str, duration: int, results: list[BackendTrack]) -> tuple[str | None, bool]:
        song = {"title": title, "artists": [artist], "duration": duration}
        track, sure = catalog.best_match(song, results, "apple_music", unnamed_version=True)
        return (track.uri if track else None), sure

    young = [found("We Are Young", "3OH!3", 198, "1")]
    assert look("WeAre Young", "3OH!3", 198, young) == ("apple_music://track/1", True)
    assert look(
        "Sharpest Lives", "My Chemical Romance", 200, [found("The Sharpest Lives", "My Chemical Romance", 200, "2")]
    )[1]
    assert look("Louise", "Eisblumen", 212, [found("Louise", "Eisblume", 212, "3")])[1]
    # A second off is no longer the same track, and another song of the same length is not either
    assert look("WeAre Young", "3OH!3", 205, young) == (None, False)
    assert look("Punkbitch", "Sada Baby", 231, [found("Punk Bitch", "3OH!3", 231, "4")]) == (None, False)


def test_a_version_in_words_mixtape_does_not_know_and_a_song_on_two_releases() -> None:
    def found(title: str, duration: int, item: str) -> BackendTrack:
        return BackendTrack(
            item_id="", uri=f"apple_music://track/{item}", title=title, artists=["Sha"], duration=duration,
            provider_ids=[("apple_music", item)],
        )  # fmt: skip

    twice = [found("Verdammt ich lieb' dich", 185, "1"), found("Verdammt Ich Lieb Dich", 185, "2")]
    song = {"title": "Verdammit Ich Lieb Dich", "artists": ["Sha"], "duration": 185}
    track, sure = catalog.best_match(song, twice, "apple_music", unnamed_version=True)
    assert track is not None and track.uri == "apple_music://track/1" and sure
    song = {"title": "Neider machen Leute (Version 2017)", "artists": ["Sha"], "duration": 147}
    assert catalog.best_match(song, [found("Neider machen Leute", 147, "3")], "apple_music", unnamed_version=True)[1]
