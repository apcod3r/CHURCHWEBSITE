from sqlalchemy import Column, Integer, String, Boolean, Text, Date, ForeignKey
from sqlalchemy.dialects.postgresql import ARRAY
from app.database import Base
from app.models.base import TimestampMixin


class News(TimestampMixin, Base):
    __tablename__ = "news"

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    excerpt_sw = Column(Text, nullable=False)
    excerpt_en = Column(Text, nullable=False)
    content_sw = Column(Text, nullable=False)
    content_en = Column(Text, nullable=False)
    image = Column(String(1000), nullable=True)
    category = Column(String(100), nullable=False, index=True)
    published_at = Column(Date, nullable=True)
    author = Column(String(255), nullable=False)
    featured = Column(Boolean, default=False)
    published = Column(Boolean, default=False, index=True)
