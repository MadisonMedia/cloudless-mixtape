"""Tags and former songs: words of one's own to pick songs by, and what is left of songs outside the library."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack
from custom_components.cloudless_mixtape.core.rotation import normalize_settings, weigh

DAY = 86400


def track(item_id: str, title: str, artist: str = "Element of Crime", **kwargs) -> BackendTrack:
    return BackendTrack(
        item_id=item_id,
        uri=f"library://track/{item_id}",
        title=title,
        artists=[artist],
        **{"provider_ids": [("apple_music", f"a{item_id}")], **kwargs},
    )


def sync(library: Library, tracks: list[BackendTrack]) -> list[int]:
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return [result.song_id for result in results]


def picked(library: Library, profile: int, **settings) -> set[int]:
    settings = normalize_settings(settings)
    candidates = library.candidates(profile, settings["tags"])
    return {candidate.song_id for candidate, _, _ in weigh(candidates, settings, "stars", library.clock["now"])}


def test_tags_are_made_named_and_coloured(library: Library) -> None:
    me = Actor(library.main_profile)
    sad = library.save_tag("  sad ", "blue", actor=me)
    assert (sad["name"], sad["color"], sad["shared"], sad["own"], sad["songs"]) == ("sad", "blue", False, True, 0)
    with pytest.raises(ValueError, match="tag_exists"):
        library.save_tag("SAD", actor=me)
    with pytest.raises(ValueError):
        library.save_tag("   ", actor=me)
    assert library.save_tag("Ruhig", "chartreuse", actor=me)["color"] == ""  # only colours of the palette
    renamed = library.save_tag("traurig", "teal", sad["id"], me)
    assert (renamed["id"], renamed["name"], renamed["color"]) == (sad["id"], "traurig", "teal")
    assert [tag["name"] for tag in library.tags()] == ["Ruhig", "traurig"]

    # Another person has their own tags and does not see these
    other = library.create_profile("Lena")
    assert library.tags(other) == []
    assert library.save_tag("sad", actor=Actor(other))["name"] == "sad"
    with pytest.raises(KeyError):
        library.save_tag("mine now", tag_id=sad["id"], actor=Actor(other))


def test_tagging_songs_and_mixing_by_tags(library: Library) -> None:
    me = Actor(library.main_profile)
    ids = sync(library, [track(str(n), f"Song {n}") for n in range(1, 7)])
    sad = library.save_tag("sad", actor=me)["id"]
    calm = library.save_tag("ruhig", actor=me)["id"]
    german = library.save_tag("deutsch", actor=me)["id"]
    indie = library.save_tag("indie", actor=me)["id"]

    assert library.set_tags(ids[:2], add=[sad, calm], actor=me) == 2
    assert library.set_tags(ids[2:4], add=[calm], actor=me) == 2
    assert library.set_tags([ids[0], ids[4]], add=[german, indie], actor=me) == 2
    assert library.set_tags([ids[5]], add=[german], actor=me) == 1
    assert library.set_tags([ids[5]], add=[german], actor=me) == 0  # nothing changes twice

    assert library.tag_state(ids[:3]) == {"songs": 3, "tags": {sad: 2, calm: 3, german: 1, indie: 1}}
    assert library.lookup(["library://track/1"])["library://track/1"]["tags"] == sorted(
        [sad, calm, german, indie], key=lambda tag: library.get_tag(tag)["name"]
    )
    assert {tag["name"]: tag["songs"] for tag in library.tags()} == {"deutsch": 3, "indie": 2, "ruhig": 4, "sad": 2}

    everything = set(ids)
    assert picked(library, 1) == everything
    assert picked(library, 1, tags=[sad, calm]) == set(ids[:4])  # one of them
    assert picked(library, 1, tags=[german, indie], tags_match="all") == {ids[0], ids[4]}  # both
    assert picked(library, 1, tags_without=[calm]) == {ids[4], ids[5]}
    assert picked(library, 1, tags=[calm], tags_without=[sad]) == {ids[2], ids[3]}
    # A tag cannot be wanted and unwanted at once
    cleaned = normalize_settings({"tags": [sad, "x", sad], "tags_without": [sad, calm], "tags_match": "most"})
    assert (cleaned["tags"], cleaned["tags_without"], cleaned["tags_match"]) == ([sad], [calm], "any")

    # Taking a tag off, and taking that back
    assert library.set_tags(ids[:2], remove=[sad], actor=me) == 2
    assert picked(library, 1, tags=[sad]) == set()
    entry = library.changes(kind="tag", limit=1)[0]
    assert entry["parts"] == 2 and entry["new"]["removed"] == ["sad"]
    library.undo([entry], me)
    assert picked(library, 1, tags=[sad]) == set(ids[:2])


def test_undo_takes_back_only_what_changed(library: Library) -> None:
    me = Actor(library.main_profile)
    (song,) = sync(library, [track("1", "Delmenhorst")])
    sad = library.save_tag("sad", actor=me)["id"]
    calm = library.save_tag("ruhig", actor=me)["id"]
    library.set_tags([song], add=[sad], actor=me)
    first = library.changes(kind="tag", limit=1)[0]
    library.set_tags([song], add=[calm], actor=me)
    # Taking back the first leaves the second alone
    result = library.undo([first], me)
    assert result["steps"] == 1 and not result["conflicts"]
    assert library.tag_state([song])["tags"] == {calm: 1}

    # A tag that came and was used meanwhile: a conflict, unless forced
    created = next(entry for entry in library.changes(kind="tag") if entry["subject"] == f"tag:{calm}")
    assert library.undo([created], me, preview=True)["conflicts"][0]["current"] == {"songs": 1}
    library.undo([created], me, force=True)
    assert library.get_tag(calm) is None


def test_a_deleted_tag_comes_back_with_its_songs(library: Library) -> None:
    me = Actor(library.main_profile)
    ids = sync(library, [track(str(n), f"Song {n}") for n in range(1, 4)])
    party = library.save_tag("Party", "pink", actor=me)["id"]
    library.set_tags(ids, add=[party], actor=me)
    preset = library.save_preset("Feier", normalize_settings({"tags": [party]}), None, me)

    assert library.delete_tag(party, me) == 3
    assert library.get_tag(party) is None
    assert library.tag_state(ids)["tags"] == {}
    assert library.get_preset(preset)["settings"]["tags"] == []  # the mix forgets it

    deleted = library.changes(kind="tag", limit=1)[0]
    assert deleted["parts"] == 3 and deleted["new"] is None
    result = library.undo([deleted], me)
    assert result["steps"] == 4 and not result["conflicts"] and not result["impossible"]
    assert library.get_tag(party)["name"] == "Party"
    assert library.tag_state(ids)["tags"] == {party: 3}

    # And taking back the taking back deletes it again
    undo = library.changes(kind="undo", limit=1)[0]
    library.undo([undo], me)
    assert library.get_tag(party) is None


def test_shared_tags_belong_to_everybody(library: Library) -> None:
    me = Actor(library.main_profile)
    lena = Actor(library.create_profile("Lena"))
    ids = sync(library, [track(str(n), f"Song {n}") for n in range(1, 5)])
    library.set_many_in_library([ids[3]], True, lena)
    birthday = library.save_tag("80. Geburtstag", "yellow", actor=me, shared=True)["id"]
    mine = library.save_tag("nur meins", actor=me)["id"]

    seen = {tag["name"]: tag for tag in library.tags(lena.profile_id)}
    assert list(seen) == ["80. Geburtstag"]
    assert seen["80. Geburtstag"]["shared"] is True and seen["80. Geburtstag"]["own"] is False
    assert seen["80. Geburtstag"]["can_edit"] is True  # shared tags are open to everybody by default
    renamed = library.save_tag("Opas 80.", "green", birthday, lena)
    assert (renamed["name"], renamed["color"], renamed["shared"]) == ("Opas 80.", "green", True)
    with pytest.raises(PermissionError):
        library.save_tag("Opas 80.", "green", birthday, lena, shared=False)  # sharing stays the owner's
    with pytest.raises(PermissionError):
        library.save_tag("Opas 80.", "green", birthday, lena, editable=False)
    with pytest.raises(PermissionError):
        library.delete_tag(birthday, lena)
    rename = library.changes(profile=lena.profile_id, kind="tag", limit=1)[0]
    library.undo([rename], lena)
    assert library.get_tag(birthday, me.profile_id)["name"] == "80. Geburtstag"
    # The owner can close it: then only the owner changes it
    library.save_tag("80. Geburtstag", "yellow", birthday, me, editable=False)
    assert library.get_tag(birthday, lena.profile_id)["can_edit"] is False
    with pytest.raises(PermissionError):
        library.save_tag("Geburtstag", tag_id=birthday, actor=lena)
    with pytest.raises(KeyError):
        library.set_tags([ids[0]], add=[mine], actor=lena)  # not hers to use

    # Everybody tags with it, from their library or not
    library.set_tags([ids[0]], add=[birthday], actor=me)
    library.set_tags([ids[1], ids[3]], add=[birthday], actor=lena)
    assert library.tag_state(ids, me.profile_id)["tags"] == {birthday: 3}
    assert library.song_tags([ids[1]], [1, lena.profile_id]) == {(1, ids[1]): [birthday], (2, ids[1]): [birthday]}

    # A mix with a shared tag plays every song that has it, also those outside one's library
    assert picked(library, lena.profile_id, tags=[birthday]) == {ids[0], ids[1], ids[3]}
    assert picked(library, lena.profile_id) == {ids[3]}
    tracks = library.own_children("tag", str(birthday), lena.profile_id)["tracks"]
    assert [entry["song_id"] for entry in tracks] == [ids[0], ids[1], ids[3]]
    assert [entry["in_library"] for entry in tracks] == [False, False, True]

    # Not shared any more: other people's mixes forget it
    preset = library.save_preset("Feier", normalize_settings({"tags": [birthday]}), None, lena)
    library.save_tag("80. Geburtstag", "yellow", birthday, me, shared=False)
    assert library.tags(lena.profile_id) == []
    assert library.get_preset(preset, lena.profile_id)["settings"]["tags"] == []


def test_own_tags_of_another_profile_show_its_library_only(library: Library) -> None:
    lena = Actor(library.create_profile("Lena"))
    ids = sync(library, [track(str(n), f"Song {n}") for n in range(1, 3)])
    library.set_many_in_library([ids[0]], True, lena)
    calm = library.save_tag("ruhig", actor=lena)["id"]
    library.set_tags(ids, add=[calm], actor=lena)
    assert [entry["song_id"] for entry in library.own_children("tag", str(calm), lena.profile_id)["tracks"]] == [ids[0]]
    assert library.tags(lena.profile_id)[0]["songs"] == 1
    assert picked(library, lena.profile_id, tags=[calm]) == {ids[0]}
    assert library.songs_of(f"mixtape://tag/{calm}", lena.profile_id) == [ids[0]]


def test_a_link_takes_the_tags_along(library: Library) -> None:
    me = Actor(library.main_profile)
    (old,) = sync(library, [track("1", "Weißes Papier")])
    calm = library.save_tag("ruhig", actor=me)["id"]
    library.set_tags([old], add=[calm], actor=me)
    (new,) = sync(library, [track("2", "Weißes Papier (Remaster)", provider_ids=[("apple_music", "b2")])])
    library.link(old, new, me)
    assert library.tag_state([new])["tags"] == {calm: 1}


def test_former_songs(library: Library) -> None:
    me = Actor(library.main_profile)
    ids = sync(library, [track(str(n), f"Song {n}", added_at=1_700_000_000 + n) for n in range(1, 6)])
    library.set_rating(ids[0], 100, me)
    calm = library.save_tag("ruhig", actor=me)["id"]
    library.set_tags([ids[1]], add=[calm], actor=me)
    library.add_play(ids[0], library.clock["now"], "kitchen", 200, True, profile=me.profile_id)
    library.clock["now"] += 10 * DAY
    sync(library, [track(str(n), f"Song {n}") for n in range(3, 6)])  # 1 and 2 leave
    library.clock["now"] += 50 * DAY
    sync(library, [track(str(n), f"Song {n}") for n in range(4, 6)])  # 3 leaves later

    page = library.former()
    assert [item["song_id"] for item in page["items"]] == [ids[2], ids[0], ids[1]]  # last removed first
    assert page["total"] == 3 and page["more"] is False
    first = next(item for item in page["items"] if item["song_id"] == ids[0])
    assert (first["rating"], first["favorite"], first["plays"], first["uri"]) == (
        100,
        True,
        1,
        "apple_music://track/a1",
    )
    assert first["removed_at"] == 1_800_000_000 + 10 * DAY
    assert next(item for item in page["items"] if item["song_id"] == ids[1])["tags"] == [calm]
    assert [item["song_id"] for item in library.former(rated=True)["items"]] == [ids[0]]
    assert [item["song_id"] for item in library.former(sort="title")["items"]] == ids[:3]
    assert [item["song_id"] for item in library.former(search="song 2")["items"]] == [ids[1]]
    assert library.former(which="never")["total"] == 0
    assert library.former(limit=2)["more"] is True

    # A song only rated from the catalog never was in the library
    catalog = library.song_for_track(
        BackendTrack(
            item_id="",
            uri="apple_music://track/x9",
            title="Katalog",
            artists=["Niemand"],
            provider_ids=[("apple_music", "x9")],
        ),
        create=True,
    )
    library.set_rating(catalog, 60, me)
    assert [item["song_id"] for item in library.former(which="never")["items"]] == [catalog]
    assert library.former(which="removed")["total"] == 3

    # Forgetting for good, those removed more than 30 days ago
    assert library.former_ids(removed_days=30) == [ids[0], ids[1]]
    assert library.purge(library.former_ids(removed_days=30), me, preview=True) == {"songs": 2, "rated": 1, "plays": 1}
    assert library.former()["total"] == 4  # a preview changes nothing
    assert library.purge(library.former_ids(removed_days=30), me) == {"songs": 2, "rated": 1, "plays": 1}
    assert library.get_song(ids[0]) is None  # nobody knows it and the backend does not have it
    assert library.get_song(ids[2]) is not None
    assert library.purge([ids[4]], me)["songs"] == 0  # songs in the library are left alone
    purge = library.changes(kind="purge", limit=1)[0]
    assert purge["new"] == {"songs": 2, "rated": 1, "plays": 1}
    assert library.undo([purge], me)["impossible"][0]["reason"] == "not_undoable"
    # Its history went with it
    assert all(entry["subject"] != f"song:{ids[0]}" for entry in library.changes(limit=500))


def test_former_songs_of_another_profile(library: Library) -> None:
    me = Actor(library.main_profile)
    lena = Actor(library.create_profile("Lena"))
    ids = sync(library, [track(str(n), f"Song {n}") for n in range(1, 3)])
    library.set_many_in_library(ids, True, lena)
    library.set_rating(ids[0], 80, lena)
    library.set_many_in_library(ids, False, lena)
    assert library.former(lena.profile_id)["total"] == 2
    assert library.former(me.profile_id)["total"] == 0
    library.purge([ids[0]], lena)
    # The main profile's library still has it: the song stays, Lena's knowledge goes
    assert library.get_song(ids[0], lena.profile_id)["rating"] is None
    assert library.former(lena.profile_id)["total"] == 1
