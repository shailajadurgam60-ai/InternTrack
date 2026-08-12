from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict


class ApplicationStatus(str, Enum):
    APPLIED = "Applied"
    ASSESSMENT = "Assessment"
    INTERVIEW = "Interview"
    REJECTED = "Rejected"
    OFFER = "Offer"


class ApplicationCreate(BaseModel):
    company: str
    role: str
    location: str | None = None
    status: ApplicationStatus = ApplicationStatus.APPLIED
    applied_date: date | None = None
    job_url: str | None = None
    notes: str | None = None


class ApplicationResponse(ApplicationCreate):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)