from app.core.security import create_access_token

U = "/api/v1/users/"


def _new_user(role="editor", email="new.user@example.org"):
    return {"email": email, "name": "New", "password": "a-strong-pass-123", "role": role}


def _headers_for(user):
    return {"Authorization": f"Bearer {create_access_token(user_id=user.id, role=user.role)}"}


# ── Roles ────────────────────────────────────────────────────────────────────

def test_unknown_role_rejected(client, auth):
    r = client.post(U, json=_new_user(role="boss"), headers=auth("super_admin"))
    assert r.status_code == 422


def test_admin_cannot_create_super_admin(client, auth):
    r = client.post(U, json=_new_user(role="super_admin"), headers=auth("admin"))
    assert r.status_code == 403


def test_admin_cannot_create_admin(client, auth):
    r = client.post(U, json=_new_user(role="admin"), headers=auth("admin"))
    assert r.status_code == 403


def test_admin_can_create_editor(client, auth):
    r = client.post(U, json=_new_user(role="editor"), headers=auth("admin"))
    assert r.status_code == 200, r.text


def test_super_admin_can_create_admin(client, auth):
    r = client.post(U, json=_new_user(role="admin"), headers=auth("super_admin"))
    assert r.status_code == 200, r.text


def test_admin_cannot_promote_to_admin(client, auth, make_user):
    target = make_user("editor")
    r = client.patch(f"{U}{target.id}", json={"role": "admin"}, headers=auth("admin"))
    assert r.status_code == 403


def test_admin_cannot_change_a_super_admin(client, auth, make_user):
    target = make_user("super_admin")
    h = auth("admin")
    assert client.patch(f"{U}{target.id}", json={"is_active": False}, headers=h).status_code == 403
    assert client.delete(f"{U}{target.id}", headers=h).status_code == 403


def test_nobody_changes_their_own_role(client, make_user):
    me = make_user("admin")
    r = client.patch(f"{U}{me.id}", json={"role": "super_admin"}, headers=_headers_for(me))
    assert r.status_code == 403


def test_nobody_switches_themselves_off(client, make_user):
    me = make_user("super_admin")
    r = client.patch(f"{U}{me.id}", json={"is_active": False}, headers=_headers_for(me))
    assert r.status_code == 400


def test_super_admin_can_promote(client, auth, make_user):
    target = make_user("editor")
    r = client.patch(f"{U}{target.id}", json={"role": "admin"}, headers=auth("super_admin"))
    assert r.status_code == 200
    assert r.json()["role"] == "admin"


# ── Inbox ────────────────────────────────────────────────────────────────────

MSG = {"name": "Asha", "email": "asha@example.org", "subject": "Ndoa", "message": "Naomba taarifa za ndoa."}
PRAYER = {"name": "Juma", "request": "Niombeeni kwa ajili ya mtihani."}


def test_editor_reads_messages_newest_first(client, auth):
    client.post("/api/v1/contact/message", json=dict(MSG, subject="Kwanza"))
    client.post("/api/v1/contact/message", json=dict(MSG, subject="Pili"))
    r = client.get("/api/v1/contact/messages", headers=auth("editor"))
    assert r.status_code == 200
    assert [m["subject"] for m in r.json()] == ["Pili", "Kwanza"]


def test_public_cannot_read_messages(client):
    assert client.get("/api/v1/contact/messages").status_code in (401, 403)


def test_mark_message_read(client, auth):
    msg = client.post("/api/v1/contact/message", json=MSG).json()
    h = auth("editor")
    r = client.patch(f"/api/v1/contact/messages/{msg['id']}", json={"is_read": True}, headers=h)
    assert r.status_code == 200
    assert r.json()["is_read"] is True


def test_delete_message(client, auth):
    msg = client.post("/api/v1/contact/message", json=MSG).json()
    h = auth("editor")
    assert client.delete(f"/api/v1/contact/messages/{msg['id']}", headers=h).status_code == 200
    assert client.get("/api/v1/contact/messages", headers=h).json() == []


def test_mark_prayer_prayed_and_delete(client, auth):
    pr = client.post("/api/v1/contact/prayer", json=PRAYER).json()
    h = auth("editor")
    r = client.patch(f"/api/v1/contact/prayers/{pr['id']}", json={"status": "prayed"}, headers=h)
    assert r.json()["status"] == "prayed"
    assert client.patch(f"/api/v1/contact/prayers/{pr['id']}", json={"status": "nonsense"}, headers=h).status_code == 422
    assert client.delete(f"/api/v1/contact/prayers/{pr['id']}", headers=h).status_code == 200
    assert client.get("/api/v1/contact/prayers", headers=h).json() == []


def test_public_cannot_change_inbox(client):
    msg = client.post("/api/v1/contact/message", json=MSG).json()
    assert client.patch(f"/api/v1/contact/messages/{msg['id']}", json={"is_read": True}).status_code in (401, 403)
    assert client.delete(f"/api/v1/contact/messages/{msg['id']}").status_code in (401, 403)


def test_admin_cannot_delete_or_demote_another_admin(client, auth, make_user):
    peer = make_user("admin")
    h = auth("admin")
    assert client.patch(f"{U}{peer.id}", json={"role": "editor"}, headers=h).status_code == 403
    assert client.patch(f"{U}{peer.id}", json={"is_active": False}, headers=h).status_code == 403
    assert client.delete(f"{U}{peer.id}", headers=h).status_code == 403


def test_admin_can_still_rename_themselves(client, make_user):
    me = make_user("admin")
    r = client.patch(f"{U}{me.id}", json={"name": "Jina Jipya", "role": "admin"}, headers=_headers_for(me))
    assert r.status_code == 200, r.text


def test_admin_can_manage_editors(client, auth, make_user):
    target = make_user("editor")
    h = auth("admin")
    assert client.patch(f"{U}{target.id}", json={"role": "viewer"}, headers=h).status_code == 200
    assert client.delete(f"{U}{target.id}", headers=h).status_code == 200


def test_deleting_a_missing_message_or_prayer_is_404(client, auth):
    h = auth("editor")
    assert client.delete("/api/v1/contact/messages/999999", headers=h).status_code == 404
    assert client.delete("/api/v1/contact/prayers/999999", headers=h).status_code == 404
