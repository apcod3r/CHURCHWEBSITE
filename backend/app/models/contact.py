from sqlalchemy import Column, Integer, String, Text, Boolean
from app.database import Base
from app.models.base import TimestampMixin


class ContactMessage(TimestampMixin, Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    subject = Column(String(500), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)


class PrayerRequest(TimestampMixin, Base):
    __tablename__ = "prayer_requests"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    request = Column(Text, nullable=False)
    is_private = Column(Boolean, default=True)
    status = Column(String(50), default="pending")  # pending | prayed
