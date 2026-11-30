from sqlalchemy import Column, Integer, String, Text, Float, Boolean
from app.database import Base
from app.models.base import TimestampMixin


class HeroSettings(Base, TimestampMixin):
    __tablename__ = "hero_settings"

    id = Column(Integer, primary_key=True)  # always 1

    # Background
    bg_type = Column(String(20), default="single")          # "single"|"slider"|"video"
    bg_images = Column(Text, default="[]")                  # JSON list of {url, focus_x, focus_y}
    text_position = Column(String(10), nullable=False, default="left")  # left|center|right
    bg_video_url = Column(String(1000), nullable=True)
    overlay_opacity = Column(Float, default=0.75)
    overlay_color = Column(String(20), default="#020817")

    # Hero text (bilingual)
    church_name_sw = Column(String(500), default="Kanisa la Moravian\nJimbo la Kusini Magharibi.")
    church_name_en = Column(String(500), default="Moravian Church\nSouthern Western Province.")
    tagline_sw = Column(String(500), default="Kusini Magharibi · Mbeya Tanzania")
    tagline_en = Column(String(500), default="Southern Western · Mbeya Tanzania")
    subtitle_sw = Column(Text, default="Karibu katika Kanisa la Moravian Tanzania, Jimbo la Kusini Magharibi – makao makuu Mbeya. Imani iliyodumu tangu 1891 katika ardhi ya Nyakyusa na Safwa.")
    subtitle_en = Column(Text, default="Welcome to the Moravian Church Tanzania, Southern Western Province – headquartered in Mbeya. A faith that has endured since 1891 in the land of the Nyakyusa and Safwa.")
    btn1_label_sw = Column(String(200), default="Huduma Zetu")
    btn1_label_en = Column(String(200), default="Our Ministries")
    btn1_href = Column(String(500), default="/programu")
    btn2_label_sw = Column(String(200), default="Tazama Mahubiri")
    btn2_label_en = Column(String(200), default="Watch Sermons")
    btn2_href = Column(String(500), default="/media")

    # Verse display
    verse_auto_rotate = Column(Boolean, default=True)
    verse_manual_id = Column(Integer, nullable=True)

    # Slider config
    slider_interval = Column(Integer, default=5)            # seconds
    slider_transition = Column(String(20), default="fade") # "fade"|"slide"
