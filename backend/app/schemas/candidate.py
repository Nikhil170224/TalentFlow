from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

class CandidateBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    skills: List[str] = []

class CandidateCreate(CandidateBase):
    resume_text: Optional[str] = None

class CandidateResponse(CandidateBase):
    id: int
    resume_text: Optional[str] = None
    resume_file_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ResumeParseResponse(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    skills: List[str] = []
    resume_text: str

class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    skills: Optional[List[str]] = None
    resume_text: Optional[str] = None
