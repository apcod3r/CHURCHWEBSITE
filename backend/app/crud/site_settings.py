import re

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.site_settings import SiteSettings
from app.schemas.site_settings import PAIRS, TEXT_FIELDS, URL_FIELDS


_MAX_LENGTH = {
    column.name: column.type.length
    for column in SiteSettings.__table__.columns
    if getattr(column.type, "length", None)
}


def _invalid(field: str) -> HTTPException:
    return HTTPException(status_code=422, detail={"code": "invalid_field", "field": field})


def get_site_settings(db: Session) -> SiteSettings:
    """The single settings row; created empty on first read."""
    row = db.get(SiteSettings, 1)
    if row is None:
        row = SiteSettings(id=1, is_live=False, theme="dark")
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


def clean_update(data: dict, current: SiteSettings) -> dict:
    """Normalise and validate the fields being changed. Raises 422 naming the field."""
    out = dict(data)
    if "theme" in out and out["theme"] is None:  # the look can't be emptied, only switched
        out.pop("theme")
    for field in TEXT_FIELDS:
        if field in out and out[field] is not None:
            value = out[field].strip()
            out[field] = value or None

    # Longer than the column holds: name the field instead of failing with a server error.
    for field, value in out.items():
        limit = _MAX_LENGTH.get(field)
        if limit and isinstance(value, str) and len(value) > limit:
            raise _invalid(field)

    for field in URL_FIELDS:
        value = out.get(field)
        if value and not re.match(r"^https?://\S+$", value):
            raise _invalid(field)

    # Only Google's "embed" links may be shown inside a page; share links show an empty frame.
    if out.get("map_embed_url") and not out["map_embed_url"].startswith("https://www.google.com/maps/embed"):
        raise _invalid("map_embed_url")

    if out.get("whatsapp_number"):
        digits = re.sub(r"[\s+\-()]", "", out["whatsapp_number"])
        if not re.fullmatch(r"\d{9,15}", digits):
            raise _invalid("whatsapp_number")
        out["whatsapp_number"] = digits

    # A two-language pair is either both filled or both empty, after this change.
    for pair in PAIRS:
        sw_key, en_key = f"{pair}_sw", f"{pair}_en"
        if sw_key not in out and en_key not in out:
            continue
        sw = out.get(sw_key, getattr(current, sw_key))
        en = out.get(en_key, getattr(current, en_key))
        if bool(sw) != bool(en):
            raise _invalid(en_key if sw else sw_key)
    return out


def update_site_settings(db: Session, data: dict) -> SiteSettings:
    row = get_site_settings(db)
    for field, value in clean_update(data, row).items():
        setattr(row, field, value)
    db.commit()
    db.refresh(row)
    return row
