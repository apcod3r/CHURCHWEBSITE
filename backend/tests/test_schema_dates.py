"""A field named `date` must not shadow the `date` type (it made every date "must be None")."""
from datetime import date

import pytest

from app.schemas.event import EventUpdate
from app.schemas.gallery import GalleryAlbumBase, GalleryAlbumUpdate
from app.schemas.sermon import SermonUpdate


@pytest.mark.parametrize("schema", [GalleryAlbumUpdate, EventUpdate, SermonUpdate])
def test_update_accepts_a_date(schema):
    assert schema(date=date(2026, 8, 5)).date == date(2026, 8, 5)


def test_album_with_a_date_validates():
    assert GalleryAlbumBase(category="ibada", date=date(2026, 8, 5)).date == date(2026, 8, 5)
