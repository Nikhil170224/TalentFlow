from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class JobBase(BaseModel):
    title: str
    description: str
    required_skills: List[str]
    department: str

class JobCreate(JobBase):
    pass

class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    required_skills: Optional[List[str]] = None
    department: Optional[str] = None
    status: Optional[str] = None

class JobResponse(JobBase):
    id: int
    status: str
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True
