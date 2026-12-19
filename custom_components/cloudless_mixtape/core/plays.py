"""Turn a backend's progress reports into one play-log entry per listen."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
import threading
import time

from .library import SAME_LISTEN, Library

STALE_AFTER = 30 * 60  # a listen without news for this long is over
RESTART_DROP = 30  # the position fell back this far after the end: the song started again


@dataclass(slots=True)
class _Listen:
    uri: str
    started: int
    seconds: int
    completed: bool
    updated: float
    profile: int | None = None  # whose listen it is; None: the main profile


class PlayTracker:
    """Collects progress per player and writes a play when a listen ends."""

    def __init__(
        self,
        library: Library,
        clock: Callable[[], float] = time.time,
        profile_for: Callable[[str], int | None] | None = None,
    ) -> None:
        self._library = library
        self._clock = clock
        self._profile_for = profile_for or (lambda _player: None)
        self._listens: dict[str, _Listen] = {}
        self._lock = threading.Lock()

    def report(self, player: str, uri: str, seconds: int, fully_played: bool, is_playing: bool) -> None:
        """Take a progress report. `seconds` is how far into the song the player is."""
        now = self._clock()
        with self._lock:
            self._finish_stale(now)
            listen = self._listens.get(player)
            if listen is not None and (
                listen.uri != uri or (listen.completed and seconds < listen.seconds - RESTART_DROP)
            ):
                self._finish(player)
                listen = None
            if listen is None:
                listen = self._listens[player] = _Listen(
                    uri, int(now) - int(seconds), 0, False, now, self._profile_for(player)
                )
            listen.seconds = max(listen.seconds, int(seconds))
            listen.completed = listen.completed or bool(fully_played)
            listen.updated = now
            if listen.completed and not is_playing:
                self._finish(player)

    def record(self, player: str, uri: str, started: int, seconds: int, completed: bool) -> bool:
        """A listen that ended elsewhere, e.g. on a phone without a network, with its real start.

        It counts like any other. The same listen reported again counts once.
        """
        with self._lock:
            # The backend may still hold the same listen open, from the moment the phone went quiet
            listen = self._listens.get(player)
            if listen is not None and listen.uri == uri and abs(listen.started - int(started)) <= SAME_LISTEN:
                self._listens.pop(player)
            song_id = self._library.song_for_uri(uri)
            if song_id is None:
                return False
            return self._library.add_play(
                song_id,
                int(started),
                player,
                int(seconds),
                bool(completed),
                profile=self._profile_for(player),
                uri=uri,
                once=True,
            )

    def flush(self) -> None:
        """Write every open listen, e.g. before shutting down."""
        with self._lock:
            for player in list(self._listens):
                self._finish(player)

    def _finish_stale(self, now: float) -> None:
        for player, listen in list(self._listens.items()):
            if now - listen.updated > STALE_AFTER:
                self._finish(player)

    def _finish(self, player: str) -> None:
        listen = self._listens.pop(player, None)
        if listen is None:
            return
        song_id = self._library.song_for_uri(listen.uri)
        if song_id is not None:
            self._library.add_play(
                song_id,
                listen.started,
                player,
                listen.seconds,
                listen.completed,
                profile=listen.profile,
                uri=listen.uri,
            )
