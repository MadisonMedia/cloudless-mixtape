"""Mixtape's own playlists: taken over from Music Assistant, changed on either side, mirrored back."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack


@pytest.fixture
def songs(library: Library) -> list[int]:
    run = library.begin_sync()
    results = library.upsert_tracks(
        [
            BackendTrack(item_id=str(i), uri=f"library://track/{i}", title=f"Song {i}", artists=["A"], duration=200 + i)
            for i in range(1, 5)
        ],
        run,
    )
    library.finish_sync(run)
    return [result.song_id for result in results]


def test_taking_over_and_comparing(library: Library, songs: list[int]) -> None:
    one, two, three, four = songs
    main = library.main_profile
    assert library.take_backend_playlists(main, [{"item_id": "7", "name": "Road trip", "songs": [one, two]}]) == []
    (playlist,) = library.own_playlists()
    assert (playlist["name"], playlist["songs"], playlist["mirror"], playlist["linked"]) == ("Road trip", 2, True, True)
    pid = playlist["id"]

    # Changed at the service only: Mixtape takes it
    library.clock["now"] += 10
    assert library.take_backend_playlists(main, [{"item_id": "7", "name": "Road trip", "songs": [two, three]}]) == []
    assert library.playlist_song_ids(pid) == [two, three]

    # Changed in Mixtape: Mixtape's version goes back
    library.clock["now"] += 10
    library.change_own_playlist(pid, Actor(), add=[four], remove_positions=[0])
    (plan,) = library.take_backend_playlists(main, [{"item_id": "7", "name": "Road trip", "songs": [two, three]}])
    assert (plan["item_id"], plan["songs"]) == ("7", [three, four])
    library.playlist_mirrored(pid, "7", [three, four])
    assert library.take_backend_playlists(main, [{"item_id": "7", "name": "Road trip", "songs": [three, four]}]) == []

    # Deleted at the service: stays in Mixtape, not made again
    assert library.take_backend_playlists(main, []) == []
    (playlist,) = library.own_playlists()
    assert not playlist["linked"] and not playlist["mirror"]


def test_own_playlists_are_created_at_the_service(library: Library, songs: list[int]) -> None:
    pid = library.create_own_playlist("Mine", songs[:2])
    (plan,) = library.take_backend_playlists(library.main_profile, [])
    assert (plan["playlist_id"], plan["item_id"], plan["songs"]) == (pid, None, songs[:2])
    quiet = library.create_own_playlist("Only here", [], mirror=False)
    assert all(plan["playlist_id"] != quiet for plan in library.take_backend_playlists(library.main_profile, []))


def test_editing(library: Library, songs: list[int]) -> None:
    pid = library.create_own_playlist("  Mix  ", songs)
    assert library.own_playlists()[0]["name"] == "Mix"
    library.change_own_playlist(pid, Actor(), order=list(reversed(songs)), name="Mix 2")
    assert library.playlist_song_ids(pid) == list(reversed(songs))
    with pytest.raises(ValueError):
        library.change_own_playlist(pid, Actor(), order=[songs[0]])
    tracks = library.own_children("playlist", str(pid))["tracks"]
    assert [track["position"] for track in tracks] == [0, 1, 2, 3]
    anna = library.create_profile("Anna")
    with pytest.raises(KeyError):
        library.playlist_song_ids(pid, anna)
    library.delete_own_playlist(pid, Actor())
    assert library.own_playlists() == []


def test_sharing_with_all_profiles(library: Library, songs: list[int]) -> None:
    one, two, three, _ = songs
    main = library.main_profile
    other = library.create_profile("Kim")
    main_name = next(entry["name"] for entry in library.profiles() if entry["id"] == main)
    pid = library.create_own_playlist("Party", [one, two])

    # Not shared: the other profile does not see it
    assert library.own_playlists(other) == []
    with pytest.raises(KeyError):
        library.playlist_song_ids(pid, other)

    # Shared to play: seen with its owner, played, but not changed
    library.change_own_playlist(pid, Actor(main), shared=True)
    (seen,) = library.own_playlists(other)
    assert (seen["own"], seen["owner_name"], seen["can_edit"]) == (False, main_name, False)
    assert library.playlist_song_ids(pid, other) == [one, two]
    (item,) = library.playlist_items(other)
    assert item["editable"] is False and item["owner_name"] == main_name
    with pytest.raises(PermissionError):
        library.change_own_playlist(pid, Actor(other), add=[three])
    with pytest.raises(PermissionError):
        library.change_own_playlist(pid, Actor(other), shared=False)
    with pytest.raises(PermissionError):
        library.delete_own_playlist(pid, Actor(other))

    # Others may change it: songs and name, not sharing, mirroring or deleting
    library.change_own_playlist(pid, Actor(main), editable=True)
    library.change_own_playlist(pid, Actor(other), add=[three], name="Party!")
    assert library.playlist_song_ids(pid) == [one, two, three]
    (mine,) = library.own_playlists(main)
    assert mine["name"] == "Party!" and mine["own"] is True
    with pytest.raises(PermissionError):
        library.change_own_playlist(pid, Actor(other), mirror=False)
    with pytest.raises(PermissionError):
        library.delete_own_playlist(pid, Actor(other))

    # The owner takes it back
    library.change_own_playlist(pid, Actor(main), shared=False)
    assert library.own_playlists(other) == []
