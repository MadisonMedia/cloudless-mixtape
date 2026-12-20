"""Turn names into keys that compare equal across providers."""

from __future__ import annotations

from difflib import SequenceMatcher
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


# Cyrillic in German spelling (after Duden): "Катя Лель" is "Katja Lel", "Женское счастье" "Schenskoje stschastje"
_CYRILLIC = {
    "а": "a", "б": "b", "в": "w", "г": "g", "д": "d", "е": "e", "ё": "jo", "ж": "sch", "з": "s", "и": "i",
    "й": "j", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t",
    "у": "u", "ф": "f", "х": "ch", "ц": "z", "ч": "tsch", "ш": "sch", "щ": "schtsch", "ъ": "", "ы": "y",
    "ь": "", "э": "e", "ю": "ju", "я": "ja", "і": "i", "ї": "ji", "є": "je", "ґ": "g", "ў": "u",
}  # fmt: skip
_SOFT_E = frozenset("аеёиоуыэюяіїєъь")  # after these, and at the start of a word, "е" is spoken "je"


def latin(text: str) -> str:
    """A text with Cyrillic letters in German spelling; anything else stays as it is.

    Used to compare names across scripts and to write names readable without Cyrillic. Keys stay as
    they are; only comparisons and new tags use it.
    """
    if not text or not any("Ѐ" <= char <= "ӿ" for char in text):
        return text or ""
    out: list[str] = []
    previous = ""
    for index, char in enumerate(text):
        lower = char.lower()
        mapped = _CYRILLIC.get(lower)
        if mapped is None:
            out.append(char)
        else:
            if lower == "е" and (not previous.isalpha() or previous.lower() in _SOFT_E):
                mapped = "je"
            if char != lower and mapped:
                following = text[index + 1 : index + 2]
                mapped = mapped.upper() if following.isupper() else mapped.capitalize()
            out.append(mapped)
        previous = char
    return "".join(out)


# "$" and "!" inside a name stand for letters: "Ke$ha" is "Kesha", "P!nk" is "Pink"
_INNER_SYMBOL = re.compile(r"(?<=\w)[$!](?=\w)")
# "01 - ", "06_", "3. " before a title, from file names of own files
_TRACK_NUMBER = re.compile(r"^\s*\d{1,3}\s*(?:[-–._]\s*|\)\s*)(?=\S)")


def loose_artist_tokens(artists: str | list[str] | tuple[str, ...]) -> frozenset[str]:
    """The words of all artist names, written as plain letters: for comparing names written another way.

    Unlike the keys this is only used to compare, so the stored keys stay as they are.
    """
    names = [artists] if isinstance(artists, str) else list(artists)
    plain = [_INNER_SYMBOL.sub(lambda match: "s" if match.group(0) == "$" else "i", latin(name)) for name in names]
    return artist_tokens(plain)


def artists_alike(first: str | list[str] | tuple[str, ...], second: str | list[str] | tuple[str, ...]) -> bool:
    """Whether two lists of artists can mean the same song, however they are written or split.

    "Zedd, Maren Morris & Grey" in one cell and ["Zedd", "Maren Morris", "Grey"] are alike, as are
    "Ke$ha" and "Kesha". One side may name more artists than the other.
    """
    tokens_a, tokens_b = loose_artist_tokens(first), loose_artist_tokens(second)
    if not tokens_a or not tokens_b:
        return False
    return tokens_a <= tokens_b or tokens_b <= tokens_a


def without_track_number(title: str) -> str:
    """A title without the track number a file name put in front of it; the title itself if that is all."""
    stripped = _TRACK_NUMBER.sub("", title or "")
    return stripped if stripped.strip() else title


# Names that stand for many artists: the real one is then often in the title ("Rosenstolz - Willkommen")
_MANY_ARTISTS = frozenset(
    {"various", "various artists", "va", "verschiedene interpreten", "verschiedene kunstler", "diverse", "soundtrack"}
)


def many_artists(artists: list[str]) -> bool:
    """Whether a list of artists only says "various artists"."""
    return len(artists) == 1 and _fold(artists[0]) in _MANY_ARTISTS


def compact_title(title: str, version: str = "") -> str:
    """A title without version markers, spaces and a leading "The": "WeAre Young" and "We Are Young" are alike.

    Cyrillic is written in German spelling, so "Я не права" and "Ja ne prawa" are alike too.
    """
    words = parse_version(latin(title), latin(version))[0].split()
    if len(words) > 1 and words[0] == "the":
        words = words[1:]
    return "".join(words)


def similar(first: str, second: str) -> float:
    """How alike two texts are, from 0 to 1, for small differences such as a typing error."""
    if not first or not second:
        return 0.0
    return SequenceMatcher(None, first, second).ratio()


def spelled_key(text: str | None) -> str:
    """A text folded like the keys, with Cyrillic in German spelling first: what a search compares with."""
    return _fold(latin(text or ""))


def search_words(query: str) -> list[str]:
    """The words of a search, folded like the keys, so "Beyoncé" finds "beyonce"."""
    return _fold(query or "").split()


def normalize_isrc(isrc: str) -> str:
    """ISRC in upper case without dashes or spaces."""
    return re.sub(r"[^A-Z0-9]", "", (isrc or "").upper())


# ------------------------------------------------------------------ versions
#
# A version marker says which form of a song a recording is: "Remastered 2011", "Radio Edit",
# "Felix Jaehn Remix", "Live @ Bauhaus". Music Assistant usually splits it off into the version
# field; some stay in brackets or behind a dash in the title. Brackets that are no version
# marker, such as "(Interlude)" or "(Teil 1)", belong to the title and are kept.

VERSION_ORIGINAL = "original"
VERSION_REMASTER = "remaster"
VERSION_EDIT = "edit"
VERSION_EXTENDED = "extended"
VERSION_REMIX = "remix"
VERSION_LIVE = "live"
VERSION_ACOUSTIC = "acoustic"
VERSION_INSTRUMENTAL = "instrumental"
VERSION_DEMO = "demo"
VERSION_LANGUAGE = "language"  # sung in another language
VERSION_OTHER = "other"  # a version marker Mixtape does not know

VERSION_KINDS = (
    VERSION_ORIGINAL,
    VERSION_REMASTER,
    VERSION_EDIT,
    VERSION_EXTENDED,
    VERSION_REMIX,
    VERSION_LIVE,
    VERSION_ACOUSTIC,
    VERSION_INSTRUMENTAL,
    VERSION_DEMO,
    VERSION_LANGUAGE,
    VERSION_OTHER,
)

# The same performance in another form: grouped from the "edits" level on
EDIT_KINDS = frozenset({VERSION_REMASTER, VERSION_EDIT})
# Other recordings of the same song by the same artist: grouped only at the "all" level
OTHER_KINDS = frozenset(
    {
        VERSION_EXTENDED,
        VERSION_REMIX,
        VERSION_LIVE,
        VERSION_ACOUSTIC,
        VERSION_INSTRUMENTAL,
        VERSION_DEMO,
        VERSION_LANGUAGE,
        VERSION_OTHER,
    }
)

# Checked in this order; the first that matches names the kind
_VERSION_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = tuple(
    (kind, re.compile(pattern, re.IGNORECASE))
    for kind, pattern in (
        (VERSION_INSTRUMENTAL, r"\binstrumental\b|\bkaraoke\b"),
        (
            VERSION_LANGUAGE,
            r"\b(?:english|spanish|german|deutsche|french|italian|portuguese|japanese|korean|polish|dutch)"
            r" (?:version|edit)\b|\bversion (?:française|francaise|española|espanola|italiana)\b"
            r"|\ben (?:español|espanol|français|francais)\b|\bauf deutsch\b",
        ),
        (VERSION_ACOUSTIC, r"\bacoustic\b|\bakusti(?:k|sch)\b|\bunplugged\b|\bpiano version\b"),
        (VERSION_LIVE, r"\blive\b|\bsessions?\b|\bin concert\b|\bkonzert\b"),
        (VERSION_DEMO, r"\bdemo\b|demo\b|\bvoice memo\b|\brough mix\b|\bwork ?tape\b"),
        (VERSION_EXTENDED, r"\bextended\b|\bclub (?:mix|version)\b|\b12(?:\"|''|-inch| inch)\b|\bmaxi\b"),
        # "Twisted Dee's Edit": somebody else's edit is a remix
        (VERSION_REMIX, r"['’]s (?:re-?)?edit\b"),
        (
            VERSION_EDIT,
            r"\bradio (?:edit|mix|version)\b|\bsingle (?:edit|version|mix)\b|\b(?:album|domestic album|lp) version\b"
            r"|(?<!re-)(?<!re)\bedit\b|\bclean\b|\bcensored\b|\bmono\b|\bstereo\b|\bfilm version\b|\bvideo version\b"
            r"|\bmixed\b|\bshort version\b",
        ),
        (VERSION_REMIX, r"\bremix(?:ed)?\b|\brmx\b|\bre-?edit\b|\bdub\b|\bmix\b|\bbootleg\b|\brework\b|\bvip\b"),
        (VERSION_REMASTER, r"\bremaster(?:ed)?\b|\bremastered version\b|\bdigitally remastered\b|\banniversary\b"),
    )
)
# Markers that are no version of their own: the recording stays what it is
_NEUTRAL = re.compile(
    r"^(?:bonus(?: track)?|original(?: mix| version)?|feat\.?.*|ft\.?.*|featuring.*|with .*|explicit|deluxe.*|from .*|aus .*|\d{4})$",
    re.IGNORECASE,
)
_BRACKET_PART = re.compile(r"\s*([\(\[])([^\)\]]*)[\)\]]")
_DASH_PART = re.compile(r"\s+[-–—]\s+([^-–—]+)$")


def version_kind(marker: str) -> str | None:
    """The kind of a version marker, or None when it names no version."""
    text = (marker or "").strip()
    if not text or _NEUTRAL.match(text):
        return None
    for kind, pattern in _VERSION_PATTERNS:
        if pattern.search(text):
            return kind
    return None


def parse_version(title: str, version: str = "") -> tuple[str, str, str]:
    """Split a recording into (base title key, version kind, version label).

    The version field wins; otherwise the last marker in the title that names a version.
    Brackets that name no version, such as "(Interlude)", stay part of the base title, so
    "Intro" on two albums and "Intro (Interlude)" do not become one song by accident.
    """
    title = title or ""
    label = (version or "").strip()
    kind = version_kind(label) if label else None
    if label and kind is None and not _NEUTRAL.match(label):
        # A version field the patterns do not know still marks another version of the song
        kind = VERSION_OTHER

    base = title

    # Version markers and neutral markers leave the title; other brackets stay
    def strip_bracket(match: re.Match[str]) -> str:
        nonlocal kind, label
        inner = match.group(2).strip()
        found = version_kind(inner)
        if found is not None:
            if kind is None:
                kind, label = found, inner
            return ""
        if _NEUTRAL.match(inner):
            return ""
        return match.group(0)

    base = _BRACKET_PART.sub(strip_bracket, base)
    dash = _DASH_PART.search(base)
    if dash is not None:
        found = version_kind(dash.group(1))
        if found is not None:
            if kind is None:
                kind, label = found, dash.group(1).strip()
            base = base[: dash.start()]
    base = _FEAT.sub("", base)
    return (_fold(base) or _fold(title), kind or VERSION_ORIGINAL, label if kind else "")


# Kinds that keep the performance: a file that names no version may mean any of them
SAME_PERFORMANCE = frozenset({VERSION_ORIGINAL, VERSION_REMASTER, VERSION_EDIT, VERSION_OTHER})


def groups_at(kind: str, level: str) -> bool:
    """Whether a version of this kind joins its title at a grouping level (none, edits, all)."""
    if level == "none":
        return kind == VERSION_ORIGINAL
    if level == "edits":
        return kind == VERSION_ORIGINAL or kind in EDIT_KINDS
    return True


# Titles so common that two songs of one artist share them without being one song
_GENERIC_TITLES = frozenset(
    {
        "intro",
        "outro",
        "interlude",
        "skit",
        "prelude",
        "reprise",
        "untitled",
        "hidden track",
        "bonus track",
        "instrumental",
        "acapella",
        "a cappella",
        "medley",
        "overture",
    }
)


def title_group(
    title: str, version: str, artists: str | list[str] | tuple[str, ...], album: str = ""
) -> tuple[str, str, str, str]:
    """Where a recording belongs: (artist key, title key, version kind, version label).

    Versions of one song share the first artist and the title without version markers. A remix
    names the remixer as a further artist, so only the first one counts. Titles like "Intro"
    only join within one album.
    """
    base, kind, label = parse_version(title, version)
    names = [artists] if isinstance(artists, str) else list(artists)
    first = artist_key(names[:1]) if names else ""
    if base in _GENERIC_TITLES or not base:
        base = f"{base}|{album_key(album)}"
    return first, base, kind, label
