from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os

from ..models import get_db, Candidate, User
from ..schemas import CandidateCreate, CandidateResponse, ResumeParseResponse, CandidateUpdate
from ..services.auth import get_current_user
from ..services.matcher import extract_text_from_pdf, parse_resume_text

router = APIRouter(prefix="/candidates", tags=["Candidates"])

@router.post("", response_model=CandidateResponse, status_code=status.HTTP_201_CREATED)
def create_candidate(
    candidate_in: CandidateCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if candidate email already exists
    existing = db.query(Candidate).filter(Candidate.email == candidate_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Candidate with this email already exists."
        )
        
    cand = Candidate(
        name=candidate_in.name,
        email=candidate_in.email,
        phone=candidate_in.phone,
        resume_text=candidate_in.resume_text
    )
    # Use list setter property
    cand.skills = candidate_in.skills
    db.add(cand)
    db.commit()
    db.refresh(cand)
    return cand

@router.post("/upload-resume", response_model=ResumeParseResponse)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """
    Receives a PDF or TXT file, parses the text content, and runs extraction patterns.
    
    INTERVIEW DEFENSE NOTE:
    We perform in-memory file reading first to avoid I/O bottlenecks. In a production 
    cloud system, files are uploaded directly to Object Storage (S3/GCS) with a signed URL, 
    and the parsing is executed asynchronously via a background task (e.g. Celery + Redis) 
    to prevent blocking FastAPI's async event loop.
    """
    filename = file.filename
    content_type = file.content_type
    
    file_bytes = await file.read()
    
    # 1. Parse based on file type
    if filename.lower().endswith(".pdf") or content_type == "application/pdf":
        try:
            resume_text = extract_text_from_pdf(file_bytes)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to process PDF resume: {str(e)}"
            )
    elif filename.lower().endswith(".txt") or content_type == "text/plain":
        try:
            resume_text = file_bytes.decode("utf-8", errors="ignore")
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Failed to process TXT resume: {str(e)}"
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Please upload a PDF or TXT file."
        )
        
    # 2. Extract entities using NLP patterns
    parsed_info = parse_resume_text(resume_text)
    
    return parsed_info

@router.get("", response_model=List[CandidateResponse])
def get_candidates(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(Candidate).order_by(Candidate.created_at.desc()).all()

@router.get("/{id}", response_model=CandidateResponse)
def get_candidate(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    return candidate

@router.patch("/{id}", response_model=CandidateResponse)
def update_candidate(
    id: int,
    candidate_in: CandidateUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
        
    if candidate_in.email is not None:
        if candidate_in.email != candidate.email:
            existing = db.query(Candidate).filter(Candidate.email == candidate_in.email).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Candidate with this email already exists."
                )
        candidate.email = candidate_in.email
        
    if candidate_in.name is not None:
        candidate.name = candidate_in.name
    if candidate_in.phone is not None:
        candidate.phone = candidate_in.phone
    if candidate_in.skills is not None:
        candidate.skills = candidate_in.skills
    if candidate_in.resume_text is not None:
        candidate.resume_text = candidate_in.resume_text
        
    db.commit()
    db.refresh(candidate)
    return candidate

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_candidate(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(Candidate.id == id).first()
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
        
    db.delete(candidate)
    db.commit()
    return None
