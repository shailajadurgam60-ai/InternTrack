from sqlalchemy import Column, Integer, String, Date, Text, DateTime
from datetime import datetime, timezone
from .database import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)

    company = Column(String(100), nullable=False)

    role = Column(String(100), nullable=False)

    location = Column(String(100), nullable=True)

    status = Column(String(50), nullable=False, default="Applied")

    applied_date = Column(Date, nullable=True)

    job_url = Column(String(500), nullable=True)

    notes = Column(Text, nullable=True)

    created_at = Column(
    DateTime,
    default=lambda: datetime.now(timezone.utc),
    nullable=False
)

   
    updated_at = Column(
    DateTime,
    default=lambda: datetime.now(timezone.utc),
    onupdate=lambda: datetime.now(timezone.utc),
    nullable=False
)