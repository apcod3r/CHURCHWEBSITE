from app.core.html import RichText
from pydantic import BaseModel
from typing import Optional, List
from app.schemas.base import TimestampSchema


class ActivitySchema(BaseModel):
    activity_sw: str = ""
    activity_en: str = ""
    model_config = {"from_attributes": True}


class DepartmentBase(BaseModel):
    name_sw: str = ""
    name_en: str = ""
    description_sw: RichText = ""
    description_en: RichText = ""
    leader: str
    icon: str = "Users"
    color: str = "#7c3aed"
    leader_image: Optional[str] = None
    image: Optional[str] = None
    contact_email: Optional[str] = None
    is_active: bool = True


class DepartmentCreate(DepartmentBase):
    activities: List[ActivitySchema] = []


class DepartmentUpdate(BaseModel):
    name_sw: Optional[str] = None
    name_en: Optional[str] = None
    description_sw: Optional[RichText] = None
    description_en: Optional[RichText] = None
    leader: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    leader_image: Optional[str] = None
    image: Optional[str] = None
    contact_email: Optional[str] = None
    is_active: Optional[bool] = None
    activities: Optional[List[ActivitySchema]] = None


class DepartmentResponse(TimestampSchema, DepartmentBase):
    id: int
    activities: List[ActivitySchema] = []
