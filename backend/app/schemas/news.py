from app.core.html import RichText
from pydantic import BaseModel
from typing import Optional
from datetime import date
from app.schemas.base import TimestampSchema


class NewsBase(BaseModel):
    title_sw: str = ""
    title_en: str = ""
    excerpt_sw: str = ""
    excerpt_en: str = ""
    content_sw: RichText = ""
    content_en: RichText = ""
    category: str
    author: str
    featured: bool = False
    published: bool = False
    image: Optional[str] = None
    published_at: Optional[date] = None


class NewsCreate(NewsBase):
    pass


class NewsUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    excerpt_sw: Optional[str] = None
    excerpt_en: Optional[str] = None
    content_sw: Optional[RichText] = None
    content_en: Optional[RichText] = None
    category: Optional[str] = None
    author: Optional[str] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None
    image: Optional[str] = None
    published_at: Optional[date] = None


class NewsResponse(TimestampSchema, NewsBase):
    id: int
