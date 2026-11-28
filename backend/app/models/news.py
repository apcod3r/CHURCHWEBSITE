from sqlalchemy import Column, Integer, String, Boolean, Text, Date, Index
from app.database import Base
from app.models.base import TimestampMixin


class News(TimestampMixin, Base):
    __tablename__ = "news"
    __table_args__ = (
        Index("ix_news_published_category", "published", "category"),
        Index("ix_news_published_at_desc", "published_at"),
    )

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    excerpt_sw = Column(Text, nullable=False)
    excerpt_en = Column(Text, nullable=False)
    content_sw = Column(Text, nullable=False)
    content_en = Column(Text, nullable=False)
    image = Column(String(1000), nullable=True)
    category = Column(String(100), nullable=False)
    published_at = Column(Date, nullable=True)
    author = Column(String(255), nullable=False)
    featured = Column(Boolean, default=False)
    published = Column(Boolean, default=False)
