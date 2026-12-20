"""Names from different providers compare equal."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core import normalize
from custom_components.cloudless_mixtape.core.normalize import (
    album_key,
    artist_key,
    artists_compatible,
    groups_at,
    normalize_isrc,
    parse_version,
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


@pytest.mark.parametrize(
    ("title", "version", "kind"),
    [
        ("Heroes", "2017 Remaster", "remaster"),
        ("Heroes - Remastered 2011", "", "remaster"),
        ("Blue Monday", "Felix Jaehn Remix", "remix"),
        ("Blue Monday '88", "", "original"),
        ("Song", "Radio Edit", "edit"),
        ("Song", "Single Version", "edit"),
        ("Song", "Domestic Album Version", "edit"),
        ("Song (Clean)", "", "edit"),
        ("Song", "Extended Mix", "extended"),
        ("Song", "Live @ Bauhaus", "live"),
        ("Song", "recorded live in London", "live"),
        ("Song (iTunes Session)", "", "live"),
        ("Song (Akustisch)", "", "acoustic"),
        ("Song", "Akustik Version", "acoustic"),
        ("Song", "Instrumental", "instrumental"),
        ("Song (Küchendemo)", "", "demo"),
        ("Song (Demo aus dem Übungsraum)", "", "demo"),
        ("Song", "Bonus Track", "original"),
        ("Song", "Original Mix", "original"),
        ("Song (feat. Someone)", "", "original"),
        ("Song (2011)", "", "original"),
        ("Song", "Re-Edit", "remix"),
        ("Cover Girl", "Twisted Dee's Edit", "remix"),
        ("Schweine", "English Version", "language"),
        ("Livin' la Vida Loca", "Spanish Version", "language"),
        ("Song", "DVD Version amended", "other"),
    ],
)
def test_version_kind_of_a_recording(title: str, version: str, kind: str) -> None:
    assert parse_version(title, version)[1] == kind


def test_versions_share_the_base_title() -> None:
    base = parse_version("Heroes")[0]
    assert parse_version("Heroes - 2017 Remaster")[0] == base
    assert parse_version("Heroes", "Live")[0] == base
    assert parse_version("Heroes (Instrumental)")[0] == base
    assert parse_version("Heroes (feat. X) [Radio Edit]")[0] == base


def test_brackets_that_name_no_version_stay_in_the_title() -> None:
    assert parse_version("Intro (Interlude)")[0] != parse_version("Intro")[0]
    assert parse_version("Song (Reprise)")[0] != parse_version("Song")[0]
    assert parse_version("Song (Teil 1)", "Remastered")[1] == "remaster"


def test_version_label_is_kept() -> None:
    assert parse_version("Blue Monday", "Felix Jaehn Remix")[2] == "Felix Jaehn Remix"
    assert parse_version("Blue Monday")[2] == ""


def test_grouping_levels() -> None:
    assert groups_at("remaster", "edits") and not groups_at("remaster", "none")
    assert groups_at("remix", "all") and not groups_at("remix", "edits")
    assert groups_at("original", "none")


def test_cyrillic_in_german_spelling() -> None:
    assert normalize.latin("Катя Лель") == "Katja Lel"
    assert normalize.latin("Женское счастье") == "Schenskoje stschastje"
    assert normalize.latin("Верка Сердючка") == "Werka Serdjutschka"
    assert normalize.latin("Heroes") == "Heroes"
    assert normalize.compact_title("Мой мармеладный (Я не права)") == normalize.compact_title(
        "Moj marmeladnyj (Ja ne prawa)"
    )
    assert normalize.artists_alike(["Катя Лель"], ["Katja Lel"])
