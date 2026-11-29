from sqlalchemy import Boolean, Column, Integer, String, Text, Date, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class GalleryAlbum(TimestampMixin, Base):
    __tablename__ = "gallery_albums"

    id = Column(Integer, primary_key=True, index=True)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_sw = Column(Text, nullable=True)
    description_en = Column(Text, nullable=True)
    cover_image = Column(String(1000), nullable=True)
    date = Column(Date, nullable=True)
    category = Column(String(100), nullable=False, index=True)
    published = Column(Boolean, nullable=False, default=True)

    photos = relationship("GalleryPhoto", back_populates="album",
                          order_by="GalleryPhoto.sort_order", cascade="all, delete-orphan")


class GalleryPhoto(Base):
    __tablename__ = "gallery_photos"

    id = Column(Integer, primary_key=True, index=True)
    album_id = Column(Integer, ForeignKey("gallery_albums.id", ondelete="CASCADE"), nullable=False)
    url = Column(String(1000), nullable=False)
    caption_sw = Column(String(500), nullable=True)
    caption_en = Column(String(500), nullable=True)
    sort_order = Column(Integer, default=0)

    album = relationship("GalleryAlbum", back_populates="photos")
