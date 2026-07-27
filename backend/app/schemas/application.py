from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict
from .candidate import CandidateResponse
from .job import JobResponse

class ApplicationBase(BaseModel):
    candidate_id: int
    job_id: int
    notes: Optional[str] = None

class ApplicationCreate(ApplicationBase):
    pass

class ApplicationUpdate(BaseModel):
    stage: Optional[str] = None
    notes: Optional[str] = None
    match_score: Optional[float] = None

class StageUpdate(BaseModel):
    stage: str = Field(..., description="Enum: SOURCED, SCREENED, INTERVIEW, OFFER, REJECTED, HIRED")

    class Config:
        json_schema_extra = {
            "example": {"stage": "INTERVIEW"}
        }

class ApplicationResponse(ApplicationBase):
    id: int
    stage: str
    match_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime
    candidate: CandidateResponse
    # Optional job so we can get job details if needed
    job: Optional[JobResponse] = None

    class Config:
        from_attributes = True

class MatchComputeResponse(BaseModel):
    application_id: int
    match_score: float
    missing_skills: List[str]

class KanbanGroupResponse(BaseModel):
    SOURCED: List[ApplicationResponse] = []
    SCREENED: List[ApplicationResponse] = []
    INTERVIEW: List[ApplicationResponse] = []
    OFFER: List[ApplicationResponse] = []
    REJECTED: List[ApplicationResponse] = []
    HIRED: List[ApplicationResponse] = []
