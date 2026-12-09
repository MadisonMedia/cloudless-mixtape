"""Who leads a library: switching to Mixtape and back, and comparing each account in its direction."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core import modes
from custom_components.cloudless_mixtape.core.library import FORMER_OLD_LIBRARY, Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack

APPLE = "apple_music--matt"
SPOTIFY = "spotify--matt"


def track(item_id: str, title: str, accounts: list[str], **kwargs) -> BackendTrack:
    return BackendTrack(
        item_id=item_id,
        uri=f"library://track/{item_id}",
        title=title,
        artists=["Artist"],
        accounts=accounts,
        duration=200 + int(item_id),
        **kwargs,
    )


def sync(library: Library, tracks: list[BackendTrack]) -> dict[str, int]:
    run = library.begin_sync()
    library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return library.process_account_changes()


def titles(library: Library, profile: int | None = None) -> set[str]:
    rows = library.db.conn.execute(
        """SELECT s.title FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
           WHERE ps.profile_id = ? AND ps.in_library = 1""",
        (library._pid(profile),),
    ).fetchall()
    return {row["title"] for row in rows}


def song(library: Library, title: str) -> int:
    return int(library.db.conn.execute("SELECT id FROM songs WHERE title = ?", (title,)).fetchone()["id"])


def pushes(library: Library) -> set[tuple[str, str, str]]:
    return {(p["account"], p["action"], library.get_song(p["song_id"])["title"]) for p in library.pending_pushes()}


BASE = [
    track("1", "One", [APPLE], provider_ids=[("apple_music", "a1")]),
    track("2", "Two", [APPLE], provider_ids=[("apple_music", "a2")]),
]


@pytest.fixture
def base(library: Library) -> Library:
    sync(library, BASE)
    return library


def test_the_backend_leads_by_default(base: Library) -> None:
    state = base.mode_state()
    assert (state["mode"], state["can_switch"], state["songs"], state["only_mixtape"]) == ("ma", True, 2, 0)
    assert base.backend_leads()
    (account,) = state["accounts"]
    assert (account["effective_direction"], account["effective_on_removed"]) == ("both", "report")


def test_take_over_and_compare_both_ways(base: Library) -> None:
    result = base.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    assert result["songs"] == 2 and not base.backend_leads()
    # Mixtape's own changes: out of the library here, queued for the backend
    base.set_many_in_library([song(base, "Two")], False, Actor())
    assert base.library_pushes(base.main_profile, [song(base, "Two")], False) == 1
    assert pushes(base) == {(APPLE, "remove", "Two")}
    # The backend drops it a little later: nothing more happens
    counts = sync(base, BASE[:1])
    assert counts == {"added": 0, "removed": 0, "reported": 0, "readded": 0}
    # A song added at the service comes in; one dropped there is asked about
    counts = sync(base, [track("3", "Three", [APPLE])])
    assert (counts["added"], counts["reported"]) == (1, 1)
    assert titles(base) == {"One", "Three"}
    (question,) = [item for item in base.open_items() if item["kind"] == modes.OPEN_ACCOUNT_REMOVED]
    assert question["song"]["title"] == "One" and question["data"]["account"] == APPLE
    base.resolve_open_item(question["id"], "remove")
    assert titles(base) == {"Three"}


def test_the_sync_no_longer_decides_a_mixtape_library(base: Library) -> None:
    base.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    base.set_account_sync(APPLE, modes.DIRECTION_READ, modes.REMOVED_REMOVE)
    counts = sync(base, BASE[:1])
    assert counts["removed"] == 1 and titles(base) == {"One"}
    former = base.former(which="all")["items"]
    assert former[0]["removed_reason"] == modes.REASON_ACCOUNT
    # Reading only: Mixtape's own removals tell the service nothing
    base.set_many_in_library([song(base, "One")], False, Actor())
    assert base.library_pushes(base.main_profile, [song(base, "One")], False) == 0


def test_mirror_puts_back_what_the_service_dropped(base: Library) -> None:
    base.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    base.set_account_sync(APPLE, modes.DIRECTION_MIRROR, None)
    counts = sync(base, BASE[:1])
    assert counts["readded"] == 1 and titles(base) == {"One", "Two"}
    (push,) = base.pending_pushes()
    assert (push["action"], push["provider"], push["provider_ids"]) == ("add", "apple_music", ["a2"])
    base.push_done(push["account"], push["song_id"])
    assert base.pending_pushes() == []
    # Mirroring takes nothing from the service
    assert sync(base, [*BASE, track("3", "Three", [APPLE])])["added"] == 0


def test_start_empty_and_resume(base: Library) -> None:
    base.switch_mode(None, modes.MODE_MIXTAPE, modes.EMPTY)
    assert titles(base) == set()
    old = base.former(which=FORMER_OLD_LIBRARY)
    assert old["total"] == 2
    base.set_many_in_library([song(base, "One")], True, Actor())
    assert base.mode_state()["old"] == 1

    # Back to the backend: what only Mixtape has stays as a category, the rest shows up again
    state = base.mode_state()
    assert (state["only_mixtape"], state["only_backend"]) == (0, 1)
    base.switch_mode(None, modes.MODE_MA, only_backend=modes.ONLY_MA_SHOW)
    assert titles(base) == {"One", "Two"} and base.backend_leads()
    assert base.mode_state()["saved"] == 1

    # And again to Mixtape, where it left off
    base.switch_mode(None, modes.MODE_MIXTAPE, modes.RESUME)
    assert titles(base) == {"One"}


def test_back_to_the_backend_with_choices(base: Library) -> None:
    base.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    sync(base, [*BASE, track("4", "Four", [])])  # an entry no account names
    extra = base.song_for_track(track("5", "Five", [], provider_ids=[("apple_music", "a5")]), True)
    base.set_many_in_library([extra], True, Actor())
    base.set_many_in_library([song(base, "Two")], False, Actor())
    base.switch_mode(None, modes.MODE_MA, only_mixtape=modes.ONLY_MIXTAPE_ADD, only_backend=modes.ONLY_MA_REMOVE)
    assert pushes(base) == {(APPLE, "add", "Five"), (APPLE, "remove", "Two")}
    assert "Five" in titles(base)  # until the backend has it

    base.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    base.switch_mode(None, modes.MODE_MA, only_mixtape=modes.ONLY_MIXTAPE_KEEP)
    kept = base.former(which=modes.REASON_MIXTAPE_LIBRARY)["items"]
    assert [item["title"] for item in kept] == ["Five"]


def test_profiles_without_accounts_cannot_switch(library: Library) -> None:
    anna = library.create_profile("Anna")
    with pytest.raises(ValueError, match="no_accounts"):
        library.switch_mode(anna, modes.MODE_MIXTAPE)
    assert not library.mode_state(anna)["can_switch"]


def test_a_second_account_mirrors_by_default(base: Library) -> None:
    sync(base, [*BASE, track("9", "Nine", [SPOTIFY])])
    accounts = {a["id"]: a["effective_direction"] for a in base.account_settings()}
    assert accounts == {APPLE: "both", SPOTIFY: "mirror"}
    with pytest.raises(ValueError):
        base.set_account_sync(APPLE, "sideways", None)
