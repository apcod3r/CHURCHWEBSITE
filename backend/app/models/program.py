from sqlalchemy import Column, Integer, String, Boolean, Text
from app.database import Base
from app.models.base import TimestampMixin


class Program(TimestampMixin, Base):
    __tablename__ = "programs"

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_sw = Column(Text, nullable=False)
    description_en = Column(Text, nullable=False)
    image = Column(String(1000), nullable=True)
    schedule_sw = Column(String(500), nullable=False)
    schedule_en = Column(String(500), nullable=False)
    leader = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    featured = Column(Boolean, default=False)
    published = Column(Boolean, default=True)
