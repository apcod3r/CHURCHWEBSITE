URL = "/api/v1/history/"


def _milestone(**over):
    body = {
        "year": 1900,
        "title_sw": "Kichwa",
        "title_en": "Title",
        "description_sw": "Maelezo",
        "description_en": "Description",
        "kind": "growth",
        "published": True,
    }
    body.update(over)
    return body


def _create(client, headers, **over):
    r = client.post(URL, json=_milestone(**over), headers=headers)
    assert r.status_code == 200, r.text
    return r.json()


def test_public_history_in_order(client, auth):
    h = auth("editor")
    for year in (1960, 1891, 2000):
        _create(client, h, year=year)
    r = client.get(URL)
    assert r.status_code == 200
    assert [m["year"] for m in r.json()] == [1891, 1960, 2000]


def test_history_sort_order_wins_over_year(client, auth):
    h = auth("editor")
    _create(client, h, year=1891, sort_order=2)
    _create(client, h, year=2000, sort_order=1)
    assert [m["year"] for m in client.get(URL).json()] == [2000, 1891]


def test_history_draft_hidden(client, auth):
    draft = _create(client, auth("editor"), published=False)
    assert client.get(URL).json() == []
    assert client.get(f"{URL}{draft['id']}").status_code == 404


def test_include_drafts_needs_staff(client, auth):
    h = auth("editor")
    _create(client, h, published=False)
    r = client.get(URL, params={"include_drafts": "true"}, headers=h)
    assert len(r.json()) == 1


def test_include_drafts_ignored_without_staff_token(client, auth):
    _create(client, auth("editor"), published=False)
    r = client.get(URL, params={"include_drafts": "true"})
    assert r.status_code == 200
    assert r.json() == []


def test_include_drafts_ignored_for_viewer(client, auth):
    h = auth("editor")
    _create(client, h, published=False)
    r = client.get(URL, params={"include_drafts": "true"}, headers=auth("viewer"))
    assert r.json() == []


def test_public_list_after_staff_list_has_no_drafts(client, auth):
    h = auth("editor")
    _create(client, h, published=False)
    client.get(URL, params={"include_drafts": "true"}, headers=h)
    assert client.get(URL).json() == []


def test_public_list_refreshes_after_write(client, auth):
    h = auth("editor")
    assert client.get(URL).json() == []
    _create(client, h)
    assert len(client.get(URL).json()) == 1


def test_history_write_needs_login(client):
    assert client.post(URL, json=_milestone()).status_code in (401, 403)


def test_history_kind_rejected_when_unknown(client, auth):
    r = client.post(URL, json=_milestone(kind="other"), headers=auth("editor"))
    assert r.status_code == 422


def test_history_update_and_delete(client, auth):
    h = auth("editor")
    m = _create(client, h)
    r = client.patch(f"{URL}{m['id']}", json={"title_sw": "Mpya", "kind": "founding"}, headers=h)
    assert r.status_code == 200
    assert r.json()["title_sw"] == "Mpya"
    assert r.json()["kind"] == "founding"
    assert client.delete(f"{URL}{m['id']}", headers=h).status_code == 200
    assert client.get(URL).json() == []
