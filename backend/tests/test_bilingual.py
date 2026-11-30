"""Publishing needs both languages; drafts may have one. Rich text is cleaned."""
API = "/api/v1"


def _news(**over):
    body = {"title_sw": "Habari", "category": "general", "author": "Media", "published": False}
    body.update(over)
    return body


def test_draft_may_have_one_language(client, auth):
    r = client.post(f"{API}/news/", json=_news(), headers=auth("editor"))
    assert r.status_code == 200, r.text


def test_publish_needs_both_languages(client, auth):
    r = client.post(f"{API}/news/", json=_news(excerpt_sw="a", content_sw="<p>b</p>", published=True),
                    headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"] == {"code": "missing_translation", "fields": ["title", "excerpt", "content"]}


def test_publish_with_both_languages_works(client, auth):
    r = client.post(f"{API}/news/", json=_news(
        title_en="News", excerpt_sw="a", excerpt_en="a", content_sw="<p>b</p>", content_en="<p>b</p>",
        published=True), headers=auth("editor"))
    assert r.status_code == 200, r.text


def test_patch_checks_merged_state(client, auth):
    h = auth("editor")
    draft = client.post(f"{API}/news/", json=_news(), headers=h).json()
    r = client.patch(f"{API}/news/{draft['id']}", json={"published": True}, headers=h)
    assert r.status_code == 422
    assert "title" in r.json()["detail"]["fields"]


def test_empty_html_counts_as_missing(client, auth):
    r = client.post(f"{API}/news/", json=_news(
        title_en="News", excerpt_sw="a", excerpt_en="a", content_sw="<p>b</p>", content_en="<p></p>",
        published=True), headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["content"]


def test_leader_show_on_website_needs_both(client, auth):
    r = client.post(f"{API}/leaders/", json={
        "name": "N", "role_sw": "Mchungaji", "role_en": "Pastor", "bio_sw": "Wasifu", "bio_en": "",
        "is_active": True}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["bio"]


def test_hidden_leader_may_have_one_language(client, auth):
    r = client.post(f"{API}/leaders/", json={
        "name": "N", "role_sw": "Mchungaji", "bio_sw": "Wasifu", "is_active": False}, headers=auth("editor"))
    assert r.status_code == 200, r.text


def test_history_publish_needs_both(client, auth):
    r = client.post(f"{API}/history/", json={
        "year": 1900, "title_sw": "Tukio", "description_sw": "Maelezo", "published": True},
        headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["title", "description"]


def test_event_publish_needs_location_in_both(client, auth):
    r = client.post(f"{API}/events/", json={
        "title_sw": "Ibada", "title_en": "Service", "description_sw": "d", "description_en": "d",
        "location_sw": "Mbeya", "date": "2026-12-24", "time": "10:00", "category": "ibada", "published": True},
        headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["location"]


def test_optional_pair_must_be_complete(client, auth):
    r = client.post(f"{API}/sermons/", json={
        "title_sw": "Neno", "title_en": "Word", "preacher": "P", "date": "2026-11-01",
        "series_sw": "Mfululizo", "published": False}, headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"]["fields"] == ["series"]


def test_script_tags_removed(client, auth):
    r = client.post(f"{API}/news/", json=_news(content_sw="<p>Hi</p><script>alert(1)</script>"),
                    headers=auth("editor"))
    assert r.status_code == 200, r.text
    assert "<script" not in r.json()["content_sw"]
    assert "<p>Hi</p>" in r.json()["content_sw"]


def test_link_kept(client, auth):
    html = '<p><a href="https://x.org">x</a></p>'
    r = client.post(f"{API}/news/", json=_news(content_sw=html), headers=auth("editor"))
    assert r.json()["content_sw"] == html


def test_uploaded_image_kept(client, auth):
    html = '<p><img src="/media/files/a.jpg" alt="Picha"></p>'
    r = client.post(f"{API}/news/", json=_news(content_sw=html), headers=auth("editor"))
    assert 'src="/media/files/a.jpg"' in r.json()["content_sw"]


def test_plain_text_line_breaks_survive(client, auth):
    text = "Aya ya kwanza.\n\nAya ya pili."
    r = client.post(f"{API}/news/", json=_news(content_sw=text), headers=auth("editor"))
    assert r.json()["content_sw"] == text
