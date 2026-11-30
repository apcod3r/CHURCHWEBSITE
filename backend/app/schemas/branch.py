from pydantic import BaseModel
from typing import Optional
from app.schemas.base import TimestampSchema


class BranchBase(BaseModel):
    name: str
    location_sw: str = ""
    location_en: str = ""
    leader: str
    service_time_sw: str = ""
    service_time_en: str = ""
    is_active: bool = True
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    map_url: Optional[str] = None
    image: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None


class BranchCreate(BranchBase):
    pass


class BranchUpdate(BaseModel):
    name: Optional[str] = None
    location_sw: Optional[str] = None
    location_en: Optional[str] = None
    leader: Optional[str] = None
    service_time_sw: Optional[str] = None
    service_time_en: Optional[str] = None
    is_active: Optional[bool] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    map_url: Optional[str] = None
    image: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None


class BranchResponse(TimestampSchema, BranchBase):
    id: int
