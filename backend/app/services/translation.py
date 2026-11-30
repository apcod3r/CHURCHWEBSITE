"""Translation between Swahili and English.

The free MyMemory service takes at most 500 characters per request, so long text is
split into pieces of at most 450 characters at paragraph, sentence or word boundaries,
translated piece by piece, and put back together with its line breaks.
`_provider` is the only place that talks to the outside service; swap it to change
provider.
"""
import html
import re
from html.parser import HTMLParser
from typing import Literal

import httpx

from app.config import settings

MYMEMORY_URL = "https://api.mymemory.translated.net/get"
MAX_CHUNK = 450


class TranslationError(Exception):
    def __init__(self, code: Literal["unavailable", "quota"]):
        super().__init__(code)
        self.code = code


def _cut_point(text: str, max_len: int) -> int:
    """Where to end a piece of at most max_len characters: after a sentence end, else
    after a space, else (one enormous word) at max_len."""
    window = text[: max_len + 1]
    best = -1
    for match in re.finditer(r"[.!?]\s+", window):
        if match.end() <= max_len:
            best = match.end()
    if best > 0:
        return best
    space = window.rfind(" ", 0, max_len)
    return space + 1 if space > 0 else max_len


def split_chunks(text: str, max_len: int = MAX_CHUNK) -> list[str]:
    """Split into pieces of at most max_len characters; "".join(pieces) == text."""
    chunks: list[str] = []
    rest = text
    while len(rest) > max_len:
        cut = _cut_point(rest, max_len)
        chunks.append(rest[:cut])
        rest = rest[cut:]
    if rest:
        chunks.append(rest)
    return chunks


async def _translate_piece(piece: str, source: str, target: str) -> str:
    """Translate one piece, keeping its surrounding whitespace."""
    core = piece.strip()
    if not core:
        return piece
    lead = piece[: len(piece) - len(piece.lstrip())]
    trail = piece[len(piece.rstrip()):]
    return lead + await _provider(core, source, target) + trail


async def translate_text(text: str, source: str, target: str) -> str:
    """Translate plain text of any length, line by line and piece by piece."""
    out = []
    for part in re.split(r"(\n+)", text):  # keep the line breaks exactly
        if not part or part.startswith("\n"):
            out.append(part)
            continue
        for piece in split_chunks(part):
            out.append(await _translate_piece(piece, source, target))
    return "".join(out)


class _Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts: list[tuple[str, str]] = []  # ("tag" | "text", value)

    def handle_starttag(self, tag, attrs):
        self.parts.append(("tag", self.get_starttag_text() or f"<{tag}>"))

    def handle_startendtag(self, tag, attrs):
        self.parts.append(("tag", self.get_starttag_text() or f"<{tag}/>"))

    def handle_endtag(self, tag):
        self.parts.append(("tag", f"</{tag}>"))

    def handle_data(self, data):
        self.parts.append(("text", data))


async def translate_html(markup: str, source: str, target: str) -> str:
    """Translate only the text between tags; tags and attributes come back unchanged."""
    collector = _Collector()
    collector.feed(markup)
    collector.close()
    out = []
    for kind, value in collector.parts:
        if kind == "tag" or not value.strip():
            out.append(value)
        else:
            out.append(html.escape(await translate_text(value, source, target), quote=False))
    return "".join(out)


async def _provider(text: str, source: str, target: str) -> str:
    """MyMemory. Raises TranslationError("quota") when the daily limit is used up and
    TranslationError("unavailable") for anything else that is not a translation."""
    params = {"q": text, "langpair": f"{source}|{target}"}
    if settings.TRANSLATE_CONTACT_EMAIL:
        params["de"] = settings.TRANSLATE_CONTACT_EMAIL
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(MYMEMORY_URL, params=params)
    except httpx.HTTPError as exc:
        raise TranslationError("unavailable") from exc
    if resp.status_code == 429:
        raise TranslationError("quota")
    try:
        data = resp.json()
    except ValueError as exc:
        raise TranslationError("unavailable") from exc
    translated = (data.get("responseData") or {}).get("translatedText") or ""
    try:
        status = int(data.get("responseStatus", resp.status_code))
    except (TypeError, ValueError):
        status = resp.status_code
    if status == 429 or "MYMEMORY WARNING" in translated:
        raise TranslationError("quota")
    if resp.status_code != 200 or status != 200 or not translated:
        raise TranslationError("unavailable")
    return translated
