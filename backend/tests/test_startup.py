from fastapi.testclient import TestClient
from sqlalchemy import inspect

from app.database import engine
from app.main import app
from app.models.history import HistoryMilestone
from tests.conftest import TEST_SCHEMA


def test_startup_does_not_create_tables(db):
    """Tables come from Alembic only. A create_all at startup builds new tables behind
    Alembic's back, and the next migration then fails with "already exists"."""
    table = HistoryMilestone.__table__
    table.drop(engine)
    try:
        with TestClient(app):
            pass
        assert not inspect(engine).has_table(table.name, schema=TEST_SCHEMA)
    finally:
        table.create(engine, checkfirst=True)
