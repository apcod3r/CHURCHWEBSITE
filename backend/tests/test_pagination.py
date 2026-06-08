from app.utils.pagination import paginate, get_skip


def test_paginate():
    result = paginate(items=["a", "b", "c"], total=30, page=2, per_page=10)
    assert result["total"] == 30
    assert result["page"] == 2
    assert result["per_page"] == 10
    assert result["pages"] == 3
    assert result["items"] == ["a", "b", "c"]


def test_get_skip():
    assert get_skip(page=1, per_page=12) == 0
    assert get_skip(page=2, per_page=12) == 12
    assert get_skip(page=3, per_page=20) == 40
