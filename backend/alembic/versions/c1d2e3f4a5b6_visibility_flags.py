"""visibility flags for gallery albums and departments

Revision ID: c1d2e3f4a5b6
Revises: b7c8d9e0f1a2
Create Date: 2026-11-30 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'c1d2e3f4a5b6'
down_revision: Union[str, None] = 'b7c8d9e0f1a2'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Existing albums and departments are on the site today, so they stay visible.
    op.add_column('gallery_albums',
                  sa.Column('published', sa.Boolean(), nullable=False, server_default=sa.true()))
    op.add_column('departments',
                  sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.true()))


def downgrade() -> None:
    op.drop_column('departments', 'is_active')
    op.drop_column('gallery_albums', 'published')
