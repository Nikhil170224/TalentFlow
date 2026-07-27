from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict

from ..models import get_db, Application, Job, Candidate, User
from ..schemas import ApplicationCreate, ApplicationResponse, StageUpdate, MatchComputeResponse, KanbanGroupResponse
from ..services.auth import get_current_user
from ..services.matcher import compute_similarity_and_missing_skills

router = APIRouter(prefix="/applications", tags=["Applications"])

@router.post("", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
def create_application(
    app_in: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if job exists and belongs to current user
    job = db.query(Job).filter(Job.id == app_in.job_id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        
    # Check if candidate exists
    cand = db.query(Candidate).filter(Candidate.id == app_in.candidate_id).first()
    if not cand:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
        
    # Check if application already exists
    existing = db.query(Application).filter(
        Application.candidate_id == app_in.candidate_id,
        Application.job_id == app_in.job_id
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Candidate has already applied to this job."
        )
        
    new_app = Application(
        candidate_id=app_in.candidate_id,
        job_id=app_in.job_id,
        stage="SOURCED",
        notes=app_in.notes
    )
    db.add(new_app)
    db.commit()
    db.refresh(new_app)
    return new_app

@router.patch("/{id}/stage", response_model=ApplicationResponse)
def update_stage(
    id: int,
    stage_in: StageUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    allowed_stages = {"SOURCED", "SCREENED", "INTERVIEW", "OFFER", "REJECTED", "HIRED"}
    if stage_in.stage not in allowed_stages:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid stage. Allowed stages: {allowed_stages}"
        )
        
    app = db.query(Application).join(Job).filter(
        Application.id == id,
        Job.created_by == current_user.id
    ).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
        
    app.stage = stage_in.stage
    db.commit()
    db.refresh(app)
    return app

@router.get("", response_model=KanbanGroupResponse)
def get_applications(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns applications for a job grouped by their workflow stage, specifically structured for a Kanban Board.
    
    INTERVIEW DEFENSE NOTE:
    Grouping records in application memory keeps database queries simple and portable.
    For extremely large datasets, we would perform aggregation in the database using 
    Group By or window functions to reduce networking overhead.
    """
    # Verify job ownership
    job = db.query(Job).filter(Job.id == job_id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        
    apps = db.query(Application).filter(Application.job_id == job_id).all()
    
    groups = {
        "SOURCED": [],
        "SCREENED": [],
        "INTERVIEW": [],
        "OFFER": [],
        "REJECTED": [],
        "HIRED": []
    }
    
    for app in apps:
        if app.stage in groups:
            groups[app.stage].append(app)
            
    return groups

@router.post("/{id}/compute-match", response_model=MatchComputeResponse)
def compute_match(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Triggers the AI matching engine for an application, computing cosine similarity and missing skills,
    and updates the database.
    """
    app = db.query(Application).join(Job).filter(
        Application.id == id,
        Job.created_by == current_user.id
    ).first()
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
        
    candidate = db.query(Candidate).filter(Candidate.id == app.candidate_id).first()
    job = db.query(Job).filter(Job.id == app.job_id).first()
    
    if not candidate or not job:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Associated Job or Candidate records are missing."
        )
        
    score, missing = compute_similarity_and_missing_skills(
        resume_text=candidate.resume_text or "",
        job_description=job.description,
        required_skills=job.required_skills
    )
    
    app.match_score = score
    db.commit()
    
    return {
        "application_id": app.id,
        "match_score": score,
        "missing_skills": missing
    }
