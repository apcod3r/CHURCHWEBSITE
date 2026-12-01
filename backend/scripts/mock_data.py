"""Temporary sample content: 2 items in every section, to see how the site looks when full.

From backend/:
    venv_linux/bin/python -m scripts.mock_data seed   # add the samples
    venv_linux/bin/python -m scripts.mock_data wipe   # remove exactly what seed added

seed writes every row id and picture it creates to scripts/mock_manifest.json; wipe
deletes only those, so real content added before or after is never touched.
Restart the server afterwards (it caches public lists for up to 5 minutes).
"""
import io
import json
import secrets
import sys
import urllib.request
from datetime import date
from pathlib import Path

from PIL import Image, ImageDraw

from app.config import settings
from app.core.security import hash_password
from app.database import SessionLocal
from app.models.branch import Branch
from app.models.contact import ContactMessage, PrayerRequest
from app.models.daily_verse import DailyVerse
from app.models.department import Department, DepartmentActivity
from app.models.document import Document
from app.models.event import Event
from app.models.gallery import GalleryAlbum, GalleryPhoto
from app.models.history import HistoryMilestone
from app.models.leader import Leader
from app.models.news import News
from app.models.program import Program
from app.models.sermon import Sermon
from app.models.user import User

MANIFEST = Path(__file__).with_name("mock_manifest.json")
MEDIA = Path(settings.MEDIA_DIR).resolve()

# Wipe order: children before parents.
MODELS = {
    "gallery_photos": GalleryPhoto, "gallery_albums": GalleryAlbum,
    "department_activities": DepartmentActivity, "departments": Department,
    "news": News, "events": Event, "sermons": Sermon, "programs": Program,
    "leaders": Leader, "branches": Branch, "documents": Document,
    "history_milestones": HistoryMilestone, "daily_verses": DailyVerse,
    "contact_messages": ContactMessage, "prayer_requests": PrayerRequest, "users": User,
}


def picture(files: list, name: str, w: int = 1200, h: int = 800) -> str:
    """Save a sample photo into the media folder and return its site URL."""
    path = MEDIA / f"mock_{name}.jpg"
    try:
        with urllib.request.urlopen(f"https://picsum.photos/seed/kanisa-{name}/{w}/{h}", timeout=20) as r:
            Image.open(io.BytesIO(r.read())).convert("RGB").save(path, "JPEG", quality=82)
    except Exception:  # offline: draw a plain coloured picture instead
        img = Image.new("RGB", (w, h), (40, 60, 110))
        ImageDraw.Draw(img).text((40, 40), name, fill=(255, 255, 255))
        img.save(path, "JPEG", quality=82)
    files.append(path.name)
    return f"/media/files/{path.name}"


def pdf(files: list, name: str, title: str) -> tuple[str, int]:
    path = MEDIA / f"mock_{name}.pdf"
    img = Image.new("RGB", (1240, 1754), "white")
    d = ImageDraw.Draw(img)
    d.text((100, 100), title, fill="black")
    d.text((100, 160), "Sample document - Hati ya mfano", fill="gray")
    img.save(path, "PDF")
    files.append(path.name)
    return f"/media/files/{path.name}", path.stat().st_size


def html(*paras: str) -> str:
    return "".join(f"<p>{p}</p>" for p in paras)


def rows(files: list) -> list:
    p = lambda n, w=1200, h=800: picture(files, n, w, h)  # noqa: E731
    out = []

    out += [
        News(title_sw="Kongamano la Vijana Jimboni Lafana Mbeya", title_en="Province Youth Conference a Success in Mbeya",
             excerpt_sw="Zaidi ya vijana 600 kutoka sharika zote walikusanyika kwa siku tatu za ibada, mafundisho na michezo.",
             excerpt_en="More than 600 young people from every parish gathered for three days of worship, teaching and sport.",
             content_sw=html("Kongamano la vijana la mwaka huu lilifanyika katika Usharika wa Mbeya Mjini kuanzia Ijumaa hadi Jumapili. Vijana walipata mafundisho kuhusu imani, kazi na familia.",
                             "Askofu aliwahimiza vijana kuwa mfano mwema katika jamii zao na kutumia vipaji vyao kumtumikia Mungu."),
             content_en=html("This year's youth conference took place at Mbeya Town Parish from Friday to Sunday. Young people received teaching on faith, work and family.",
                             "The Bishop encouraged the youth to be good examples in their communities and to use their gifts to serve God."),
             image=p("news1"), category="vijana", published_at=date(2026, 11, 28), author="Idara ya Habari", featured=True, published=True),
        News(title_sw="Ujenzi wa Kanisa Jipya Usharika wa Itete Waanza", title_en="Construction of New Church at Itete Parish Begins",
             excerpt_sw="Waumini wa Itete wameanza ujenzi wa jengo jipya la ibada litakalochukua watu 800.",
             excerpt_en="The Itete congregation has begun building a new worship hall that will seat 800 people.",
             content_sw=html("Jiwe la msingi liliwekwa na Mwenyekiti wa Jimbo mbele ya waumini zaidi ya elfu moja.",
                             "Ujenzi unatarajiwa kukamilika ndani ya miezi kumi na nane. Michango inapokelewa kupitia ofisi ya usharika."),
             content_en=html("The foundation stone was laid by the Province Chairman before more than a thousand believers.",
                             "Construction is expected to finish within eighteen months. Contributions are received through the parish office."),
             image=p("news2"), category="miradi", published_at=date(2026, 11, 20), author="Mch. Daudi Mwakalinga", featured=False, published=True),
    ]
    out += [
        Event(title_sw="Ibada ya Krismasi ya Pamoja", title_en="Joint Christmas Service",
              description_sw="Sharika zote za Mbeya Mjini zitaungana kwa ibada ya Krismasi, kwaya na ushirika.",
              description_en="All Mbeya Town parishes will come together for a Christmas service, choirs and fellowship.",
              date=date(2026, 12, 24), time="18:00", location_sw="Kanisa Kuu, Mbeya Mjini", location_en="Cathedral, Mbeya Town",
              image=p("event1"), category="ibada", featured=True, published=True),
        Event(title_sw="Mkutano Mkuu wa Sinodi 2027", title_en="Synod General Meeting 2027",
              description_sw="Wajumbe kutoka sharika zote watakutana kupitia taarifa ya mwaka na kupanga mwaka mpya.",
              description_en="Delegates from every parish will meet to review the annual report and plan the new year.",
              date=date(2027, 1, 15), time="09:00", location_sw="Ukumbi wa Jimbo, Mbeya", location_en="Province Hall, Mbeya",
              image=p("event2"), category="mkutano", featured=False, published=True),
    ]
    out += [
        Sermon(title_sw="Huruma Kuliko Sadaka", title_en="Mercy Rather Than Sacrifice", preacher="Askofu Mkuu",
               date=date(2026, 11, 29), duration="42:10", thumbnail=p("sermon1", 1280, 720),
               series_sw="Injili ya Mathayo", series_en="Gospel of Matthew", scripture="Mathayo 12:1-8", featured=True, published=True),
        Sermon(title_sw="Nuru Imekuja Ulimwenguni", title_en="The Light Has Come Into the World", preacher="Mch. Anna Mwansasu",
               date=date(2026, 11, 22), duration="35:45", thumbnail=p("sermon2", 1280, 720),
               series_sw="Majilio", series_en="Advent", scripture="Yohana 1:1-14", featured=False, published=True),
    ]
    out += [
        Program(title_sw="Shule ya Jumapili", title_en="Sunday School",
                description_sw="Mafundisho ya Biblia kwa watoto wa miaka 4 hadi 13 kwa nyimbo, hadithi na michezo.",
                description_en="Bible teaching for children aged 4 to 13 with songs, stories and games.",
                image=p("program1"), schedule_sw="Kila Jumapili, saa 2:00 asubuhi", schedule_en="Every Sunday, 8:00 am",
                leader="Mwl. Neema Kibona", category="watoto", featured=True, published=True),
        Program(title_sw="Ushirika wa Wanawake", title_en="Women's Fellowship",
                description_sw="Maombi, kujifunza Neno na miradi ya kujikimu kwa wanawake wa sharika zote.",
                description_en="Prayer, Bible study and income projects for women from every parish.",
                image=p("program2"), schedule_sw="Kila Jumatano, saa 10:00 jioni", schedule_en="Every Wednesday, 4:00 pm",
                leader="Bi. Rehema Mwakyusa", category="wanawake", featured=False, published=True),
    ]
    out += [
        Leader(name="Askofu Dkt. Emmanuel Mwakisole", role_sw="Askofu wa Jimbo", role_en="Provincial Bishop",
               bio_sw="Amehudumu katika kanisa kwa zaidi ya miaka 25, akiwa mchungaji na mwalimu wa theolojia.",
               bio_en="He has served the church for more than 25 years as a pastor and theology teacher.",
               image=p("leader1", 800, 1000), email="askofu@example.org", phone="+255 700 000 001", sort_order=1, is_active=True),
        Leader(name="Mch. Grace Mwambene", role_sw="Katibu Mkuu", role_en="General Secretary",
               bio_sw="Anaratibu kazi za ofisi ya Jimbo na mawasiliano na sharika zote.",
               bio_en="She coordinates the Province office and communication with every parish.",
               image=p("leader2", 800, 1000), email="katibu@example.org", phone="+255 700 000 002", sort_order=2, is_active=True),
    ]
    out += [
        Branch(name="Usharika wa Mbeya Mjini", location_sw="Mbeya Mjini", location_en="Mbeya Town", address="Barabara ya Lupa, Mbeya",
               leader="Mch. Daudi Mwakalinga", phone="+255 700 000 010", email="mbeyamjini@example.org",
               service_time_sw="Jumapili saa 2:00 na saa 4:00 asubuhi", service_time_en="Sunday 8:00 am and 10:00 am",
               image=p("branch1"), lat=-8.9094, lng=33.4608, is_active=True),
        Branch(name="Usharika wa Tukuyu", location_sw="Tukuyu, Rungwe", location_en="Tukuyu, Rungwe", address="Tukuyu Mjini",
               leader="Mch. Yohana Mwaisemba", phone="+255 700 000 011", email="tukuyu@example.org",
               service_time_sw="Jumapili saa 3:00 asubuhi", service_time_en="Sunday 9:00 am",
               image=p("branch2"), lat=-9.2560, lng=33.6413, is_active=True),
    ]
    for i, (sw, en, icon, color, acts) in enumerate([
        ("Idara ya Vijana", "Youth Department", "Star", "#4d6840",
         [("Makongamano ya vijana", "Youth conferences"), ("Michezo na sanaa", "Sport and arts")]),
        ("Idara ya Muziki", "Music Department", "Music", "#0f766e",
         [("Mafunzo ya kwaya", "Choir training"), ("Tamasha la nyimbo", "Song festival")]),
    ], start=1):
        out.append(Department(name_sw=sw, name_en=en,
                              description_sw=f"{sw} inaratibu shughuli za huduma hii katika sharika zote za Jimbo.",
                              description_en=f"The {en} coordinates this ministry in every parish of the Province.",
                              leader=["Mch. Petro Mwakasege", "Mwl. Esther Kayuni"][i - 1],
                              leader_image=p(f"dept{i}_leader", 600, 600), image=p(f"dept{i}"), icon=icon, color=color,
                              contact_email=f"idara{i}@example.org", is_active=True,
                              activities=[DepartmentActivity(activity_sw=a, activity_en=b) for a, b in acts]))
    for i, (sw, en, cat) in enumerate([("Ibada ya Pasaka 2026", "Easter Service 2026", "ibada"),
                                       ("Siku ya Vijana", "Youth Day", "vijana")], start=1):
        photos = [GalleryPhoto(url=p(f"album{i}_{k}"), sort_order=k) for k in range(1, 5)]
        out.append(GalleryAlbum(title_sw=sw, title_en=en, description_sw=f"Picha za {sw}.", description_en=f"Photos from {en}.",
                                cover_image=photos[0].url, date=date(2026, 4 * i, 5), category=cat, published=True, photos=photos))
    for i, (sw, en) in enumerate([("Katiba ya Jimbo", "Province Constitution"), ("Sera ya Fedha", "Finance Policy")], start=1):
        url, size = pdf(files, f"doc{i}", en)
        out.append(Document(title_sw=sw, title_en=en, description_sw=f"{sw} (toleo la 2026).", description_en=f"{en} (2026 edition).",
                            file_url=url, file_size=size, sort_order=i, published=True))
    out += [
        HistoryMilestone(year=2005, kind="growth", title_sw="Sharika Kufikia Mia Moja", title_en="Parishes Reach One Hundred",
                         description_sw=html("Jimbo lilifikisha sharika mia moja katika mikoa ya Mbeya na Songwe."),
                         description_en=html("The Province reached one hundred parishes across Mbeya and Songwe regions."),
                         image=p("history1"), sort_order=10, published=True),
        HistoryMilestone(year=2015, kind="achievement", title_sw="Chuo cha Theolojia Chafunguliwa", title_en="Theological College Opens",
                         description_sw=html("Chuo cha mafunzo ya wachungaji kilifunguliwa rasmi."),
                         description_en=html("The college for training pastors officially opened."),
                         image=p("history2"), sort_order=11, published=True),
    ]
    out += [
        DailyVerse(verse_sw="Bwana ndiye mchungaji wangu, sitapungukiwa na kitu.", verse_en="The Lord is my shepherd; I shall not want.",
                   reference_sw="Zaburi 23:1", reference_en="Psalm 23:1",
                   reflection_sw="Mungu anajua mahitaji yetu yote.", reflection_en="God knows all our needs.", sort_order=10),
        DailyVerse(verse_sw="Nayaweza mambo yote katika yeye anitiaye nguvu.", verse_en="I can do all things through him who strengthens me.",
                   reference_sw="Wafilipi 4:13", reference_en="Philippians 4:13",
                   reflection_sw="Nguvu zetu zinatoka kwa Kristo.", reflection_en="Our strength comes from Christ.", sort_order=11),
    ]
    out += [
        ContactMessage(name="Joseph Mwakyembe", email="joseph@example.com", phone="+255 711 000 001",
                       subject="Ratiba ya ubatizo", message="Habari, naomba kujua ratiba ya ubatizo wa watoto mwezi Desemba."),
        ContactMessage(name="Mary Johnson", email="mary@example.com", subject="Visiting in January",
                       message="Hello, our group from Dar es Salaam would like to visit the Cathedral in January. Who should we contact?"),
        PrayerRequest(name="Anna", request="Naomba maombi kwa ajili ya afya ya mama yangu aliyelazwa hospitalini.", is_private=True),
        PrayerRequest(name="Peter", request="Please pray for my exams next week.", is_private=False, status="prayed"),
        User(email="mhariri.mfano@example.org", name="Mhariri wa Mfano", role="editor",
             hashed_password=hash_password(secrets.token_urlsafe(16)), is_active=True),
        User(email="mtazamaji.mfano@example.org", name="Mtazamaji wa Mfano", role="viewer",
             hashed_password=hash_password(secrets.token_urlsafe(16)), is_active=True),
    ]
    return out


def seed() -> None:
    if MANIFEST.exists():
        sys.exit(f"Samples are already in: {MANIFEST} exists. Run wipe first.")
    files: list = []
    db = SessionLocal()
    try:
        objs = rows(files)
        db.add_all(objs)
        db.flush()
        ids: dict = {}
        for o in objs:
            ids.setdefault(o.__tablename__, []).append(o.id)
            for child in getattr(o, "photos", None) or getattr(o, "activities", None) or []:
                ids.setdefault(child.__tablename__, []).append(child.id)
        db.commit()
    except Exception:
        db.rollback()
        for f in files:
            (MEDIA / f).unlink(missing_ok=True)
        raise
    finally:
        db.close()
    MANIFEST.write_text(json.dumps({"rows": ids, "files": files}, indent=1))
    print("Added:", {k: len(v) for k, v in ids.items()}, f"+ {len(files)} files")


def wipe() -> None:
    if not MANIFEST.exists():
        sys.exit("Nothing to wipe: no manifest.")
    data = json.loads(MANIFEST.read_text())
    db = SessionLocal()
    try:
        for table, model in MODELS.items():
            ids = data["rows"].get(table, [])
            if ids:
                n = db.query(model).filter(model.id.in_(ids)).delete(synchronize_session=False)
                print(f"{table}: removed {n}")
        db.commit()
    finally:
        db.close()
    for f in data["files"]:
        (MEDIA / f).unlink(missing_ok=True)
    MANIFEST.unlink()
    print(f"Removed {len(data['files'])} files. Samples gone.")


if __name__ == "__main__":
    {"seed": seed, "wipe": wipe}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit(__doc__))()
