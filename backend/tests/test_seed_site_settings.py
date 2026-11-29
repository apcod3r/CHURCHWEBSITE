from app.crud.site_settings import get_site_settings
from scripts.seed_site_settings import seed_site_settings


def test_seed_fills_contacts_shown_today(db):
    assert seed_site_settings(db) > 0
    row = get_site_settings(db)
    assert row.phone_primary == "+255 25 250 0001"
    assert row.whatsapp_number == "255754000001"
    assert row.address_sw.startswith("S.L.P 16, Mbeya")
    assert row.office_hours_en.startswith("Monday")
    assert row.members_count == "12,500+"
    # the old links went to the bare facebook.com etc. — leave them empty
    assert row.facebook_url is None


def test_seed_never_overwrites_staff_edits(db):
    row = get_site_settings(db)
    row.phone_primary = "+255 700 111 222"
    db.commit()
    seed_site_settings(db)
    assert get_site_settings(db).phone_primary == "+255 700 111 222"


def test_seed_twice_changes_nothing(db):
    seed_site_settings(db)
    assert seed_site_settings(db) == 0
