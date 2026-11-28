from cachetools import TTLCache
from threading import Lock
from typing import Any, Optional

_cache: TTLCache = TTLCache(maxsize=256, ttl=300)  # 5-minute TTL
_lock = Lock()


def cache_get(key: str) -> Optional[Any]:
    with _lock:
        return _cache.get(key)


def cache_set(key: str, value: Any) -> None:
    with _lock:
        _cache[key] = value


def cache_delete_prefix(prefix: str) -> None:
    with _lock:
        keys = [k for k in list(_cache.keys()) if k.startswith(prefix)]
        for k in keys:
            _cache.pop(k, None)


def cache_clear() -> None:
    with _lock:
        _cache.clear()
