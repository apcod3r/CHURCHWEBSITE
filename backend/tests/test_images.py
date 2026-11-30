import io

from PIL import Image

from app.utils.images import compress_image


def _jpeg(size, orientation=None) -> bytes:
    img = Image.new("RGB", size, (90, 140, 200))
    buf = io.BytesIO()
    if orientation:
        exif = Image.Exif()
        exif[0x0112] = orientation  # camera says: rotate when shown
        img.save(buf, "JPEG", quality=95, exif=exif.tobytes())
    else:
        img.save(buf, "JPEG", quality=95)
    return buf.getvalue()


def test_compress_rotates_and_resizes():
    data = _jpeg((4000, 3000), orientation=6)
    out, ext = compress_image(data, "image/jpeg")
    assert ext == ".jpg"
    assert Image.open(io.BytesIO(out)).size == (1440, 1920)
    assert len(out) < len(data)


def test_small_image_not_upscaled():
    out, _ = compress_image(_jpeg((800, 600)), "image/jpeg")
    assert Image.open(io.BytesIO(out)).size == (800, 600)


def test_png_with_alpha_becomes_webp():
    buf = io.BytesIO()
    Image.new("RGBA", (300, 200), (255, 0, 0, 128)).save(buf, "PNG")
    out, ext = compress_image(buf.getvalue(), "image/png")
    assert ext == ".webp"
    assert Image.open(io.BytesIO(out)).format == "WEBP"


def test_gif_unchanged():
    buf = io.BytesIO()
    Image.new("P", (20, 20)).save(buf, "GIF")
    out, ext = compress_image(buf.getvalue(), "image/gif")
    assert (out, ext) == (buf.getvalue(), ".gif")


def test_svg_upload_refused(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))
    r = client.post("/api/v1/media/upload", headers=auth("editor"),
                    files={"file": ("x.svg", b"<svg onload='alert(1)'/>", "image/svg+xml")})
    assert r.status_code == 400


def test_upload_returns_jpg_url(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))
    buf = io.BytesIO()
    Image.new("RGB", (2400, 1600), (10, 120, 60)).save(buf, "PNG")
    r = client.post("/api/v1/media/upload", headers=auth("editor"),
                    files={"file": ("picha.png", buf.getvalue(), "image/png")})
    assert r.status_code == 200, r.text
    assert r.json()["url"].endswith(".jpg")
    saved = Image.open(tmp_path / r.json()["filename"])
    assert saved.size == (1920, 1280)
    assert r.json()["size"] == (tmp_path / r.json()["filename"]).stat().st_size


def test_hero_upload_is_compressed(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))
    r = client.post("/api/v1/hero/images", headers=auth("editor"),
                    files={"file": ("kanisa.jpg", _jpeg((3000, 2000)), "image/jpeg")})
    assert r.status_code == 200, r.text
    assert Image.open(tmp_path / r.json()["filename"]).size == (1920, 1280)


def test_a_broken_image_is_refused(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))
    r = client.post("/api/v1/media/upload", headers=auth("editor"),
                    files={"file": ("picha.jpg", b"not really a picture", "image/jpeg")})
    assert r.status_code == 400
