from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from app.schemas.base import TimestampSchema


class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: str = "viewer"


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class UserResponse(TimestampSchema):
    id: int
    email: str
    name: str
    role: str
    is_active: bool
    last_login: Optional[datetime] = None
