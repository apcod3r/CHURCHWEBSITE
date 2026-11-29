"""An admin whose login has expired must get 401 when asking for hidden items, so the
app refreshes the login and retries. Quietly returning the public list made hidden
items look deleted after 30 minutes."""
from datetime import timedelta

import pytest

from app.core.security import _create_token

LISTS = ["history/", "leaders/", "news/", "events/", "sermons/", "programs/", "gallery/",
         "branches/", "departments/"]


@pytest.fixture
def expired(make_user):
    user = make_user("editor")
    token = _create_token({"sub": str(user.id), "role": user.role, "type": "access"},
                          timedelta(seconds=-10))
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.parametrize("path", LISTS)
def test_expired_login_asking_for_drafts_gets_401(client, expired, path):
    r = client.get(f"/api/v1/{path}", params={"include_drafts": "true"}, headers=expired)
    assert r.status_code == 401


@pytest.mark.parametrize("path", LISTS)
def test_expired_login_still_sees_public_pages(client, expired, path):
    """The site sends the stored token on every request; public pages must keep working."""
    assert client.get(f"/api/v1/{path}", headers=expired).status_code == 200


def test_garbage_token_asking_for_drafts_gets_401(client):
    r = client.get("/api/v1/leaders/", params={"include_drafts": "true"},
                   headers={"Authorization": "Bearer not-a-token"})
    assert r.status_code == 401


def test_no_token_asking_for_drafts_gets_public_list(client):
    assert client.get("/api/v1/leaders/", params={"include_drafts": "true"}).status_code == 200


def test_leader_is_former_can_be_switched_off(client, auth):
    h = auth("editor")
    body = {"name": "N", "role_sw": "r", "role_en": "r", "bio_sw": "b", "bio_en": "b", "is_former": True}
    leader = client.post("/api/v1/leaders/", json=body, headers=h).json()
    r = client.patch(f"/api/v1/leaders/{leader['id']}", json={"is_former": False}, headers=h)
    assert r.json()["is_former"] is False
