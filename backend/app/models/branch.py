from sqlalchemy import Column, Integer, String, Boolean, Float
from app.database import Base
from app.models.base import TimestampMixin


class Branch(TimestampMixin, Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    location_sw = Column(String(255), nullable=False)
    location_en = Column(String(255), nullable=False)
    address = Column(String(500), nullable=True)
    leader = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    email = Column(String(255), nullable=True)
    service_time_sw = Column(String(255), nullable=False)
    service_time_en = Column(String(255), nullable=False)
    map_url = Column(String(1000), nullable=True)
    image = Column(String(1000), nullable=True)
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    is_active = Column(Boolean, default=True)
