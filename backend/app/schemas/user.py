from pydantic import BaseModel, EmailStr
from typing import Literal, Optional
from datetime import datetime
from app.schemas.base import TimestampSchema


Role = Literal["super_admin", "admin", "editor", "viewer"]


class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: Role = "viewer"


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[Role] = None
    is_active: Optional[bool] = None


class UserResponse(TimestampSchema):
    id: int
    email: str
    name: str
    role: str
    is_active: bool
    last_login: Optional[datetime] = None
