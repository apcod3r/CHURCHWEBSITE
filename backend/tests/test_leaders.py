URL = "/api/v1/leaders/"


def _leader(**over):
    body = {
        "name": "Mchungaji Juma",
        "role_sw": "Mchungaji",
        "role_en": "Pastor",
        "bio_sw": "Wasifu",
        "bio_en": "Biography",
    }
    body.update(over)
    return body


def test_public_leaders_hide_inactive(client, auth):
    h = auth("editor")
    client.post(URL, json=_leader(name="Active"), headers=h)
    client.post(URL, json=_leader(name="Hidden", is_active=False), headers=h)

    assert [x["name"] for x in client.get(URL).json()] == ["Active"]
    staff = client.get(URL, params={"include_drafts": "true"}, headers=h).json()
    assert sorted(x["name"] for x in staff) == ["Active", "Hidden"]
    # the staff call must not have filled the public cache with hidden leaders
    assert [x["name"] for x in client.get(URL).json()] == ["Active"]


def test_public_leaders_ignore_include_drafts_without_token(client, auth):
    client.post(URL, json=_leader(name="Hidden", is_active=False), headers=auth("editor"))
    assert client.get(URL, params={"include_drafts": "true"}).json() == []


def test_leaders_ordered_by_sort_order(client, auth):
    h = auth("editor")
    client.post(URL, json=_leader(name="Second", sort_order=2), headers=h)
    client.post(URL, json=_leader(name="First", sort_order=1), headers=h)
    assert [x["name"] for x in client.get(URL).json()] == ["First", "Second"]


def test_leader_is_former_roundtrip(client, auth):
    h = auth("editor")
    plain = client.post(URL, json=_leader(), headers=h).json()
    former = client.post(URL, json=_leader(is_former=True), headers=h).json()
    assert plain["is_former"] is False
    assert former["is_former"] is True
    r = client.patch(f"{URL}{plain['id']}", json={"is_former": True}, headers=h)
    assert r.json()["is_former"] is True
