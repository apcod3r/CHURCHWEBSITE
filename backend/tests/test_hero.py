import importlib.util
import io
from pathlib import Path

from PIL import Image

URL = "/api/v1/hero"
MIGRATION = Path(__file__).resolve().parents[1] / "alembic" / "versions" / "a5b6c7d8e9f0_hero_focus_position.py"


def _png() -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (10, 10), (120, 40, 200)).save(buf, "PNG")
    return buf.getvalue()


def test_editor_can_update_hero(client, auth):
    r = client.put(URL, json={"text_position": "right"}, headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert client.get(URL).json()["text_position"] == "right"


def test_viewer_cannot_update_hero(client, auth):
    assert client.put(URL, json={"text_position": "right"}, headers=auth("viewer")).status_code == 403


def test_focus_saved(client, auth):
    images = [{"url": "/media/files/a.jpg", "focus_x": 20, "focus_y": 70}]
    r = client.put(URL, json={"bg_images": images}, headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert client.get(URL).json()["bg_images"] == images


def test_focus_out_of_range(client, auth):
    r = client.put(URL, json={"bg_images": [{"url": "/media/files/a.jpg", "focus_x": 120, "focus_y": 50}]},
                   headers=auth("editor"))
    assert r.status_code == 422


def test_overlay_too_dark_refused(client, auth):
    assert client.put(URL, json={"overlay_opacity": 0.99}, headers=auth("editor")).status_code == 422


def test_upload_appends_centered_image(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))  # never write into the real uploads
    r = client.post(f"{URL}/images", headers=auth("editor"), files={"file": ("a.png", _png(), "image/png")})
    assert r.status_code == 200, r.text
    last = client.get(URL).json()["bg_images"][-1]
    assert last["focus_x"] == 50 and last["focus_y"] == 50
    assert last["url"] == r.json()["url"]


def test_hero_text_needs_both_languages(client, auth):
    h = auth("editor")
    client.put(URL, json={"tagline_sw": "Kusini Magharibi", "tagline_en": "Southern Western"}, headers=h)
    r = client.put(URL, json={"tagline_en": ""}, headers=h)
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["tagline"]


def test_editor_can_add_a_verse(client, auth):
    r = client.post("/api/v1/verses/", headers=auth("editor"), json={
        "verse_sw": "Bwana ndiye mchungaji wangu", "verse_en": "The Lord is my shepherd",
        "reference_sw": "Zaburi 23:1", "reference_en": "Psalm 23:1",
        "reflection_sw": "Tumaini", "reflection_en": "Hope"})
    assert r.status_code in (200, 201), r.text


def test_migration_converts_strings():
    spec = importlib.util.spec_from_file_location("hero_migration", MIGRATION)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    assert mod.convert_images('["/a.jpg"]') == '[{"url": "/a.jpg", "focus_x": 50, "focus_y": 50}]'
    assert mod.convert_images(None) == "[]"
    assert mod.revert_images('[{"url": "/a.jpg", "focus_x": 20, "focus_y": 70}]') == '["/a.jpg"]'
