from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..models import get_db, Job, User, Application, Candidate
from ..schemas import JobCreate, JobUpdate, JobResponse
from ..services.auth import get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])

@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JobCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Convert list of skills to raw string in model setter
    new_job = Job(
        title=job_in.title,
        description=job_in.description,
        department=job_in.department,
        created_by=current_user.id
    )
    new_job.required_skills = job_in.required_skills
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("", response_model=List[JobResponse])
def get_jobs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Fetch all jobs created by the current recruiter
    return db.query(Job).filter(Job.created_by == current_user.id).order_by(Job.created_at.desc()).all()

@router.get("/{id}", response_model=JobResponse)
def get_job(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job

@router.put("/{id}", response_model=JobResponse)
def update_job(id: int, job_in: JobUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    if job_in.title is not None:
        job.title = job_in.title
    if job_in.description is not None:
        job.description = job_in.description
    if job_in.required_skills is not None:
        job.required_skills = job_in.required_skills
    if job_in.department is not None:
        job.department = job_in.department
    if job_in.status is not None:
        job.status = job_in.status
        
    db.commit()
    db.refresh(job)
    return job

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    db.delete(job)
    db.commit()
    return None

@router.get("/{id}/ranked-candidates")
def get_ranked_candidates(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Returns all candidates associated with a job via applications, sorted by match_score descending.
    
    INTERVIEW DEFENSE NOTE:
    This endpoint utilizes SQLAlchemy ORM eager loading/joins to fetch candidate records and 
    application records in a single query (preventing N+1 query problems).
    Sorting is performed at the query/app level; in production with millions of candidates,
    we would index the match_score column or retrieve this list via an Elasticsearch ranking query.
    """
    # Verify job ownership
    job = db.query(Job).filter(Job.id == id, Job.created_by == current_user.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        
    # Join Applications with Candidates
    results = db.query(Application, Candidate)\
        .join(Candidate, Application.candidate_id == Candidate.id)\
        .filter(Application.job_id == id)\
        .order_by(Application.match_score.desc().nullslast(), Application.created_at.desc())\
        .all()
        
    ranked_list = []
    for app, cand in results:
        ranked_list.append({
            "application_id": app.id,
            "candidate_id": cand.id,
            "name": cand.name,
            "email": cand.email,
            "phone": cand.phone,
            "skills": cand.skills,
            "match_score": app.match_score,
            "stage": app.stage,
            "notes": app.notes,
            "updated_at": app.updated_at
        })
        
    return ranked_list
