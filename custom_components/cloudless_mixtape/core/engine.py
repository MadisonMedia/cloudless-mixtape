"""Rotation on a queue: keep it filled with weighted random songs.

After the current song a queue has two parts: what the listener put in, then what
Rotation put in. Rotation only ever touches its own part.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
import logging
import random
import time
from typing import Any

from .backend import ENQUEUE_ADD, ENQUEUE_REPLACE, ENQUEUE_REPLACE_NEXT, BackendError, MusicBackend
from .library import Library
from .models import Candidate, QueueEntry, QueueInfo
from .rotation import draw, explain, normalize_settings, preview, weigh

_LOGGER = logging.getLogger(__name__)

UNAVAILABLE_KEPT = 10  # how many passed-over songs the card can show per queue

QUEUE_TARGET = 10  # songs that always wait after the current one; fewer are topped up at once
PLAYLIST_CACHE = 600  # seconds the members of a source playlist are kept
SETTING_LAST = "rotation_last:"  # + queue id: what the queue used last
SETTING_INTERRUPTED = "rotation_interrupted"  # queue id -> a Rotation that something else replaced
INTERRUPT_UNDO = 600  # seconds in which the queue from before can come back
INTERRUPT_KEEP = 200  # songs of the queue from before that are kept for that

# What a fresh start does with songs that already wait after the current one
UPCOMING_AUTO = "auto"  # keep a few, replace a long list such as the rest of an album
UPCOMING_REPLACE = "replace"
UPCOMING_KEEP = "keep"
UPCOMING_CHOICES = (UPCOMING_AUTO, UPCOMING_REPLACE, UPCOMING_KEEP)

RunBlocking = Callable[..., Awaitable[Any]]


class RotationError(Exception):
    """Rotation cannot run as asked."""


@dataclass(slots=True)
class Session:
    """Rotation running on one queue."""

    queue_id: str
    settings: dict[str, Any]
    preset_id: int | None = None
    auto_items: list[str] = field(default_factory=list)  # our queue items, in queue order
    autoplay_before: bool | None = None
    moved: set[str] = field(default_factory=set)  # items we already moved up once
    profile_id: int | None = None  # whose library, ratings and plays it draws from; None: the main profile
    # The queue as last seen, from the current song on: (uri, whether Rotation put it there)
    snapshot: list[tuple[str, bool]] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        return {
            "settings": self.settings,
            "preset_id": self.preset_id,
            "auto_items": list(self.auto_items),
            "profile_id": self.profile_id,
        }


class RotationEngine:
    """Starts, refills and ends Rotation on queues."""

    def __init__(
        self,
        library: Library,
        backend: Callable[[], MusicBackend | None],
        run_blocking: RunBlocking,
        *,
        rng: random.Random | None = None,
        clock: Callable[[], float] = time.time,
        on_change: Callable[[str], None] | None = None,
    ) -> None:
        self._library = library
        self._get_backend = backend
        self._run = run_blocking
        self._rng = rng or random.Random()
        self._clock = clock
        self._on_change = on_change
        self._sessions: dict[str, Session] = {}
        self._interrupted: dict[str, dict[str, Any]] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._playlists: dict[tuple[str, str], tuple[float, set[int]]] = {}  # members of source playlists
        # Songs Rotation drew that no source can play: shown in the queue, passed over (song id, when)
        self._unavailable: dict[str, list[tuple[int, float]]] = {}

    # -------------------------------------------------------------------- state

    async def load(self) -> None:
        """Take up the sessions that were running before a restart."""
        for stored in await self._run(self._library.sessions):
            self._sessions[stored["queue_id"]] = Session(
                stored["queue_id"],
                normalize_settings(stored["settings"]),
                stored["preset_id"],
                list(stored["auto_items"]),
                stored["autoplay_before"],
                profile_id=stored.get("profile_id"),
            )
        stored = await self._run(self._library.get_setting, SETTING_INTERRUPTED, {})
        self._interrupted = {str(key): value for key, value in (stored or {}).items() if isinstance(value, dict)}

    def unavailable(self, queue_id: str) -> list[tuple[int, float]]:
        """Songs Rotation drew for this queue lately that no source could play, oldest first."""
        return list(self._unavailable.get(queue_id, []))

    def interrupted(self, queue_id: str) -> dict[str, Any] | None:
        """A Rotation on this queue that something else replaced: its settings and the queue from before."""
        return self._interrupted.get(queue_id)

    def can_undo(self, queue_id: str) -> bool:
        """Whether the queue from before an interruption can still come back."""
        record = self._interrupted.get(queue_id)
        return bool(record and record.get("queue") and self._clock() - record.get("at", 0) <= INTERRUPT_UNDO)

    async def dismiss(self, queue_id: str) -> None:
        """Forget an interrupted Rotation."""
        if self._interrupted.pop(queue_id, None) is not None:
            await self._run(self._library.set_setting, SETTING_INTERRUPTED, self._interrupted)
            self._changed(queue_id)

    async def _interrupt(self, session: Session) -> None:
        self._interrupted[session.queue_id] = {
            "settings": session.settings,
            "preset_id": session.preset_id,
            "profile_id": session.profile_id,
            "at": self._clock(),
            "queue": [[uri, ours] for uri, ours in session.snapshot[:INTERRUPT_KEEP]],
        }
        await self._run(self._library.set_setting, SETTING_INTERRUPTED, self._interrupted)

    async def _forget_interruption(self, queue_id: str) -> None:
        if self._interrupted.pop(queue_id, None) is not None:
            await self._run(self._library.set_setting, SETTING_INTERRUPTED, self._interrupted)

    def session(self, queue_id: str) -> Session | None:
        return self._sessions.get(queue_id)

    @property
    def active_queues(self) -> list[str]:
        return list(self._sessions)

    def _lock(self, queue_id: str) -> asyncio.Lock:
        return self._locks.setdefault(queue_id, asyncio.Lock())

    def _backend(self) -> MusicBackend:
        backend = self._get_backend()
        if backend is None:
            raise RotationError("Not connected to the music backend")
        return backend

    async def _save(self, session: Session) -> None:
        await self._run(
            self._library.save_session,
            session.queue_id,
            session.settings,
            session.preset_id,
            session.auto_items,
            session.autoplay_before,
            session.profile_id,
        )

    async def replace_item(self, queue_id: str, old: str, new: str) -> None:
        """A queue item of Rotation was swapped for another version: the new one is Rotation's too."""
        async with self._lock(queue_id):
            session = self._sessions.get(queue_id)
            if session is None or old not in session.auto_items:
                return
            session.auto_items = [new if item == old else item for item in session.auto_items]
            await self._save(session)
        self._changed(queue_id)

    def _changed(self, queue_id: str) -> None:
        if self._on_change is not None:
            self._on_change(queue_id)

    # ------------------------------------------------------------------ control

    async def last_used(self, queue_id: str) -> dict[str, Any] | None:
        """Settings and preset the queue used the last time."""
        return await self._run(self._library.get_setting, SETTING_LAST + queue_id)

    async def start(
        self,
        queue_id: str,
        settings: dict[str, Any],
        preset_id: int | None = None,
        upcoming: str = UPCOMING_AUTO,
        profile: int | None = None,
        adopt: list[str] | None = None,
    ) -> Session:
        """Start Rotation for a profile. A playing song goes on.

        `adopt` names queue items that are Rotation's already, e.g. those that came along from another
        player: they stay Rotation's, and only what is missing up to QUEUE_TARGET is drawn.

        On a fresh start `upcoming` decides about the songs that already wait: keep them in front,
        replace them, or (auto) keep up to QUEUE_TARGET of them and replace a longer list.
        A running Rotation only redraws its own part and leaves the rest alone.
        """
        if upcoming not in UPCOMING_CHOICES:
            raise RotationError(f"Unknown choice for waiting songs: {upcoming}")
        settings = normalize_settings(settings)
        async with self._lock(queue_id):
            backend = self._backend()
            queue = await backend.queue(queue_id)
            if queue is None:
                raise RotationError(f"Unknown queue {queue_id}")
            previous = self._sessions.get(queue_id)
            session = Session(queue_id, settings, preset_id, profile_id=profile)
            session.autoplay_before = previous.autoplay_before if previous else queue.autoplay
            if previous:
                session.auto_items = list(previous.auto_items)
            items = await backend.queue_items(queue_id)
            playing = queue.state in ("playing", "paused") and queue.current_index is not None
            if previous is None and adopt is not None:
                return await self._adopt(backend, queue, items, session, adopt, playing)
            if previous is None and playing:
                # What an earlier Rotation left behind is still Rotation's, not the listener's
                leftover = await self._leftover(queue_id)
                if leftover:
                    session.auto_items = [item.item_id for item in _upcoming(queue, items) if item.item_id in leftover]
                    if session.auto_items:
                        await self._remove_upcoming(backend, queue, items, session)
                        items = await backend.queue_items(queue_id)
            waiting = len(_upcoming(queue, items)) if playing else 0
            replace_waiting = (
                previous is None
                and waiting > 0
                and (upcoming == UPCOMING_REPLACE or (upcoming == UPCOMING_AUTO and waiting > QUEUE_TARGET))
            )
            if previous:
                await self._remove_upcoming(backend, queue, items, session)
                items = await backend.queue_items(queue_id)
            if replace_waiting:
                # Only the current song stays: draw a full queue behind it
                items = items[: (queue.current_index or 0) + 1]
            exclude = await self._songs_in(items if playing else [])
            # Without music the first song drawn plays, and ten wait behind it
            needed = QUEUE_TARGET - len(_upcoming(queue, items)) if playing else QUEUE_TARGET + 1
            picks = await self._draw(settings, max(needed, 2), exclude, profile)
            if not picks:
                raise RotationError("No song matches these settings")

            # The backend's own shuffle and refilling would work against Rotation
            await _quietly(backend.set_autoplay(queue_id, False))
            if queue.shuffle:
                await _quietly(backend.set_shuffle(queue_id, False))
            option = ENQUEUE_REPLACE_NEXT if replace_waiting else ENQUEUE_ADD if playing else ENQUEUE_REPLACE
            added = await self._enqueue(backend, queue_id, picks, option, items)
            if not playing or replace_waiting:
                session.auto_items = added
            else:
                # Leftovers that could not be taken out stay Rotation's, in front of the new ones
                left = {item.item_id for item in items}
                session.auto_items = [item_id for item_id in session.auto_items if item_id in left] + added
            self._sessions[queue_id] = session
            await self._save(session)
            await self._run(
                self._library.set_setting, SETTING_LAST + queue_id, {"settings": settings, "preset_id": preset_id}
            )
            await self._forget_interruption(queue_id)
        self._changed(queue_id)
        return session

    async def _adopt(
        self,
        backend: MusicBackend,
        queue: QueueInfo,
        items: list[QueueEntry],
        session: Session,
        adopt: list[str],
        playing: bool,
    ) -> Session:
        """Take over a queue whose Rotation part is known, and top it up. Runs under the queue's lock."""
        queue_id = session.queue_id
        present = {item.item_id for item in (_upcoming(queue, items) if playing else items)}
        session.auto_items = [item_id for item_id in adopt if item_id in present]
        needed = QUEUE_TARGET - len(_upcoming(queue, items)) if playing else 0
        if needed > 0:
            exclude = await self._songs_in(items)
            picks = await self._draw(session.settings, needed, exclude, session.profile_id)
            if picks:
                session.auto_items += await self._enqueue(backend, queue_id, picks, ENQUEUE_ADD, items)
        await _quietly(backend.set_autoplay(queue_id, False))
        self._sessions[queue_id] = session
        await self._save(session)
        await self._run(
            self._library.set_setting,
            SETTING_LAST + queue_id,
            {"settings": session.settings, "preset_id": session.preset_id},
        )
        await self._forget_interruption(queue_id)
        return session

    async def update(self, queue_id: str, settings: dict[str, Any], preset_id: int | None = None) -> Session:
        """Change the settings of a running Rotation. Its part of the queue is drawn anew at once."""
        session = self._sessions.get(queue_id)
        if session is None:
            raise RotationError("Rotation is not running on this queue")
        return await self.start(queue_id, settings, preset_id, profile=session.profile_id)

    async def stop(self, queue_id: str, forget: bool = False) -> None:
        """End Rotation. What is in the queue stays and plays out.

        With `forget`, its songs are not remembered as leftovers, e.g. because they moved to another player.
        """
        async with self._lock(queue_id):
            session = self._sessions.pop(queue_id, None)
            await self._forget_interruption(queue_id)
            if session is None:
                return
            await self._end(session, forget)
        self._changed(queue_id)

    async def _end(self, session: Session, forget: bool = False) -> None:
        await self._run(self._library.delete_session, session.queue_id)
        # Remember our songs, so a new start on this queue knows them for Rotation's and replaces them
        last = await self.last_used(session.queue_id)
        await self._run(
            self._library.set_setting,
            SETTING_LAST + session.queue_id,
            {
                **(last if isinstance(last, dict) else {}),
                "settings": session.settings,
                "preset_id": session.preset_id,
                "auto_items": [] if forget else list(session.auto_items),
            },
        )
        backend = self._get_backend()
        if backend is not None and session.autoplay_before:
            await _quietly(backend.set_autoplay(session.queue_id, True))

    # ---------------------------------------------------------------- reconcile

    async def process(self, queue_id: str) -> None:
        """Look at the queue after it changed: sort the two parts, refill, or notice the end."""
        if queue_id not in self._sessions:
            return
        ended = False
        async with self._lock(queue_id):
            session = self._sessions.get(queue_id)
            backend = self._get_backend()
            if session is None or backend is None:
                return
            try:
                queue = await backend.queue(queue_id)
                if queue is None:
                    return
                items = await backend.queue_items(queue_id)
                before = list(session.auto_items)
                ended = await self._reconcile(backend, session, queue, items)
                if not ended:
                    ours = set(session.auto_items)
                    current = max(queue.current_index or 0, 0)
                    session.snapshot = [(item.uri, item.item_id in ours) for item in items[current:] if item.uri]
            except BackendError as err:
                _LOGGER.debug("Rotation could not look after queue %s: %s", queue_id, err)
                return
            if ended:
                self._sessions.pop(queue_id, None)
                await self._end(session)
                # Something else replaced the queue: Rotation can be resumed, or the queue brought back
                await self._interrupt(session)
            elif session.auto_items != before:
                await self._save(session)
        if ended or self._sessions.get(queue_id) is not None:
            self._changed(queue_id)

    async def _reconcile(
        self, backend: MusicBackend, session: Session, queue: QueueInfo, items: list[QueueEntry]
    ) -> bool:
        """Returns True when Rotation is over on this queue."""
        ids = [item.item_id for item in items]
        ours = set(session.auto_items)
        current = queue.current_index if queue.current_index is not None else -1
        # Nothing of ours is left at or after the current song: somebody replaced or cleared the queue
        if not any(item_id in ours for item_id in ids[max(current, 0) :]):
            return True

        upcoming = items[current + 1 :]
        # A song of ours that a guest of a party asked for is theirs, even if it stood first anyway
        ours -= {item.item_id for item in upcoming if item.guest}
        order = [item.item_id for item in upcoming if item.item_id in ours]
        # An item of ours that the listener pulled in front of another one of ours is theirs now.
        # The items that kept their order are the longest run in the old order; of the others, the
        # ones that now stand before an item they used to follow were pulled up. Pushed down stays ours.
        rank = {item_id: index for index, item_id in enumerate(session.auto_items)}
        steady = set(_longest_run(order, rank))
        for position, item_id in enumerate(order):
            if item_id not in steady and any(
                other in steady and rank[other] < rank[item_id] for other in order[position + 1 :]
            ):
                ours.discard(item_id)
        order = [item_id for item_id in order if item_id in ours]

        # What the listener appended landed behind our part: move it in front
        sequence = [item.item_id for item in upcoming]
        for item_id in list(sequence):
            if item_id in ours or item_id in session.moved:
                continue
            position = sequence.index(item_id)
            ahead = sum(1 for other in sequence[:position] if other in ours)
            if ahead:
                session.moved.add(item_id)
                await backend.move_queue_item(session.queue_id, item_id, -ahead)
                sequence.remove(item_id)
                sequence.insert(position - ahead, item_id)
        session.moved &= set(sequence)

        kept = [item_id for item_id in ids[max(current, 0) : current + 1] if item_id in ours] + order
        session.auto_items = kept

        if len(upcoming) < QUEUE_TARGET:
            exclude = await self._songs_in(items[max(current, 0) :])
            picks = await self._draw(session.settings, QUEUE_TARGET - len(upcoming), exclude, session.profile_id)
            if picks:
                session.auto_items.extend(await self._enqueue(backend, session.queue_id, picks, ENQUEUE_ADD, items))
        return False

    # ------------------------------------------------------------------ helpers

    async def _leftover(self, queue_id: str) -> set[str]:
        """The queue items a Rotation that ended on this queue put in."""
        last = await self.last_used(queue_id)
        items = last.get("auto_items") if isinstance(last, dict) else None
        return {str(item_id) for item_id in items} if isinstance(items, list) else set()

    async def _remove_upcoming(
        self, backend: MusicBackend, queue: QueueInfo, items: list[QueueEntry], session: Session
    ) -> None:
        """Take our upcoming songs out of the queue. The backend may keep the one it has loaded already."""
        ours = set(session.auto_items)
        for item in _upcoming(queue, items):
            if item.item_id in ours:
                await _quietly(backend.delete_queue_item(session.queue_id, item.item_id))
        left = {item.item_id for item in await backend.queue_items(session.queue_id)}
        session.auto_items = [item_id for item_id in session.auto_items if item_id in left]

    async def _enqueue(
        self, backend: MusicBackend, queue_id: str, picks: list[Candidate], option: str, before: list[QueueEntry]
    ) -> list[str]:
        """Put songs into the queue and return the ids the backend gave them."""
        known = {item.item_id for item in before} if option in (ENQUEUE_ADD, ENQUEUE_REPLACE_NEXT) else set()
        # Drawn but not available: passed over at once, without counting as a skip, and noted for the card
        passed = [candidate.song_id for candidate in picks if not candidate.available or not candidate.uri]
        if passed:
            now = self._clock()
            # Each song once, at the last time it was passed over
            noted = [entry for entry in self._unavailable.get(queue_id, []) if entry[0] not in passed]
            noted += [(song_id, now) for song_id in dict.fromkeys(passed)]
            self._unavailable[queue_id] = noted[-UNAVAILABLE_KEPT:]
            picks = [candidate for candidate in picks if candidate.available and candidate.uri]
            if not picks:
                return []
        uris = [candidate.uri for candidate in picks]
        await backend.enqueue(queue_id, uris, option)
        fresh = [item for item in await backend.queue_items(queue_id) if item.item_id not in known]
        wanted = set(uris)
        matching = [item.item_id for item in fresh if item.uri in wanted]
        # Some backends hand back other URIs than they were given
        return matching if len(matching) == len(uris) or len(fresh) != len(uris) else [item.item_id for item in fresh]

    async def _songs_in(self, items: list[QueueEntry]) -> set[int]:
        if not items:
            return set()
        found = await self._run(self._library.lookup, [item.uri for item in items])
        return {entry["song_id"] for entry in found.values()}

    async def _allowed(self, settings: dict[str, Any]) -> set[int] | None:
        """The songs of the playlist that is the source, or None for the whole library."""
        playlist = settings.get("playlist")
        if not playlist:
            return None
        key = (playlist["item_id"], playlist["provider"])
        cached = self._playlists.get(key)
        if cached is not None and self._clock() - cached[0] < PLAYLIST_CACHE:
            return cached[1]
        try:
            found = await self._backend().children("playlist", *key)
        except BackendError as err:
            if cached is not None:
                return cached[1]
            raise RotationError(f"Could not read the playlist: {err}") from err
        songs = await self._songs_in([QueueEntry("", track.uri) for track in found.get("tracks", [])])
        self._playlists[key] = (self._clock(), songs)
        return songs

    async def _draw(
        self, settings: dict[str, Any], count: int, exclude: set[int], profile: int | None = None
    ) -> list[Candidate]:
        return await self._run(self._draw_blocking, settings, count, exclude, await self._allowed(settings), profile)

    def _draw_blocking(
        self,
        settings: dict[str, Any],
        count: int,
        exclude: set[int],
        allowed: set[int] | None = None,
        profile: int | None = None,
    ) -> list[Candidate]:
        now = self._clock()
        library = self._library
        weighted = weigh(
            library.candidates(profile, settings["tags"]),
            settings,
            library.rating_mode_for(profile),
            now,
            allowed,
            library.grouping_for(profile),
        )
        recent = library.recent_plays(max(settings["repeat_tracks"], settings["artist_gap"]), profile)
        picks = draw(weighted, count, settings, now=now, rng=self._rng, exclude=exclude, recent=recent)
        if len(picks) < count:
            # A selection smaller than the queue: songs may come again rather than the music ending
            taken = {candidate.song_id for candidate in picks}
            picks += draw(weighted, count - len(picks), settings, now=now, rng=self._rng, exclude=taken, recent=recent)
        return picks

    async def preview(self, settings: dict[str, Any], profile: int | None = None) -> dict[str, Any]:
        """What these settings do for a profile, in numbers, from its real library and listening volume."""
        settings = normalize_settings(settings)
        return await self._run(self._preview_blocking, settings, await self._allowed(settings), profile)

    def _preview_blocking(
        self, settings: dict[str, Any], allowed: set[int] | None = None, profile: int | None = None
    ) -> dict[str, Any]:
        library = self._library
        weighted = weigh(
            library.candidates(profile, settings["tags"]),
            settings,
            library.rating_mode_for(profile),
            self._clock(),
            allowed,
            library.grouping_for(profile),
        )
        return preview(weighted, library.plays_per_day(profile=profile))

    async def pick(self, settings: dict[str, Any], count: int, profile: int | None = None) -> list[Candidate]:
        """Draw songs without a queue, for a playlist made from a preset."""
        return await self._draw(normalize_settings(settings), count, set(), profile)

    async def explain(
        self, settings: dict[str, Any], song_id: int, profile: int | None = None
    ) -> dict[str, Any] | None:
        """Why a song comes up as often as it does with these settings. None if they leave it out."""
        settings = normalize_settings(settings)
        return await self._run(self._explain_blocking, settings, song_id, await self._allowed(settings), profile)

    def _explain_blocking(
        self, settings: dict[str, Any], song_id: int, allowed: set[int] | None, profile: int | None = None
    ) -> dict[str, Any] | None:
        library = self._library
        mode = library.rating_mode_for(profile)
        weighted = weigh(
            library.candidates(profile, settings["tags"]),
            settings,
            mode,
            self._clock(),
            allowed,
            library.grouping_for(profile),
        )
        return explain(weighted, song_id, settings, mode, library.plays_per_day(profile=profile))


def _longest_run(order: list[str], rank: dict[str, int]) -> list[str]:
    """The longest selection of `order` that is still in the old order given by `rank`."""
    best: list[list[str]] = []
    for index, item_id in enumerate(order):
        longest = max((best[j] for j in range(index) if rank[order[j]] < rank[item_id]), key=len, default=[])
        best.append([*longest, item_id])
    return max(best, key=len, default=[])


def _upcoming(queue: QueueInfo, items: list[QueueEntry]) -> list[QueueEntry]:
    current = queue.current_index if queue.current_index is not None else -1
    return items[current + 1 :]


async def _quietly(action: Awaitable[Any]) -> None:
    """Something that is nice to have but may fail."""
    try:
        await action
    except BackendError as err:
        _LOGGER.debug("Backend declined: %s", err)
