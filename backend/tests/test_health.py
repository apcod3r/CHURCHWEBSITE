from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock


# Patch DB before importing app so no real connection is needed
with patch("app.database.engine"), patch("app.database.SessionLocal"), \
     patch("sqlalchemy.orm.Session"):
    from app.main import app

client = TestClient(app, raise_server_exceptions=False)


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_docs_available():
    resp = client.get("/api/docs")
    assert resp.status_code == 200


def test_openapi_schema():
    resp = client.get("/api/openapi.json")
    assert resp.status_code == 200
    data = resp.json()
    assert "paths" in data
    assert "/api/v1/auth/login" in data["paths"]
