from sqlalchemy import Column, Integer, String, Boolean, Text
from app.database import Base
from app.models.base import TimestampMixin


class HistoryMilestone(TimestampMixin, Base):
    """One entry on the History page timeline."""

    __tablename__ = "history_milestones"

    id = Column(Integer, primary_key=True, index=True)
    year = Column(Integer, nullable=False)
    title_sw = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_sw = Column(Text, nullable=False)
    description_en = Column(Text, nullable=False)
    # founding | growth | leadership | achievement — sets the colour on the timeline
    kind = Column(String(20), nullable=False, default="growth")
    image = Column(String(1000), nullable=True)
    sort_order = Column(Integer, default=0, nullable=False)
    published = Column(Boolean, default=False, nullable=False)
