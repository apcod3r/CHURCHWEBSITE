"""The two-language rule: something shown on the website needs both Swahili and English;
a hidden draft may have one language."""
import re
from typing import Any, Mapping, Sequence

from fastapi import HTTPException

_TAGS = re.compile(r"<[^>]*>")


def _blank(value: Any) -> bool:
    if value is None:
        return True
    text = _TAGS.sub("", str(value)).replace("&nbsp;", " ")
    return not text.strip()


def _fail(fields: list[str]) -> HTTPException:
    return HTTPException(status_code=422, detail={"code": "missing_translation", "fields": fields})


def assert_publishable(data: Mapping[str, Any], flag: str, pairs: Sequence[str]) -> None:
    """If data[flag] is on (shown on the website), every pair needs both languages."""
    if not data.get(flag):
        return
    missing = [p for p in pairs if _blank(data.get(f"{p}_sw")) or _blank(data.get(f"{p}_en"))]
    if missing:
        raise _fail(missing)


def assert_pair_complete(data: Mapping[str, Any], pairs: Sequence[str]) -> None:
    """Optional pairs: empty is fine, but if one language is filled the other must be too."""
    missing = [p for p in pairs if _blank(data.get(f"{p}_sw")) != _blank(data.get(f"{p}_en"))]
    if missing:
        raise _fail(missing)


def check(data: Mapping[str, Any], flag: str, required: Sequence[str], optional: Sequence[str] = ()) -> None:
    assert_publishable(data, flag, required)
    assert_pair_complete(data, optional)


def merged(row: Any, changes: Mapping[str, Any]) -> dict:
    """The state after a PATCH: the stored row with the changes laid over it."""
    current = {c.name: getattr(row, c.name) for c in row.__table__.columns}
    current.update({k: v for k, v in changes.items()})
    return current
