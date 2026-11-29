import httpx
import pytest

from app.config import settings
from app.services import translation
from app.services.translation import TranslationError


async def fake_upper(text, source, target):
    return text.upper()


def test_split_chunks_roundtrip():
    text = ("Sentensi moja. " * 80).strip()
    chunks = translation.split_chunks(text, 450)
    assert len(chunks) > 1
    assert all(len(c) <= 450 for c in chunks)
    assert "".join(chunks) == text


def test_split_chunks_never_cuts_a_word():
    text = " ".join(["neno"] * 300)  # no sentence ends at all
    chunks = translation.split_chunks(text, 450)
    assert all(len(c) <= 450 for c in chunks)
    assert "".join(chunks) == text
    assert all(not c.startswith("eno") for c in chunks)


def test_short_text_is_one_chunk():
    assert translation.split_chunks("Habari njema.", 450) == ["Habari njema."]


@pytest.mark.asyncio
async def test_long_paragraphs_translated_piece_by_piece(monkeypatch):
    calls = []

    async def fake(text, source, target):
        calls.append(text)
        assert len(text) <= 450
        return text.upper()

    monkeypatch.setattr(translation, "_provider", fake)
    para = ("Yesu anatufundisha upendo na huruma kwa kila mtu. " * 20).strip()
    text = f"{para}\n\n{para}"
    out = await translation.translate_text(text, "sw", "en")
    assert out == text.upper()
    assert "\n\n" in out  # paragraph breaks kept
    assert len(calls) > 2


@pytest.mark.asyncio
async def test_html_tags_kept(monkeypatch):
    monkeypatch.setattr(translation, "_provider", fake_upper)
    out = await translation.translate_html(
        '<p><strong>Habari</strong> njema <a href="/x">hapa</a></p>', "sw", "en")
    assert out == '<p><strong>HABARI</strong> NJEMA <a href="/x">HAPA</a></p>'


def _transport(handler):
    real = httpx.AsyncClient

    def factory(*args, **kwargs):
        kwargs["transport"] = httpx.MockTransport(handler)
        return real(*args, **kwargs)
    return factory


@pytest.mark.asyncio
async def test_contact_email_sent(monkeypatch):
    seen = {}

    def handler(request):
        seen.update(dict(request.url.params))
        return httpx.Response(200, json={"responseStatus": 200, "responseData": {"translatedText": "Good news"}})

    monkeypatch.setattr(translation.httpx, "AsyncClient", _transport(handler))
    monkeypatch.setattr(settings, "TRANSLATE_CONTACT_EMAIL", "office@example.org")
    assert await translation._provider("Habari njema", "sw", "en") == "Good news"
    assert seen["de"] == "office@example.org"
    assert seen["langpair"] == "sw|en"


@pytest.mark.asyncio
async def test_quota_warning_maps_to_quota(monkeypatch):
    def handler(request):
        return httpx.Response(200, json={"responseStatus": 200, "responseData": {
            "translatedText": "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY"}})

    monkeypatch.setattr(translation.httpx, "AsyncClient", _transport(handler))
    with pytest.raises(TranslationError) as e:
        await translation._provider("Habari", "sw", "en")
    assert e.value.code == "quota"


@pytest.mark.asyncio
async def test_length_limit_reply_is_not_passed_off_as_a_translation(monkeypatch):
    def handler(request):
        return httpx.Response(200, json={"responseStatus": 403, "responseData": {
            "translatedText": "QUERY LENGTH LIMIT EXCEEDED. MAX ALLOWED QUERY : 500 CHARS"}})

    monkeypatch.setattr(translation.httpx, "AsyncClient", _transport(handler))
    with pytest.raises(TranslationError) as e:
        await translation._provider("x" * 600, "sw", "en")
    assert e.value.code == "unavailable"


def test_editor_can_translate(client, auth, monkeypatch):
    monkeypatch.setattr(translation, "_provider", fake_upper)
    r = client.post("/api/v1/translate/", json={"text": "habari", "source": "sw", "target": "en"},
                    headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert r.json()["translated"] == "HABARI"


def test_long_article_accepted(client, auth, monkeypatch):
    monkeypatch.setattr(translation, "_provider", fake_upper)
    text = "Aya ndefu sana. " * 500  # 8 000 characters
    r = client.post("/api/v1/translate/", json={"text": text, "source": "sw", "target": "en"},
                    headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert r.json()["translated"] == text.strip().upper()


def test_quota_returns_429_code(client, auth, monkeypatch):
    async def boom(text, source, target):
        raise TranslationError("quota")

    monkeypatch.setattr(translation, "_provider", boom)
    r = client.post("/api/v1/translate/", json={"text": "habari", "source": "sw", "target": "en"},
                    headers=auth("editor"))
    assert r.status_code == 429
    assert r.json()["detail"] == {"code": "translation_quota"}


def test_unavailable_returns_503_code(client, auth, monkeypatch):
    async def boom(text, source, target):
        raise TranslationError("unavailable")

    monkeypatch.setattr(translation, "_provider", boom)
    r = client.post("/api/v1/translate/", json={"text": "habari", "source": "sw", "target": "en"},
                    headers=auth("editor"))
    assert r.status_code == 503
    assert r.json()["detail"] == {"code": "translation_unavailable"}
