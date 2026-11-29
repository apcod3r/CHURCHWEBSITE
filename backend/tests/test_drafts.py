"""Drafts and hidden items: staff see them, the public never does."""
import pytest

API = "/api/v1"

# name -> (hidden payload, the flag that hides it)
RES = {
    "news": ({
        "title_sw": "Rasimu", "title_en": "Draft", "excerpt_sw": "m", "excerpt_en": "s",
        "content_sw": "c", "content_en": "c", "category": "matangazo", "author": "A",
        "published": False,
    }, "published"),
    "events": ({
        "title_sw": "Rasimu", "title_en": "Draft", "description_sw": "d", "description_en": "d",
        "date": "2026-12-24", "time": "10:00", "location_sw": "Mbeya", "location_en": "Mbeya",
        "category": "ibada", "published": False,
    }, "published"),
    "sermons": ({
        "title_sw": "Rasimu", "title_en": "Draft", "preacher": "P", "date": "2026-11-01",
        "published": False,
    }, "published"),
    "programs": ({
        "title_sw": "Rasimu", "title_en": "Draft", "description_sw": "d", "description_en": "d",
        "schedule_sw": "s", "schedule_en": "s", "leader": "L", "category": "vijana",
        "published": False,
    }, "published"),
    "gallery": ({
        "title_sw": "Rasimu", "title_en": "Draft", "category": "ibada", "published": False,
    }, "published"),
    "branches": ({
        "name": "Tawi Lililofichwa", "location_sw": "Mbeya", "location_en": "Mbeya", "leader": "L",
        "service_time_sw": "Jumapili", "service_time_en": "Sunday", "is_active": False,
    }, "is_active"),
}
PAGED = list(RES)

DEPARTMENT = {
    "name_sw": "Idara Iliyofichwa", "name_en": "Hidden Department", "description_sw": "d",
    "description_en": "d", "leader": "L", "is_active": False,
}


def _items(body):
    return body["items"] if isinstance(body, dict) else body


def _create(client, headers, res):
    r = client.post(f"{API}/{res}/", json=RES[res][0], headers=headers)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.mark.parametrize("res", PAGED)
def test_public_list_hides_drafts(client, auth, res):
    _create(client, auth("editor"), res)
    body = client.get(f"{API}/{res}/").json()
    assert body["total"] == 0
    assert body["items"] == []


@pytest.mark.parametrize("res", PAGED)
def test_staff_list_shows_drafts(client, auth, res):
    h = auth("editor")
    _create(client, h, res)
    body = client.get(f"{API}/{res}/", params={"include_drafts": "true"}, headers=h).json()
    assert body["total"] == 1


@pytest.mark.parametrize("res", PAGED)
def test_include_drafts_ignored_without_staff(client, auth, res):
    _create(client, auth("editor"), res)
    r = client.get(f"{API}/{res}/", params={"include_drafts": "true"})
    assert r.status_code == 200
    assert r.json()["total"] == 0


@pytest.mark.parametrize("res", PAGED)
def test_staff_draft_list_not_served_to_public(client, auth, res):
    h = auth("editor")
    _create(client, h, res)
    client.get(f"{API}/{res}/", params={"include_drafts": "true"}, headers=h)
    assert client.get(f"{API}/{res}/").json()["total"] == 0


@pytest.mark.parametrize("res", PAGED)
def test_public_detail_hides_draft(client, auth, res):
    item = _create(client, auth("editor"), res)
    assert client.get(f"{API}/{res}/{item['id']}").status_code == 404


@pytest.mark.parametrize("res", PAGED)
def test_staff_detail_shows_draft(client, auth, res):
    h = auth("editor")
    item = _create(client, h, res)
    assert client.get(f"{API}/{res}/{item['id']}", headers=h).status_code == 200


def test_news_draft_can_be_published(client, auth):
    h = auth("editor")
    item = _create(client, h, "news")
    client.patch(f"{API}/news/{item['id']}", json={"published": True}, headers=h)
    assert client.get(f"{API}/news/").json()["total"] == 1


def test_departments_hide_inactive(client, auth):
    h = auth("editor")
    r = client.post(f"{API}/departments/", json=DEPARTMENT, headers=h)
    assert r.status_code == 200, r.text
    assert client.get(f"{API}/departments/").json() == []
    staff = client.get(f"{API}/departments/", params={"include_drafts": "true"}, headers=h).json()
    assert len(staff) == 1
    assert client.get(f"{API}/departments/{r.json()['id']}").status_code == 404


def test_departments_visible_by_default(client, auth):
    body = dict(DEPARTMENT)
    body.pop("is_active")
    client.post(f"{API}/departments/", json=body, headers=auth("editor"))
    assert len(client.get(f"{API}/departments/").json()) == 1


def test_events_ordered_by_date(client, auth):
    h = auth("editor")
    for d in ("2026-12-24", "2026-12-01", "2026-12-10"):
        body = dict(RES["events"][0], date=d, published=True)
        client.post(f"{API}/events/", json=body, headers=h)
    dates = [e["date"] for e in client.get(f"{API}/events/").json()["items"]]
    assert dates == ["2026-12-01", "2026-12-10", "2026-12-24"]


def test_sermons_newest_first(client, auth):
    h = auth("editor")
    for d in ("2026-10-01", "2026-11-20", "2026-11-01"):
        body = dict(RES["sermons"][0], date=d, published=True)
        client.post(f"{API}/sermons/", json=body, headers=h)
    dates = [s["date"] for s in client.get(f"{API}/sermons/").json()["items"]]
    assert dates == ["2026-11-20", "2026-11-01", "2026-10-01"]


def test_branches_by_name(client, auth):
    h = auth("editor")
    for name in ("Tukuyu", "Chunya", "Kyela"):
        client.post(f"{API}/branches/", json=dict(RES["branches"][0], name=name, is_active=True), headers=h)
    names = [b["name"] for b in client.get(f"{API}/branches/").json()["items"]]
    assert names == ["Chunya", "Kyela", "Tukuyu"]


def test_existing_gallery_default_is_visible_flag_present(client, auth):
    body = dict(RES["gallery"][0])
    body.pop("published")
    r = client.post(f"{API}/gallery/", json=body, headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert "published" in r.json()


def test_upcoming_events_skip_past_ones(client, auth):
    from datetime import date, timedelta
    h = auth("editor")
    today = date.today()
    for d in (today - timedelta(days=30), today + timedelta(days=3), today, today + timedelta(days=10)):
        client.post(f"{API}/events/", json=dict(RES["events"][0], date=d.isoformat(), published=True), headers=h)
    dates = [e["date"] for e in client.get(f"{API}/events/", params={"upcoming": "true"}).json()["items"]]
    assert dates == [today.isoformat(), (today + timedelta(days=3)).isoformat(), (today + timedelta(days=10)).isoformat()]
    # without the flag the full list is unchanged
    assert client.get(f"{API}/events/").json()["total"] == 4
