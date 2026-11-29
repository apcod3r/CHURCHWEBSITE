URL = "/api/v1/documents/"
PDF = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"


def _doc(**over):
    body = {
        "title_sw": "Katiba ya Kanisa", "title_en": "Church Constitution",
        "description_sw": "Hati ya msingi ya kanisa", "description_en": "The church's founding document",
        "file_url": "/media/files/katiba.pdf", "file_size": 2_400_000, "published": True,
    }
    body.update(over)
    return body


def test_editor_uploads_a_pdf(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))  # never write into the real uploads
    r = client.post("/api/v1/media/upload", headers=auth("editor"),
                    files={"file": ("katiba.pdf", PDF, "application/pdf")})
    assert r.status_code == 200, r.text
    assert r.json()["url"].endswith(".pdf")
    assert (tmp_path / r.json()["filename"]).read_bytes() == PDF


def test_a_fake_pdf_is_refused(client, auth, monkeypatch, tmp_path):
    from app.config import settings
    monkeypatch.setattr(settings, "MEDIA_DIR", str(tmp_path))
    r = client.post("/api/v1/media/upload", headers=auth("editor"),
                    files={"file": ("katiba.pdf", b"<html>not a pdf</html>", "application/pdf")})
    assert r.status_code == 400


def test_public_sees_published_documents_in_order(client, auth):
    h = auth("editor")
    client.post(URL, json=_doc(title_sw="Sera", sort_order=2), headers=h)
    client.post(URL, json=_doc(title_sw="Katiba", sort_order=1), headers=h)
    client.post(URL, json=_doc(title_sw="Rasimu", published=False), headers=h)
    assert [d["title_sw"] for d in client.get(URL).json()] == ["Katiba", "Sera"]
    staff = client.get(URL, params={"include_drafts": "true"}, headers=h).json()
    assert len(staff) == 3


def test_document_file_must_be_an_uploaded_file(client, auth):
    r = client.post(URL, json=_doc(file_url="https://evil.example/x.pdf"), headers=auth("editor"))
    assert r.status_code == 422


def test_documents_write_needs_staff(client, auth):
    assert client.post(URL, json=_doc()).status_code in (401, 403)
    assert client.post(URL, json=_doc(), headers=auth("viewer")).status_code == 403


def test_update_and_delete_document(client, auth):
    h = auth("editor")
    d = client.post(URL, json=_doc(), headers=h).json()
    r = client.patch(f"{URL}{d['id']}", json={"published": False}, headers=h)
    assert r.json()["published"] is False
    assert client.get(URL).json() == []
    assert client.delete(f"{URL}{d['id']}", headers=h).status_code == 200
    assert client.delete(f"{URL}{d['id']}", headers=h).status_code == 404
