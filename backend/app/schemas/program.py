from pydantic import BaseModel
from typing import Optional
from app.schemas.base import TimestampSchema


class ProgramBase(BaseModel):
    title_sw: str
    title_en: str
    description_sw: str
    description_en: str
    schedule_sw: str
    schedule_en: str
    leader: str
    category: str
    featured: bool = False
    published: bool = True
    image: Optional[str] = None


class ProgramCreate(ProgramBase):
    pass


class ProgramUpdate(BaseModel):
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    description_sw: Optional[str] = None
    description_en: Optional[str] = None
    schedule_sw: Optional[str] = None
    schedule_en: Optional[str] = None
    leader: Optional[str] = None
    category: Optional[str] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None
    image: Optional[str] = None


class ProgramResponse(TimestampSchema, ProgramBase):
    id: int
