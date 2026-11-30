URL = "/api/v1/gallery/"


def _album(**over):
    body = {"title_sw": "Ibada ya Pasaka", "title_en": "Easter Service", "category": "ibada", "published": True,
            "photos": [{"url": "/media/files/a.jpg", "sort_order": 0}]}
    body.update(over)
    return body


def test_patch_replaces_photos(client, auth):
    h = auth("editor")
    album = client.post(URL, json=_album(), headers=h).json()
    r = client.patch(f"{URL}{album['id']}", headers=h, json={"photos": [
        {"url": "/media/files/c.jpg", "sort_order": 1},
        {"url": "/media/files/b.jpg", "sort_order": 0, "caption_sw": "Kwaya", "caption_en": "Choir"},
    ]})
    assert r.status_code == 200, r.text
    photos = r.json()["photos"]
    assert [p["url"] for p in photos] == ["/media/files/b.jpg", "/media/files/c.jpg"]
    assert photos[0]["caption_en"] == "Choir"


def test_patch_without_photos_keeps_them(client, auth):
    h = auth("editor")
    album = client.post(URL, json=_album(), headers=h).json()
    r = client.patch(f"{URL}{album['id']}", json={"title_sw": "Mpya"}, headers=h)
    assert r.json()["title_sw"] == "Mpya"
    assert len(r.json()["photos"]) == 1


def test_patch_can_remove_all_photos(client, auth):
    h = auth("editor")
    album = client.post(URL, json=_album(), headers=h).json()
    r = client.patch(f"{URL}{album['id']}", json={"photos": []}, headers=h)
    assert r.json()["photos"] == []


def test_public_album_shows_new_photos(client, auth):
    h = auth("editor")
    album = client.post(URL, json=_album(), headers=h).json()
    client.get(f"{URL}{album['id']}")  # fill any cache
    client.patch(f"{URL}{album['id']}", json={"photos": [{"url": "/media/files/z.jpg"}]}, headers=h)
    assert [p["url"] for p in client.get(f"{URL}{album['id']}").json()["photos"]] == ["/media/files/z.jpg"]
