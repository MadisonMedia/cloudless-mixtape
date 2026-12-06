"""Turn names into keys that compare equal across providers."""

from __future__ import annotations

import re
import unicodedata

# "(feat. X)", "[Remastered 2011]", "(Live at ...)" and the like at the end of a title
_BRACKETS = re.compile(r"\s*[\(\[][^\)\]]*[\)\]]")
# " - Remastered 2011", " - Single Version", " - 2011 Remaster"
_DASH_SUFFIX = re.compile(
    r"\s+[-–—]\s+(?:\d{4}\s+)?(?:remaster(?:ed)?|single|album|radio|mono|stereo|original|deluxe|bonus|explicit|clean)\b.*$",
    re.IGNORECASE,
)
_FEAT = re.compile(r"\s+(?:feat\.?|ft\.?|featuring)\s+.*$", re.IGNORECASE)
_NOT_WORD = re.compile(r"[^\w\s]", re.UNICODE)
_SPACES = re.compile(r"\s+")
# words that only join artist names
_JOINERS = {"and", "feat", "ft", "featuring", "with", "vs", "x", "und", "et", "y"}


def _fold(text: str) -> str:
    """Lower case, without accents, punctuation or double spaces."""
    text = unicodedata.normalize("NFKD", text.casefold())
    text = "".join(char for char in text if not unicodedata.combining(char))
    text = text.replace("&", " and ").replace("ß", "ss")
    text = re.sub(r"['’`´]", "", text)
    text = _NOT_WORD.sub(" ", text.replace("_", " "))
    return _SPACES.sub(" ", text).strip()


def title_key(title: str) -> str:
    """Key of a song title: "Heroes - 2017 Remaster" and "Heroes (Remastered)" match."""
    stripped = _DASH_SUFFIX.sub("", _BRACKETS.sub("", title or ""))
    stripped = _FEAT.sub("", stripped)
    # a title that is nothing but a bracket keeps its text
    return _fold(stripped) or _fold(title or "")


def album_key(album: str) -> str:
    """Key of an album title, without "(Deluxe Edition)" and the like."""
    stripped = _DASH_SUFFIX.sub("", _BRACKETS.sub("", album or ""))
    return _fold(stripped) or _fold(album or "")


def artist_tokens(artists: str | list[str] | tuple[str, ...]) -> frozenset[str]:
    """The words of all artist names, without the words that join them."""
    text = artists if isinstance(artists, str) else " & ".join(artists)
    return frozenset(word for word in _fold(text).split() if word not in _JOINERS)


def artist_key(artists: str | list[str] | tuple[str, ...]) -> str:
    """Key of the artists: the sorted words, so the order of names does not matter."""
    return " ".join(sorted(artist_tokens(artists)))


def artists_compatible(key_a: str, key_b: str) -> bool:
    """Whether two artist keys can mean the same song.

    One side may name more artists than the other: Apple writes "A feat. B" into
    the title, other providers list B as an artist.
    """
    tokens_a, tokens_b = set(key_a.split()), set(key_b.split())
    if not tokens_a or not tokens_b:
        return False
    return tokens_a <= tokens_b or tokens_b <= tokens_a


def search_words(query: str) -> list[str]:
    """The words of a search, folded like the keys, so "Beyoncé" finds "beyonce"."""
    return _fold(query or "").split()


def normalize_isrc(isrc: str) -> str:
    """ISRC in upper case without dashes or spaces."""
    return re.sub(r"[^A-Z0-9]", "", (isrc or "").upper())
