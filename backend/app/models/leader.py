from sqlalchemy import Column, Integer, String, Boolean, Text
from app.database import Base
from app.models.base import TimestampMixin


class Leader(TimestampMixin, Base):
    __tablename__ = "leaders"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    role_sw = Column(String(255), nullable=False)
    role_en = Column(String(255), nullable=False)
    bio_sw = Column(Text, nullable=False)
    bio_en = Column(Text, nullable=False)
    image = Column(String(1000), nullable=True)
    email = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    # Former leaders show on the History page instead of the Leadership page
    is_former = Column(Boolean, default=False, nullable=False)
