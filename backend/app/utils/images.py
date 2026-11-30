"""Uploaded photos are made web-sized: turned the right way up, at most 1920 px on the
longest side (never enlarged), saved at quality 80 with camera data (EXIF) removed.
Photos with transparency become WebP; others JPEG. GIFs are kept as they are."""
import io

from PIL import Image, ImageOps, UnidentifiedImageError

MAX_SIDE = 1920
QUALITY = 80


class NotAnImage(ValueError):
    pass


def compress_image(data: bytes, content_type: str) -> tuple[bytes, str]:
    """Return (bytes, extension with the dot)."""
    if content_type == "image/gif":
        return data, ".gif"
    try:
        img = Image.open(io.BytesIO(data))
        img.load()
    except (UnidentifiedImageError, OSError) as exc:
        raise NotAnImage("not a picture") from exc

    img = ImageOps.exif_transpose(img)
    img.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)  # keeps the shape, never enlarges

    has_alpha = img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info)
    out = io.BytesIO()
    if has_alpha:
        img.convert("RGBA").save(out, "WEBP", quality=QUALITY)
        return out.getvalue(), ".webp"
    img.convert("RGB").save(out, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    return out.getvalue(), ".jpg"
