from sqlalchemy import Column, Integer, String, Text
from app.database import Base
from app.models.base import TimestampMixin


class DailyVerse(Base, TimestampMixin):
    __tablename__ = "daily_verses"

    id = Column(Integer, primary_key=True, index=True)
    verse_sw = Column(Text, nullable=False)
    verse_en = Column(Text, nullable=False)
    reference_sw = Column(String(200), nullable=False)
    reference_en = Column(String(200), nullable=False)
    reflection_sw = Column(Text, nullable=False)
    reflection_en = Column(Text, nullable=False)
    sort_order = Column(Integer, default=0)
