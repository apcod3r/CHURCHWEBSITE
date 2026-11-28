from sqlalchemy import text

from tests.conftest import TEST_SCHEMA


def test_client_uses_test_schema(db):
    assert TEST_SCHEMA != "public"
    assert db.execute(text("select current_schema()")).scalar() == TEST_SCHEMA


def test_auth_fixture_gives_editor_access(client, auth):
    r = client.get("/api/v1/auth/me", headers=auth("editor"))
    assert r.status_code == 200 and r.json()["role"] == "editor"
