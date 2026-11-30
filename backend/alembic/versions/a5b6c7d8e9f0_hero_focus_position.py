"""hero: focus point per background photo, text position

Revision ID: a5b6c7d8e9f0
Revises: f4a5b6c7d8e9
Create Date: 2026-11-30 00:00:00.000000

"""
import json
from typing import Sequence, Union
import sqlalchemy as sa


revision: str = 'a5b6c7d8e9f0'
down_revision: Union[str, None] = 'f4a5b6c7d8e9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def convert_images(raw):
    """'["/a.jpg"]' -> '[{"url": "/a.jpg", "focus_x": 50, "focus_y": 50}]' (already-converted items kept)."""
    items = json.loads(raw or "[]")
    out = [i if isinstance(i, dict) else {"url": i, "focus_x": 50, "focus_y": 50} for i in items]
    return json.dumps(out)


def revert_images(raw):
    items = json.loads(raw or "[]")
    return json.dumps([i["url"] if isinstance(i, dict) else i for i in items])


def _rewrite(fn):
    from alembic import op  # imported here so the tests can load convert_images on its own
    conn = op.get_bind()
    for row_id, raw in conn.execute(sa.text("SELECT id, bg_images FROM hero_settings")).fetchall():
        conn.execute(sa.text("UPDATE hero_settings SET bg_images = :v WHERE id = :i"), {"v": fn(raw), "i": row_id})


def upgrade() -> None:
    from alembic import op
    op.add_column('hero_settings',
                  sa.Column('text_position', sa.String(length=10), nullable=False, server_default='left'))
    _rewrite(convert_images)


def downgrade() -> None:
    from alembic import op
    _rewrite(revert_images)
    op.drop_column('hero_settings', 'text_position')
