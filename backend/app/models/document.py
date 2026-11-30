from sqlalchemy import Boolean, Column, Integer, String, Text
from app.database import Base
from app.models.base import TimestampMixin


class Document(TimestampMixin, Base):
    """A downloadable document (constitution, policies) on the Leadership page."""

    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_sw = Column(Text, nullable=True)
    description_en = Column(Text, nullable=True)
    file_url = Column(String(1000), nullable=False)
    file_size = Column(Integer, nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    published = Column(Boolean, nullable=False, default=False)
