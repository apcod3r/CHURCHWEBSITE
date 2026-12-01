from pydantic import BaseModel
from typing import Optional, List
import datetime as dt
from datetime import date
from app.schemas.base import TimestampSchema


class PhotoSchema(BaseModel):
    url: str
    caption_sw: Optional[str] = None
    caption_en: Optional[str] = None
    sort_order: int = 0
    model_config = {"from_attributes": True}


class GalleryAlbumBase(BaseModel):
    title_sw: str = ""
    title_en: str = ""
    category: str
    description_sw: Optional[str] = None
    description_en: Optional[str] = None
    cover_image: Optional[str] = None
    date: Optional[dt.date] = None
    published: bool = True


class GalleryAlbumCreate(GalleryAlbumBase):
    photos: List[PhotoSchema] = []


class GalleryAlbumUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    category: Optional[str] = None
    description_sw: Optional[str] = None
    description_en: Optional[str] = None
    cover_image: Optional[str] = None
    date: Optional[dt.date] = None
    published: Optional[bool] = None
    # When sent, the album's photos are replaced by this list (add, remove, reorder).
    photos: Optional[List[PhotoSchema]] = None


class GalleryAlbumResponse(TimestampSchema, GalleryAlbumBase):
    id: int
    photos: List[PhotoSchema] = []
