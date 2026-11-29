"""site settings: contacts, social links, live TV/radio, members figure

Revision ID: d2e3f4a5b6c7
Revises: c1d2e3f4a5b6
Create Date: 2026-11-30 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'd2e3f4a5b6c7'
down_revision: Union[str, None] = 'c1d2e3f4a5b6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'site_settings',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('address_sw', sa.Text(), nullable=True),
        sa.Column('address_en', sa.Text(), nullable=True),
        sa.Column('phone_primary', sa.String(length=50), nullable=True),
        sa.Column('phone_secondary', sa.String(length=50), nullable=True),
        sa.Column('email_primary', sa.String(length=255), nullable=True),
        sa.Column('email_secondary', sa.String(length=255), nullable=True),
        sa.Column('whatsapp_number', sa.String(length=20), nullable=True),
        sa.Column('office_hours_sw', sa.Text(), nullable=True),
        sa.Column('office_hours_en', sa.Text(), nullable=True),
        sa.Column('facebook_url', sa.String(length=1000), nullable=True),
        sa.Column('youtube_url', sa.String(length=1000), nullable=True),
        sa.Column('instagram_url', sa.String(length=1000), nullable=True),
        sa.Column('map_embed_url', sa.String(length=2000), nullable=True),
        sa.Column('live_tv_url', sa.String(length=1000), nullable=True),
        sa.Column('is_live', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column('radio_stream_url', sa.String(length=1000), nullable=True),
        sa.Column('schedule_sw', sa.Text(), nullable=True),
        sa.Column('schedule_en', sa.Text(), nullable=True),
        sa.Column('history_intro_sw', sa.Text(), nullable=True),
        sa.Column('history_intro_en', sa.Text(), nullable=True),
        sa.Column('members_count', sa.String(length=50), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )


def downgrade() -> None:
    op.drop_table('site_settings')
