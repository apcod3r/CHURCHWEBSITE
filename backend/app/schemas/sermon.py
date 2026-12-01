from pydantic import BaseModel
from typing import Optional
import datetime as dt
from datetime import date
from app.schemas.base import TimestampSchema


class SermonBase(BaseModel):
    title_sw: str = ""
    title_en: str = ""
    preacher: str
    date: date
    featured: bool = False
    published: bool = True
    duration: Optional[str] = None
    video_url: Optional[str] = None
    audio_url: Optional[str] = None
    thumbnail: Optional[str] = None
    series_sw: Optional[str] = None
    series_en: Optional[str] = None
    scripture: Optional[str] = None


class SermonCreate(SermonBase):
    pass


class SermonUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    preacher: Optional[str] = None
    date: Optional[dt.date] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None
    duration: Optional[str] = None
    video_url: Optional[str] = None
    audio_url: Optional[str] = None
    thumbnail: Optional[str] = None
    series_sw: Optional[str] = None
    series_en: Optional[str] = None
    scripture: Optional[str] = None


class SermonResponse(TimestampSchema, SermonBase):
    id: int
