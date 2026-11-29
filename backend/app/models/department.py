from sqlalchemy import Boolean, Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.models.base import TimestampMixin


class Department(TimestampMixin, Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name_sw = Column(String(255), nullable=False)
    name_en = Column(String(255), nullable=False)
    description_sw = Column(Text, nullable=False)
    description_en = Column(Text, nullable=False)
    leader = Column(String(255), nullable=False)
    leader_image = Column(String(1000), nullable=True)
    image = Column(String(1000), nullable=True)
    icon = Column(String(100), nullable=False, default="Users")
    contact_email = Column(String(255), nullable=True)
    color = Column(String(20), nullable=False, default="#7c3aed")
    is_active = Column(Boolean, nullable=False, default=True)

    activities = relationship("DepartmentActivity", back_populates="department",
                              cascade="all, delete-orphan")


class DepartmentActivity(Base):
    __tablename__ = "department_activities"

    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id", ondelete="CASCADE"), nullable=False)
    activity_sw = Column(String(500), nullable=False)
    activity_en = Column(String(500), nullable=False)

    department = relationship("Department", back_populates="activities")
