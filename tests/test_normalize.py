"""Names from different providers compare equal."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core.normalize import (
    album_key,
    artist_key,
    artists_compatible,
    normalize_isrc,
    title_key,
)


@pytest.mark.parametrize(
    ("left", "right"),
    [
        ("Heroes - 2017 Remaster", "“Heroes” (Remastered)"),
        ("Get Lucky (feat. Pharrell Williams)", "Get Lucky"),
        ("Déjà Vu", "Deja vu"),
        ("Don't Stop Me Now", "Dont Stop Me Now"),
        ("Song 2 [Live at Wembley]", "Song 2"),
        ("One Kiss feat. Dua Lipa", "One Kiss"),
        ("Straße", "Strasse"),
    ],
)
def test_title_variants_share_a_key(left: str, right: str) -> None:
    assert title_key(left) == title_key(right)


def test_different_titles_differ() -> None:
    assert title_key("Song 2") != title_key("Song 3")
    assert title_key("Intro - Live") != title_key("Intro")


def test_title_of_only_brackets_keeps_its_text() -> None:
    assert title_key("(Untitled)") == "untitled"


def test_album_key_drops_the_edition() -> None:
    assert album_key("Random Access Memories (10th Anniversary Edition)") == album_key("Random Access Memories")


def test_artist_key_ignores_order_and_joiners() -> None:
    assert artist_key(["Calvin Harris", "Dua Lipa"]) == artist_key("Dua Lipa & Calvin Harris")
    assert artist_key("Simon & Garfunkel") == artist_key(["Simon and Garfunkel"])


def test_artists_compatible_when_one_side_names_more() -> None:
    assert artists_compatible(artist_key("Daft Punk"), artist_key(["Daft Punk", "Pharrell Williams"]))
    assert not artists_compatible(artist_key("Daft Punk"), artist_key("Justice"))
    assert not artists_compatible("", artist_key("Justice"))


def test_isrc() -> None:
    assert normalize_isrc("gb-ayk-77-00011 ") == "GBAYK7700011"
