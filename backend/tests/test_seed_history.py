from app.models.history import HistoryMilestone
from scripts.seed_history import seed_history


def test_seed_history_inserts_six(db):
    assert seed_history(db) == 6
    rows = db.query(HistoryMilestone).order_by(HistoryMilestone.year).all()
    assert [r.year for r in rows] == [1891, 1897, 1926, 1964, 1988, 2024]
    assert all(r.published for r in rows)
    assert rows[0].kind == "founding"
    assert rows[0].title_sw == "Wamishonari wa Kwanza Wafika Rungwe"
    assert rows[0].title_en == "First Missionaries Arrive in Rungwe"
    assert all(r.image is None for r in rows)


def test_seed_history_is_idempotent(db):
    seed_history(db)
    assert seed_history(db) == 0
    assert db.query(HistoryMilestone).count() == 6
