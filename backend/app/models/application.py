from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# INTERVIEW DEFENSE NOTE:
# Storing stage as a simple string rather than native DB enum ensures portability between SQLite and PostgreSQL, 
# as SQLite has no native ENUM type. The state validation is enforced at the application level using Pydantic.
# Additionally, match_score is nullable to support a two-step process: first, Sourcing a candidate, 
# and second, running the AI matcher asynchronously or on-demand to save CPU resources.
class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    stage = Column(String, default="SOURCED", nullable=False)  # SOURCED, SCREENED, INTERVIEW, OFFER, REJECTED, HIRED
    match_score = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    candidate = relationship("Candidate", back_populates="applications")
    job = relationship("Job", back_populates="applications")
