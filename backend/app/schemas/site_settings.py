from typing import Literal, Optional
from pydantic import BaseModel

TEXT_FIELDS = (
    "address_sw", "address_en", "phone_primary", "phone_secondary", "email_primary",
    "email_secondary", "whatsapp_number", "office_hours_sw", "office_hours_en",
    "facebook_url", "youtube_url", "instagram_url", "map_embed_url", "live_tv_url",
    "radio_stream_url", "schedule_sw", "schedule_en", "history_intro_sw", "history_intro_en",
    "members_count",
)
URL_FIELDS = ("facebook_url", "youtube_url", "instagram_url", "live_tv_url", "radio_stream_url")
PAIRS = ("address", "office_hours", "schedule", "history_intro")


class SiteSettingsUpdate(BaseModel):
    """Every field optional: only the fields sent are changed."""
    address_sw: Optional[str] = None
    address_en: Optional[str] = None
    phone_primary: Optional[str] = None
    phone_secondary: Optional[str] = None
    email_primary: Optional[str] = None
    email_secondary: Optional[str] = None
    whatsapp_number: Optional[str] = None
    office_hours_sw: Optional[str] = None
    office_hours_en: Optional[str] = None
    facebook_url: Optional[str] = None
    youtube_url: Optional[str] = None
    instagram_url: Optional[str] = None
    map_embed_url: Optional[str] = None
    live_tv_url: Optional[str] = None
    is_live: Optional[bool] = None
    radio_stream_url: Optional[str] = None
    schedule_sw: Optional[str] = None
    schedule_en: Optional[str] = None
    history_intro_sw: Optional[str] = None
    history_intro_en: Optional[str] = None
    members_count: Optional[str] = None
    theme: Optional[Literal["dark", "light"]] = None


class SiteSettingsResponse(SiteSettingsUpdate):
    is_live: bool = False
    theme: Literal["dark", "light"] = "dark"

    model_config = {"from_attributes": True}
