from app.core.html import RichText
from pydantic import BaseModel
from typing import Optional
import datetime as dt
from datetime import date
from app.schemas.base import TimestampSchema


class EventBase(BaseModel):
    title_sw: str = ""
    title_en: str = ""
    description_sw: RichText = ""
    description_en: RichText = ""
    date: date
    time: str
    location_sw: str = ""
    location_en: str = ""
    category: str
    featured: bool = False
    published: bool = True
    image: Optional[str] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    description_sw: Optional[RichText] = None
    description_en: Optional[RichText] = None
    date: Optional[dt.date] = None
    time: Optional[str] = None
    location_sw: Optional[str] = None
    location_en: Optional[str] = None
    category: Optional[str] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None
    image: Optional[str] = None


class EventResponse(TimestampSchema, EventBase):
    id: int
