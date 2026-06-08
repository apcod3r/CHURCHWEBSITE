from pydantic import BaseModel, EmailStr
from typing import Optional
from app.schemas.base import TimestampSchema


class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str


class ContactMessageResponse(TimestampSchema, ContactMessageCreate):
    id: int
    is_read: bool


class PrayerRequestCreate(BaseModel):
    name: str
    request: str
    is_private: bool = True


class PrayerRequestResponse(TimestampSchema, PrayerRequestCreate):
    id: int
    status: str
