from sqlalchemy import Column, Integer, String, Boolean, Text, Date
from app.database import Base
from app.models.base import TimestampMixin


class Sermon(TimestampMixin, Base):
    __tablename__ = "sermons"

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    preacher = Column(String(255), nullable=False)
    date = Column(Date, nullable=False, index=True)
    duration = Column(String(20), nullable=True)
    video_url = Column(String(1000), nullable=True)
    audio_url = Column(String(1000), nullable=True)
    thumbnail = Column(String(1000), nullable=True)
    series_sw = Column(String(255), nullable=True)
    series_en = Column(String(255), nullable=True)
    scripture = Column(String(255), nullable=True)
    featured = Column(Boolean, default=False)
    published = Column(Boolean, default=True, index=True)
