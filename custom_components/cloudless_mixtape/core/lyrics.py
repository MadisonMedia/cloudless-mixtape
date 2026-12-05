"""Lyrics with times, as LRC files carry them."""

from __future__ import annotations

import re

_STAMP = re.compile(r"\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]")


def parse_lrc(text: str | None) -> list[tuple[float, str]]:
    """The lines of an LRC text with their start in seconds, in order. Empty if the text has no times."""
    lines: list[tuple[float, str]] = []
    for raw in (text or "").splitlines():
        stamps = list(_STAMP.finditer(raw))
        if not stamps:
            continue
        words = raw[stamps[-1].end() :].strip()
        for stamp in stamps:
            fraction = stamp.group(3) or "0"
            seconds = int(stamp.group(1)) * 60 + int(stamp.group(2)) + int(fraction) / 10 ** len(fraction)
            lines.append((round(seconds, 2), words))
    lines.sort(key=lambda line: line[0])
    return lines


def strip_lrc(text: str | None) -> str:
    """The plain words of a text that may carry times and tags."""
    kept = []
    for raw in (text or "").splitlines():
        line = _STAMP.sub("", raw).strip()
        if re.fullmatch(r"\[[a-z]+:.*\]", line):
            continue  # a tag such as [ar:Artist]
        kept.append(line)
    return "\n".join(kept).strip()
