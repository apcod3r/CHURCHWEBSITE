from app.core.html import RichText
from typing import Literal, Optional
from pydantic import BaseModel
from app.schemas.base import TimestampSchema

Kind = Literal["founding", "growth", "leadership", "achievement"]


class HistoryBase(BaseModel):
    year: int
    title_sw: str = ""
    title_en: str = ""
    description_sw: RichText = ""
    description_en: RichText = ""
    kind: Kind = "growth"
    image: Optional[str] = None
    sort_order: int = 0
    published: bool = False


class HistoryCreate(HistoryBase):
    pass


class HistoryUpdate(BaseModel):
    year: Optional[int] = None
    title_sw: Optional[str] = None
    title_en: Optional[str] = None
    description_sw: Optional[RichText] = None
    description_en: Optional[RichText] = None
    kind: Optional[Kind] = None
    image: Optional[str] = None
    sort_order: Optional[int] = None
    published: Optional[bool] = None


class HistoryResponse(TimestampSchema, HistoryBase):
    id: int
