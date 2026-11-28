"""hero_settings_and_daily_verses

Revision ID: a1b2c3d4e5f6
Revises: 372d3129dbbf
Create Date: 2026-08-01 00:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, None] = '372d3129dbbf'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'hero_settings',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('bg_type', sa.String(length=20), nullable=True),
        sa.Column('bg_images', sa.Text(), nullable=True),
        sa.Column('bg_video_url', sa.String(length=1000), nullable=True),
        sa.Column('overlay_opacity', sa.Float(), nullable=True),
        sa.Column('overlay_color', sa.String(length=20), nullable=True),
        sa.Column('church_name_sw', sa.String(length=500), nullable=True),
        sa.Column('church_name_en', sa.String(length=500), nullable=True),
        sa.Column('tagline_sw', sa.String(length=500), nullable=True),
        sa.Column('tagline_en', sa.String(length=500), nullable=True),
        sa.Column('subtitle_sw', sa.Text(), nullable=True),
        sa.Column('subtitle_en', sa.Text(), nullable=True),
        sa.Column('btn1_label_sw', sa.String(length=200), nullable=True),
        sa.Column('btn1_label_en', sa.String(length=200), nullable=True),
        sa.Column('btn1_href', sa.String(length=500), nullable=True),
        sa.Column('btn2_label_sw', sa.String(length=200), nullable=True),
        sa.Column('btn2_label_en', sa.String(length=200), nullable=True),
        sa.Column('btn2_href', sa.String(length=500), nullable=True),
        sa.Column('verse_auto_rotate', sa.Boolean(), nullable=True),
        sa.Column('verse_manual_id', sa.Integer(), nullable=True),
        sa.Column('slider_interval', sa.Integer(), nullable=True),
        sa.Column('slider_transition', sa.String(length=20), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )

    op.create_table(
        'daily_verses',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('verse_sw', sa.Text(), nullable=False),
        sa.Column('verse_en', sa.Text(), nullable=False),
        sa.Column('reference_sw', sa.String(length=200), nullable=False),
        sa.Column('reference_en', sa.String(length=200), nullable=False),
        sa.Column('reflection_sw', sa.Text(), nullable=False),
        sa.Column('reflection_en', sa.Text(), nullable=False),
        sa.Column('sort_order', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_daily_verses_id', 'daily_verses', ['id'], unique=False)

    # Seed default hero settings (id=1) and starter verses
    from datetime import datetime, timezone
    now_str = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')

    op.execute(sa.text(f"""
        INSERT INTO hero_settings (
            id, bg_type, bg_images, bg_video_url, overlay_opacity, overlay_color,
            church_name_sw, church_name_en,
            tagline_sw, tagline_en,
            subtitle_sw, subtitle_en,
            btn1_label_sw, btn1_label_en, btn1_href,
            btn2_label_sw, btn2_label_en, btn2_href,
            verse_auto_rotate, verse_manual_id, slider_interval, slider_transition,
            created_at, updated_at
        ) VALUES (
            1, 'single', '[]', NULL, 0.75, '#020817',
            'Kanisa la Moravian\nJimbo la Kusini Magharibi.',
            'Moravian Church\nSouthern Western Province.',
            'Kusini Magharibi · Mbeya Tanzania',
            'Southern Western · Mbeya Tanzania',
            'Karibu katika Kanisa la Moravian Tanzania, Jimbo la Kusini Magharibi – makao makuu Mbeya. Imani iliyodumu tangu 1891 katika ardhi ya Nyakyusa na Safwa.',
            'Welcome to the Moravian Church Tanzania, Southern Western Province – headquartered in Mbeya. A faith that has endured since 1891 in the land of the Nyakyusa and Safwa.',
            'Huduma Zetu', 'Our Ministries', '/programu',
            'Tazama Mahubiri', 'Watch Sermons', '/media',
            true, NULL, 5, 'fade',
            '{now_str}', '{now_str}'
        )
    """))

    op.execute(sa.text(f"""
        INSERT INTO daily_verses (
            verse_sw, verse_en, reference_sw, reference_en,
            reflection_sw, reflection_en, sort_order, created_at, updated_at
        ) VALUES
        (
            'Mwamini BWANA kwa moyo wako wote, wala usitegemee ufahamu wako mwenyewe.',
            'Trust in the Lord with all your heart and lean not on your own understanding.',
            'Mithali 3:5', 'Proverbs 3:5',
            'Wakati changamoto zinapokuja, kumbuka kwamba mwongozo wa Mungu ni mkubwa kuliko ufahamu wetu. Leo, chagua imani badala ya hofu.',
            'When challenges come, remember that God''s guidance is greater than our own understanding. Today, choose trust over fear.',
            1, '{now_str}', '{now_str}'
        ),
        (
            'Lakini wao wanaomngojea BWANA watapata nguvu mpya; watapanda juu kwa mabawa kama tai.',
            'But those who hope in the Lord will renew their strength. They will soar on wings like eagles.',
            'Isaya 40:31', 'Isaiah 40:31',
            'Mungu haahidi safari rahisi, lakini anaahidi nguvu upya kila siku. Tembea kwa ujasiri ukijua kwamba Yeye anakutangulia.',
            'God never promises an easy journey, but He promises renewed strength every day. Walk confidently knowing He goes before you.',
            2, '{now_str}', '{now_str}'
        ),
        (
            'Ninaweza kufanya mambo yote katika yeye aniyenipa nguvu.',
            'I can do all this through him who gives me strength.',
            'Wafilipi 4:13', 'Philippians 4:13',
            'Nguvu zetu hazitoshi, lakini nguvu za Mungu ndizo kamilifu. Karibu leo, mkabidhi Mungu mzigo wako na utembee katika ushindi wake.',
            'Our strength is limited, but God''s strength is perfect. Today, surrender your burden to Him and walk in His victory.',
            3, '{now_str}', '{now_str}'
        )
    """))


def downgrade() -> None:
    op.drop_index('ix_daily_verses_id', table_name='daily_verses')
    op.drop_table('daily_verses')
    op.drop_table('hero_settings')
