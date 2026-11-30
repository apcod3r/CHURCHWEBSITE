from sqlalchemy import Boolean, Column, Integer, String, Text
from app.database import Base
from app.models.base import TimestampMixin


class SiteSettings(TimestampMixin, Base):
    """One row (id=1): contacts, social links, live TV/radio and numbers shown on the site."""

    __tablename__ = "site_settings"

    id = Column(Integer, primary_key=True)
    address_sw = Column(Text, nullable=True)
    address_en = Column(Text, nullable=True)
    phone_primary = Column(String(50), nullable=True)
    phone_secondary = Column(String(50), nullable=True)
    email_primary = Column(String(255), nullable=True)
    email_secondary = Column(String(255), nullable=True)
    whatsapp_number = Column(String(20), nullable=True)
    office_hours_sw = Column(Text, nullable=True)
    office_hours_en = Column(Text, nullable=True)
    facebook_url = Column(String(1000), nullable=True)
    youtube_url = Column(String(1000), nullable=True)
    instagram_url = Column(String(1000), nullable=True)
    map_embed_url = Column(String(2000), nullable=True)
    live_tv_url = Column(String(1000), nullable=True)
    is_live = Column(Boolean, nullable=False, default=False)
    radio_stream_url = Column(String(1000), nullable=True)
    schedule_sw = Column(Text, nullable=True)
    schedule_en = Column(Text, nullable=True)
    history_intro_sw = Column(Text, nullable=True)
    history_intro_en = Column(Text, nullable=True)
    members_count = Column(String(50), nullable=True)
    # Public site look: "dark" (the original) or "light" (the white look)
    theme = Column(String(10), nullable=False, default="dark")
