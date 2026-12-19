import time
from collections import defaultdict, deque

from fastapi import HTTPException


class RateLimiter:
    """Simple in-memory sliding-window limiter (fine for a single server)."""

    def __init__(self):
        self.hits: dict[str, deque] = defaultdict(deque)

    def check(self, key: str, limit: int, window: int, message: str) -> None:
        now = time.monotonic()
        queue = self.hits[key]
        while queue and now - queue[0] > window:
            queue.popleft()
        if len(queue) >= limit:
            raise HTTPException(status_code=429, detail=message)
        queue.append(now)

    def reset(self) -> None:
        self.hits.clear()


limiter = RateLimiter()
