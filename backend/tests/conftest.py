"""Shared test fixtures.

Tests never touch the real data. By default they run in a separate schema
(``kanisa_test``) inside the database named in ``backend/.env``: the app's
connection is given a search_path that contains *only* that schema, so a
missing schema makes queries fail instead of falling back to ``public``.

To use a separate database instead (for example ``churchdb_test``), set
``TEST_DATABASE_URL``. ``TEST_DB_SCHEMA`` overrides the schema name.
"""
import itertools
import os
import re
from pathlib import Path
from urllib.parse import quote

from dotenv import dotenv_values
from sqlalchemy import create_engine, make_url, text

TEST_SCHEMA = os.environ.get("TEST_DB_SCHEMA", "kanisa_test")
if not re.fullmatch(r"[a-z_][a-z0-9_]*", TEST_SCHEMA) or TEST_SCHEMA == "public":
    raise RuntimeError(f"Refusing to run tests in schema {TEST_SCHEMA!r}")

_base_url = os.environ.get("TEST_DATABASE_URL") or dotenv_values(
    Path(__file__).resolve().parents[1] / ".env"
)["DATABASE_URL"]
_url = make_url(_base_url)
if _url.get_backend_name() != "postgresql":
    raise RuntimeError("The test harness needs PostgreSQL")

# Create the schema with a plain connection, before the app's engine exists.
_bootstrap = create_engine(_url)
with _bootstrap.begin() as conn:
    conn.execute(text(f'CREATE SCHEMA IF NOT EXISTS "{TEST_SCHEMA}"'))
_bootstrap.dispose()

# Must be set before anything imports app.config / app.database.
os.environ["DATABASE_URL"] = _url.update_query_dict(
    {"options": f"-csearch_path={TEST_SCHEMA}"}
).render_as_string(hide_password=False)

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.api.v1.endpoints import auth as auth_endpoints  # noqa: E402
from app.api.v1.endpoints import contact as contact_endpoints  # noqa: E402
from app.core.cache import cache_clear  # noqa: E402
from app.core.security import create_access_token  # noqa: E402
from app.crud.user import crud_user  # noqa: E402
from app.database import Base, SessionLocal, engine  # noqa: E402
from app.dependencies import get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.user import User  # noqa: E402

for _limiter in (auth_endpoints.limiter, contact_endpoints.limiter, app.state.limiter):
    _limiter.enabled = False


def _assert_test_schema(conn) -> None:
    current = conn.execute(text("select current_schema()")).scalar()
    if current != TEST_SCHEMA:
        raise RuntimeError(f"Expected schema {TEST_SCHEMA!r}, connected to {current!r}")


@pytest.fixture(scope="session", autouse=True)
def _schema():
    # One test run at a time per database: a second run (another terminal or agent)
    # waits here instead of dropping tables out from under the first.
    lock = engine.connect().execution_options(isolation_level="AUTOCOMMIT")
    lock.execute(text("SELECT pg_advisory_lock(hashtext(:k))"), {"k": f"kanisa-tests:{TEST_SCHEMA}"})
    try:
        yield from _build_schema()
    finally:
        lock.execute(text("SELECT pg_advisory_unlock(hashtext(:k))"), {"k": f"kanisa-tests:{TEST_SCHEMA}"})
        lock.close()


def _build_schema():
    with engine.begin() as conn:
        _assert_test_schema(conn)
        # Rebuild from the models every run: create_all alone never adds a new
        # column to a table that already exists from an earlier run.
        Base.metadata.drop_all(bind=conn)
        Base.metadata.create_all(bind=conn)
    yield


@pytest.fixture
def db():
    session = SessionLocal()
    _assert_test_schema(session)
    try:
        yield session
    finally:
        session.rollback()
        tables = ", ".join(
            f'"{TEST_SCHEMA}"."{t.name}"' for t in Base.metadata.sorted_tables
        )
        session.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))
        session.commit()
        session.close()


@pytest.fixture
def client(db):
    def _get_db():
        yield db

    app.dependency_overrides[get_db] = _get_db
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.pop(get_db, None)
        cache_clear()


_counter = itertools.count(1)


@pytest.fixture
def make_user(db):
    def _make(role: str = "editor", email: str | None = None) -> User:
        n = next(_counter)
        return crud_user.create_user(
            db,
            email=email or f"{role}{n}@test.local",
            name=f"Test {role} {n}",
            password="test-password-123",
            role=role,
        )

    return _make


@pytest.fixture
def auth(make_user):
    def _auth(role: str) -> dict[str, str]:
        user = make_user(role)
        return {"Authorization": f"Bearer {create_access_token(user_id=user.id, role=user.role)}"}

    return _auth
