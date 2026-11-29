URL = "/api/v1/site-settings"


def test_defaults_on_first_read(client):
    r = client.get(URL)
    assert r.status_code == 200
    body = r.json()
    assert body["is_live"] is False
    assert body["phone_primary"] is None
    assert body["facebook_url"] is None


def test_editor_updates_live_switch(client, auth):
    r = client.put(URL, json={"is_live": True, "live_tv_url": "https://youtube.com/live/abc"},
                   headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert client.get(URL).json()["is_live"] is True  # public cache cleared


def test_viewer_cannot_update(client, auth):
    assert client.put(URL, json={"is_live": True}, headers=auth("viewer")).status_code == 403


def test_logged_out_cannot_update(client):
    assert client.put(URL, json={"is_live": True}).status_code in (401, 403)


def test_bad_link_rejected(client, auth):
    r = client.put(URL, json={"facebook_url": "facebook"}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"] == {"code": "invalid_field", "field": "facebook_url"}


def test_map_must_be_google_maps(client, auth):
    r = client.put(URL, json={"map_embed_url": "https://example.com/map"}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["field"] == "map_embed_url"


def test_whatsapp_normalised(client, auth):
    r = client.put(URL, json={"whatsapp_number": "+255 754 000 001"}, headers=auth("editor"))
    assert r.json()["whatsapp_number"] == "255754000001"


def test_whatsapp_rejects_letters(client, auth):
    r = client.put(URL, json={"whatsapp_number": "call me"}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["field"] == "whatsapp_number"


def test_office_hours_needs_both_languages(client, auth):
    r = client.put(URL, json={"office_hours_sw": "Jumatatu–Ijumaa 2:00–11:00"}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["field"] == "office_hours_en"


def test_pair_can_be_cleared_together(client, auth):
    h = auth("editor")
    client.put(URL, json={"address_sw": "S.L.P 16, Mbeya", "address_en": "P.O. Box 16, Mbeya"}, headers=h)
    r = client.put(URL, json={"address_sw": "", "address_en": ""}, headers=h)
    assert r.status_code == 200, r.text
    assert r.json()["address_sw"] is None


def test_empty_strings_stored_as_null(client, auth):
    h = auth("editor")
    client.put(URL, json={"phone_primary": "+255 25 250 0001"}, headers=h)
    r = client.put(URL, json={"phone_primary": "  "}, headers=h)
    assert r.json()["phone_primary"] is None


def test_partial_update_keeps_other_fields(client, auth):
    h = auth("editor")
    client.put(URL, json={"phone_primary": "+255 25 250 0001"}, headers=h)
    r = client.put(URL, json={"email_primary": "info@example.org"}, headers=h)
    assert r.json()["phone_primary"] == "+255 25 250 0001"
    assert r.json()["email_primary"] == "info@example.org"


def test_map_share_link_rejected_embed_link_accepted(client, auth):
    h = auth("editor")
    share = client.put(URL, json={"map_embed_url": "https://www.google.com/maps/place/Mbeya"}, headers=h)
    assert share.status_code == 422
    assert share.json()["detail"]["field"] == "map_embed_url"
    embed = client.put(URL, json={"map_embed_url": "https://www.google.com/maps/embed?pb=!1m18"}, headers=h)
    assert embed.status_code == 200, embed.text


def test_too_long_text_names_the_field(client, auth):
    r = client.put(URL, json={"phone_primary": "1" * 51}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"] == {"code": "invalid_field", "field": "phone_primary"}



def test_theme_defaults_to_dark_and_switches(client, auth):
    assert client.get(URL).json()["theme"] == "dark"
    h = auth("editor")
    r = client.put(URL, json={"theme": "light"}, headers=h)
    assert r.status_code == 200, r.text
    assert client.get(URL).json()["theme"] == "light"
    assert client.put(URL, json={"theme": "purple"}, headers=h).status_code == 422
