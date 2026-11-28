from sqlalchemy import Column, Integer, String, Boolean, Text, Date, Index
from app.database import Base
from app.models.base import TimestampMixin


class Event(TimestampMixin, Base):
    __tablename__ = "events"
    __table_args__ = (
        Index("ix_events_published_date", "published", "date"),
    )

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_sw = Column(Text, nullable=False)
    description_en = Column(Text, nullable=False)
    date = Column(Date, nullable=False)
    time = Column(String(10), nullable=False)
    location_sw = Column(String(500), nullable=False)
    location_en = Column(String(500), nullable=False)
    image = Column(String(1000), nullable=True)
    category = Column(String(100), nullable=False)
    featured = Column(Boolean, default=False)
    published = Column(Boolean, default=True)
