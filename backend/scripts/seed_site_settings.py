"""One-off: copy the contact details that used to be hardcoded in the footer and the
contact page (frontend Footer.tsx, Mawasiliano.tsx) and the members figure on the home
page into site settings, so the site looks the same once it reads from settings.
Staff correct them in the admin (Mipangilio).

Run from backend/:  venv_linux/bin/python -m scripts.seed_site_settings
Only empty fields are filled, so it never overwrites what staff typed and is safe to
run again. Restart the server afterwards (its cache holds settings for 5 minutes).
"""
from sqlalchemy.orm import Session

from app.crud.site_settings import get_site_settings

VALUES = {
    "address_sw": "S.L.P 16, Mbeya, Tanzania\nJimbo la Kusini Magharibi",
    "address_en": "P.O. Box 16, Mbeya, Tanzania\nSouthern Western Province",
    "phone_primary": "+255 25 250 0001",
    "phone_secondary": "+255 754 000 001",
    "email_primary": "info@moravian-tz.or.tz",
    "email_secondary": "askofu@moravian-tz.or.tz",
    "whatsapp_number": "255754000001",
    "office_hours_sw": "Jumatatu – Ijumaa: 8:00 AM – 5:00 PM\nJumapili: 7:00 AM – 2:00 PM",
    "office_hours_en": "Monday – Friday: 8:00 AM – 5:00 PM\nSunday: 7:00 AM – 2:00 PM",
    "members_count": "12,500+",
}


def seed_site_settings(db: Session) -> int:
    """Fill the empty fields; return how many were filled."""
    row = get_site_settings(db)
    filled = 0
    for field, value in VALUES.items():
        if not getattr(row, field):
            setattr(row, field, value)
            filled += 1
    db.commit()
    return filled


if __name__ == "__main__":
    from app.database import SessionLocal

    session = SessionLocal()
    try:
        print(f"filled {seed_site_settings(session)} fields")
    finally:
        session.close()
