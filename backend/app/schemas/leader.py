from app.core.html import RichText
from pydantic import BaseModel
from typing import Optional
from app.schemas.base import TimestampSchema


class LeaderBase(BaseModel):
    name: str
    role_sw: str = ""
    role_en: str = ""
    bio_sw: RichText = ""
    bio_en: RichText = ""
    sort_order: int = 0
    is_active: bool = True
    is_former: bool = False
    image: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class LeaderCreate(LeaderBase):
    pass


class LeaderUpdate(BaseModel):
    name: Optional[str] = None
    role_sw: Optional[str] = None
    role_en: Optional[str] = None
    bio_sw: Optional[RichText] = None
    bio_en: Optional[RichText] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None
    is_former: Optional[bool] = None
    image: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class LeaderResponse(TimestampSchema, LeaderBase):
    id: int
