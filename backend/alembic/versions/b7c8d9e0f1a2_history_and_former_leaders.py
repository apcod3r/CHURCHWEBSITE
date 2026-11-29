"""history milestones and former leaders

Revision ID: b7c8d9e0f1a2
Revises: a1b2c3d4e5f6
Create Date: 2026-11-30 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'b7c8d9e0f1a2'
down_revision: Union[str, None] = 'a1b2c3d4e5f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'history_milestones',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('year', sa.Integer(), nullable=False),
        sa.Column('title_sw', sa.String(length=500), nullable=False),
        sa.Column('title_en', sa.String(length=500), nullable=False),
        sa.Column('description_sw', sa.Text(), nullable=False),
        sa.Column('description_en', sa.Text(), nullable=False),
        sa.Column('kind', sa.String(length=20), nullable=False, server_default='growth'),
        sa.Column('image', sa.String(length=1000), nullable=True),
        sa.Column('sort_order', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('published', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_history_milestones_id'), 'history_milestones', ['id'], unique=False)
    op.add_column(
        'leaders',
        sa.Column('is_former', sa.Boolean(), nullable=False, server_default=sa.false()),
    )


def downgrade() -> None:
    op.drop_column('leaders', 'is_former')
    op.drop_index(op.f('ix_history_milestones_id'), table_name='history_milestones')
    op.drop_table('history_milestones')
