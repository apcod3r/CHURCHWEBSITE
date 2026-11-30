import json
import os
import uuid
from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core import bilingual
from app.dependencies import get_db, get_current_editor
from app.crud.hero import get_settings, update_settings, get_today_verse, crud_verse
from app.config import settings as app_settings
from app.utils.images import NotAnImage, compress_image

router = APIRouter(prefix="/hero", tags=["Hero"])
verse_router = APIRouter(prefix="/verses", tags=["Verses"])

# ── Schemas ────────────────────────────────────────────────────────────────────

class HeroImage(BaseModel):
    """A background photo and the point (in %) that must stay in view when it is cropped."""
    url: str
    focus_x: float = Field(50, ge=0, le=100)
    focus_y: float = Field(50, ge=0, le=100)


HERO_PAIRS = ("church_name", "tagline", "subtitle", "btn1_label", "btn2_label")


def _images(raw) -> list[dict]:
    """Stored list -> list of {url, focus_x, focus_y}; plain addresses (old format) are centred."""
    try:
        items = json.loads(raw or "[]")
    except ValueError:
        return []
    return [i if isinstance(i, dict) else {"url": i, "focus_x": 50, "focus_y": 50} for i in items]


def _out(obj) -> dict:
    data = {c.name: getattr(obj, c.name) for c in obj.__table__.columns}
    data["bg_images"] = _images(obj.bg_images)
    return data


class HeroSettingsIn(BaseModel):
    bg_type: Optional[str] = None
    bg_images: Optional[list[HeroImage]] = None
    bg_video_url: Optional[str] = None
    overlay_opacity: Optional[float] = Field(None, ge=0, le=0.95)
    text_position: Optional[Literal["left", "center", "right"]] = None
    overlay_color: Optional[str] = None
    church_name_sw: Optional[str] = None
    church_name_en: Optional[str] = None
    tagline_sw: Optional[str] = None
    tagline_en: Optional[str] = None
    subtitle_sw: Optional[str] = None
    subtitle_en: Optional[str] = None
    btn1_label_sw: Optional[str] = None
    btn1_label_en: Optional[str] = None
    btn1_href: Optional[str] = None
    btn2_label_sw: Optional[str] = None
    btn2_label_en: Optional[str] = None
    btn2_href: Optional[str] = None
    verse_auto_rotate: Optional[bool] = None
    verse_manual_id: Optional[int] = None
    slider_interval: Optional[int] = None
    slider_transition: Optional[str] = None


class VerseIn(BaseModel):
    verse_sw: str
    verse_en: str
    reference_sw: str
    reference_en: str
    reflection_sw: str
    reflection_en: str
    sort_order: int = 0


class VerseUpdate(BaseModel):
    verse_sw: Optional[str] = None
    verse_en: Optional[str] = None
    reference_sw: Optional[str] = None
    reference_en: Optional[str] = None
    reflection_sw: Optional[str] = None
    reflection_en: Optional[str] = None
    sort_order: Optional[int] = None


# ── Hero settings endpoints ────────────────────────────────────────────────────

@router.get("")
def read_hero(db: Session = Depends(get_db)):
    s = get_settings(db)
    verse = get_today_verse(db, s)
    data = _out(s)
    data["today_verse"] = (
        {c.name: getattr(verse, c.name) for c in verse.__table__.columns}
        if verse else None
    )
    return data


@router.put("", dependencies=[Depends(get_current_editor)])
def write_hero(payload: HeroSettingsIn, db: Session = Depends(get_db)):
    """Media staff (editors) and admins edit the front page. Its text is always on show, so
    each text pair must have both languages (or neither)."""
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    bilingual.assert_pair_complete(bilingual.merged(get_settings(db), data), HERO_PAIRS)
    if "bg_images" in data:
        data["bg_images"] = json.dumps(data["bg_images"])
    return _out(update_settings(db, data))


# ── Hero background image upload / delete ─────────────────────────────────────

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@router.post("/images", dependencies=[Depends(get_current_editor)])
async def upload_hero_image(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(400, f"Type '{file.content_type}' not allowed. Use JPEG/PNG/WEBP/GIF.")
    contents = await file.read()
    max_bytes = app_settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(413, f"File exceeds {app_settings.MAX_UPLOAD_SIZE_MB} MB limit.")

    try:
        contents, ext = compress_image(contents, file.content_type)
    except NotAnImage:
        raise HTTPException(400, "This file is not a picture.")
    filename = f"hero_{uuid.uuid4().hex}{ext}"
    media_dir = os.path.abspath(app_settings.MEDIA_DIR)
    os.makedirs(media_dir, exist_ok=True)
    with open(os.path.join(media_dir, filename), "wb") as f:
        f.write(contents)

    url = f"/media/files/{filename}"
    s = get_settings(db)
    images = _images(s.bg_images)
    images.append({"url": url, "focus_x": 50, "focus_y": 50})
    update_settings(db, {"bg_images": json.dumps(images)})
    return {"url": url, "filename": filename}


@router.delete("/images/{filename}", dependencies=[Depends(get_current_editor)])
def delete_hero_image(filename: str, db: Session = Depends(get_db)):
    safe = os.path.basename(filename)
    media_dir = os.path.abspath(app_settings.MEDIA_DIR)
    path = os.path.join(media_dir, safe)
    if os.path.exists(path):
        os.remove(path)
    s = get_settings(db)
    url = f"/media/files/{safe}"
    images = [i for i in _images(s.bg_images) if i["url"] != url]
    update_settings(db, {"bg_images": json.dumps(images)})
    return {"detail": "Deleted."}


# ── Daily verse endpoints ──────────────────────────────────────────────────────

@verse_router.get("")
def list_verses(page: int = 1, per_page: int = 50, db: Session = Depends(get_db)):
    skip = (page - 1) * per_page
    items, total = crud_verse.get_multi(db, skip=skip, limit=per_page)
    return {"total": total, "page": page, "per_page": per_page,
            "pages": max(1, -(-total // per_page)), "items": items}


@verse_router.post("/", dependencies=[Depends(get_current_editor)])
def create_verse(payload: VerseIn, db: Session = Depends(get_db)):
    return crud_verse.create(db, obj_in=payload.model_dump())


@verse_router.put("/{verse_id}", dependencies=[Depends(get_current_editor)])
def update_verse(verse_id: int, payload: VerseUpdate, db: Session = Depends(get_db)):
    obj = crud_verse.get(db, verse_id)
    if not obj:
        raise HTTPException(404, "Verse not found.")
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    return crud_verse.update(db, db_obj=obj, obj_in=data)


@verse_router.delete("/{verse_id}", dependencies=[Depends(get_current_editor)])
def delete_verse(verse_id: int, db: Session = Depends(get_db)):
    obj = crud_verse.delete(db, id=verse_id)
    if not obj:
        raise HTTPException(404, "Verse not found.")
    return {"detail": "Deleted."}
