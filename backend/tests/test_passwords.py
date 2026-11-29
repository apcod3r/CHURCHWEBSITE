from app.core.security import create_access_token

PW = "test-password-123"  # what make_user gives every user


def _h(user):
    return {"Authorization": f"Bearer {create_access_token(user_id=user.id, role=user.role)}"}


def _login(client, user, password):
    return client.post("/api/v1/auth/login", json={"email": user.email, "password": password})


def test_change_own_password(client, make_user):
    me = make_user("editor", email="mhariri.mmoja@example.org")
    r = client.post("/api/v1/auth/change-password",
                    json={"current_password": PW, "new_password": "mpya-kabisa-2026"}, headers=_h(me))
    assert r.status_code == 200, r.text
    assert _login(client, me, "mpya-kabisa-2026").status_code == 200
    assert _login(client, me, PW).status_code == 401


def test_change_password_needs_the_current_one(client, make_user):
    me = make_user("editor")
    r = client.post("/api/v1/auth/change-password",
                    json={"current_password": "wrong-one", "new_password": "mpya-kabisa-2026"}, headers=_h(me))
    assert r.status_code == 400
    assert r.json()["detail"] == {"code": "wrong_password"}


def test_new_password_at_least_8_characters(client, make_user):
    me = make_user("editor")
    r = client.post("/api/v1/auth/change-password",
                    json={"current_password": PW, "new_password": "short"}, headers=_h(me))
    assert r.status_code == 422


def test_change_password_needs_login(client):
    r = client.post("/api/v1/auth/change-password", json={"current_password": PW, "new_password": "mpya-kabisa-2026"})
    assert r.status_code in (401, 403)


def test_admin_sets_password_for_editor(client, auth, make_user):
    target = make_user("editor", email="mhariri.wawili@example.org")
    r = client.put(f"/api/v1/users/{target.id}/password", json={"new_password": "imewekwa-na-admin"},
                   headers=auth("admin"))
    assert r.status_code == 200, r.text
    assert _login(client, target, "imewekwa-na-admin").status_code == 200


def test_admin_cannot_set_password_for_another_admin(client, auth, make_user):
    target = make_user("admin")
    r = client.put(f"/api/v1/users/{target.id}/password", json={"new_password": "imewekwa-na-admin"},
                   headers=auth("admin"))
    assert r.status_code == 403


def test_super_admin_sets_password_for_admin(client, auth, make_user):
    target = make_user("admin")
    r = client.put(f"/api/v1/users/{target.id}/password", json={"new_password": "imewekwa-na-mkuu"},
                   headers=auth("super_admin"))
    assert r.status_code == 200


def test_editor_cannot_set_passwords(client, auth, make_user):
    target = make_user("viewer")
    r = client.put(f"/api/v1/users/{target.id}/password", json={"new_password": "imewekwa-na-mhariri"},
                   headers=auth("editor"))
    assert r.status_code == 403
