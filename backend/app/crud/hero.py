import json
from sqlalchemy.orm import Session
from app.models.hero_settings import HeroSettings
from app.models.daily_verse import DailyVerse
from app.crud.base import CRUDBase


_DEFAULT_SETTINGS = {
    "id": 1,
    "bg_type": "single",
    "bg_images": "[]",
    "bg_video_url": None,
    "overlay_opacity": 0.75,
    "overlay_color": "#020817",
    "church_name_sw": "Kanisa la Moravian\nJimbo la Kusini Magharibi.",
    "church_name_en": "Moravian Church\nSouthern Western Province.",
    "tagline_sw": "Kusini Magharibi · Mbeya Tanzania",
    "tagline_en": "Southern Western · Mbeya Tanzania",
    "subtitle_sw": "Karibu katika Kanisa la Moravian Tanzania, Jimbo la Kusini Magharibi – makao makuu Mbeya. Imani iliyodumu tangu 1891 katika ardhi ya Nyakyusa na Safwa.",
    "subtitle_en": "Welcome to the Moravian Church Tanzania, Southern Western Province – headquartered in Mbeya. A faith that has endured since 1891 in the land of the Nyakyusa and Safwa.",
    "btn1_label_sw": "Huduma Zetu",
    "btn1_label_en": "Our Ministries",
    "btn1_href": "/programu",
    "btn2_label_sw": "Tazama Mahubiri",
    "btn2_label_en": "Watch Sermons",
    "btn2_href": "/media",
    "verse_auto_rotate": True,
    "verse_manual_id": None,
    "slider_interval": 5,
    "slider_transition": "fade",
}


def get_settings(db: Session) -> HeroSettings:
    obj = db.query(HeroSettings).filter(HeroSettings.id == 1).first()
    if obj is None:
        obj = HeroSettings(**_DEFAULT_SETTINGS)
        db.add(obj)
        db.commit()
        db.refresh(obj)
    return obj


def update_settings(db: Session, data: dict) -> HeroSettings:
    obj = get_settings(db)
    for field, value in data.items():
        if hasattr(obj, field):
            setattr(obj, field, value)
    db.commit()
    db.refresh(obj)
    return obj


def get_today_verse(db: Session, settings: HeroSettings):
    from datetime import datetime
    verses = (
        db.query(DailyVerse)
        .order_by(DailyVerse.sort_order, DailyVerse.id)
        .all()
    )
    if not verses:
        return None
    if settings.verse_auto_rotate:
        day_of_year = datetime.utcnow().timetuple().tm_yday
        return verses[(day_of_year - 1) % len(verses)]
    if settings.verse_manual_id:
        manual = db.query(DailyVerse).filter(DailyVerse.id == settings.verse_manual_id).first()
        return manual or verses[0]
    return verses[0]


crud_verse = CRUDBase(DailyVerse)
