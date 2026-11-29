"""One-off: copy the History timeline that used to be hardcoded in
frontend/src/data/mockData.ts (mockHistory) into the history_milestones table.

Run once from backend/:  venv_linux/bin/python -m scripts.seed_history
Safe to run again only until staff edit the entries: an entry with the same year and
Swahili title is skipped, so after a title is corrected a re-run would add the old one back.
The running server caches the public list for up to 5 minutes; restart it
(.claude/skills/run-churchwebsite/up.sh stop && up.sh) to see the entries at once.
Entries are published so the History page looks the same as before; staff
correct them in the admin (Historia).
"""
from sqlalchemy.orm import Session

from app.models.history import HistoryMilestone

ENTRIES = [
    {"year": 1891, "kind": "founding", "title_sw": "Wamishonari wa Kwanza Wafika Rungwe", "title_en": "First Missionaries Arrive in Rungwe", "description_sw": "Wamishonari wa kwanza wa Kanisa la Moravian walifika katika Wilaya ya Rungwe, karibu na Tukuyu, na kuanza kuhubiri Injili miongoni mwa watu wa Safwa na Nyakyusa.", "description_en": "The first missionaries of the Moravian Church arrived in Rungwe District, near Tukuyu, and began preaching the Gospel among the Safwa and Nyakyusa peoples."},
    {"year": 1897, "kind": "growth", "title_sw": "Kanisa la Kwanza Kujengwa Tukuyu", "title_en": "First Church Built in Tukuyu", "description_sw": "Kanisa la kwanza la Moravian katika Tanzania Kusini Magharibi lilijengwa Tukuyu, ikiwa ni ishara ya kudumu ya kazi ya injili katika eneo hili la milima ya Rungwe.", "description_en": "The first Moravian church in South-Western Tanzania was built in Tukuyu, a lasting symbol of gospel work in the Rungwe highland area."},
    {"year": 1926, "kind": "achievement", "title_sw": "Hospitali ya Moravian Inaanzishwa", "title_en": "Moravian Hospital Established", "description_sw": "Hospitali ya Moravian ilianzishwa katika eneo la Jimbo ili kutoa huduma za afya kwa watu wa mkoa wa Mbeya na jirani. Hospitali hii bado inahudumu hadi leo.", "description_en": "Moravian Hospital was established in the Province area to provide health services to the people of the Mbeya region and surroundings. This hospital still serves to this day."},
    {"year": 1964, "kind": "leadership", "title_sw": "Uongozi wa Kitanzania Unachukua Mamlaka", "title_en": "Tanzanian Leadership Takes Over", "description_sw": "Baada ya Uhuru wa Tanzania, uongozi wa kanisa ulipita mikononi mwa Watanzania. Hii ilikuwa hatua kubwa ya kihistoria katika safari ya kanisa la Moravian Tanzania.", "description_en": "After Tanzania's Independence, church leadership passed into Tanzanian hands. This was a major historical step in the journey of the Moravian Church Tanzania."},
    {"year": 1988, "kind": "founding", "title_sw": "Jimbo la Kusini Magharibi Linaanzishwa", "title_en": "Southern Western Province Established", "description_sw": "Jimbo la Kusini Magharibi lilianzishwa rasmi kama jimbo huru ndani ya Kanisa la Moravian Tanzania, na makao makuu yake yakiwa Mbeya.", "description_en": "The Southern Western Province was formally established as an independent province within the Moravian Church Tanzania, with its headquarters in Mbeya."},
    {"year": 2024, "kind": "achievement", "title_sw": "Mfumo wa Kidijitali wa Jimbo", "title_en": "Province Digital Platform", "description_sw": "Uzinduzi wa mfumo mpya wa kidijitali wa Jimbo la Kusini Magharibi ili kuwafikia waumini wote kwa habari, ibada na mawasiliano ya kisasa ya Kikristo.", "description_en": "Launch of the new digital platform of the Southern Western Province to reach all believers with news, worship and modern Christian communications."},
]


def seed_history(db: Session) -> int:
    """Insert the missing entries; return how many were inserted."""
    inserted = 0
    for entry in ENTRIES:
        exists = (
            db.query(HistoryMilestone.id)
            .filter(HistoryMilestone.year == entry["year"], HistoryMilestone.title_sw == entry["title_sw"])
            .first()
        )
        if exists:
            continue
        db.add(HistoryMilestone(**entry, published=True, sort_order=0, image=None))
        inserted += 1
    db.commit()
    return inserted


if __name__ == "__main__":
    from app.database import SessionLocal

    session = SessionLocal()
    try:
        print(f"inserted {seed_history(session)}")
    finally:
        session.close()
