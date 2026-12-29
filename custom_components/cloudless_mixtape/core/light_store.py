"""What the light show keeps about songs."""

from __future__ import annotations

import json
import time

from .database import Database
from .light_music import SongMemory
from .lights import ADJUST_MAX


class LightStore:
    """Reads and writes the table `song_lights`."""

    def __init__(self, db: Database) -> None:
        self.db = db

    def song(self, song_id: int) -> tuple[int, SongMemory | None]:
        """How much calmer or stronger a song was wished to be, and what is known of it."""
        with self.db.lock:
            row = self.db.conn.execute(
                "SELECT adjust, memory FROM song_lights WHERE song_id = ?", (song_id,)
            ).fetchone()
        if row is None:
            return 0, None
        return row["adjust"], SongMemory.from_dict(json.loads(row["memory"])) if row["memory"] else None

    def remember(self, song_id: int, memory: SongMemory) -> None:
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT INTO song_lights (song_id, memory, heard_at) SELECT id, ?, ? FROM songs WHERE id = ?
                   ON CONFLICT (song_id) DO UPDATE SET memory = excluded.memory, heard_at = excluded.heard_at""",
                (json.dumps(memory.as_dict()), int(time.time()), song_id),
            )

    def adjust(self, song_id: int, steps: int) -> int:
        """Wish a song calmer or stronger, for everybody."""
        steps = min(ADJUST_MAX, max(-ADJUST_MAX, steps))
        with self.db.transaction() as conn:
            conn.execute(
                """INSERT INTO song_lights (song_id, adjust) SELECT id, ? FROM songs WHERE id = ?
                   ON CONFLICT (song_id) DO UPDATE SET adjust = excluded.adjust""",
                (steps, song_id),
            )
        return steps
