from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .models import Base, engine
from .routers import auth_router, jobs_router, candidates_router, applications_router

# Initialize database tables
# INTERVIEW DEFENSE NOTE:
# Base.metadata.create_all synchronously bootstraps database schemas for local development.
# In a production setting, this would be disabled in favor of Alembic migrations, which allow
# schema version tracking, rollback capabilities, and zero-downtime deployments.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TalentFlow API",
    description="Backend API for the TalentFlow Mini ATS with AI resume matching.",
    version="1.0.0"
)

# CORS configuration
# Allows the React Vite frontend running locally to communicate with this backend API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain e.g., ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(candidates_router)
app.include_router(applications_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to TalentFlow API. Visit /docs for documentation."}
