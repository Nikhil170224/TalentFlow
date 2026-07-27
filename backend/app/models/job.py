from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# INTERVIEW DEFENSE NOTE:
# Storing arrays of skills as a comma-separated string (or JSON text) is a cross-compatible solution 
# that works natively in simple databases like SQLite without requiring PostgreSQL-specific 
# PGArray extensions. In production, a many-to-many relationship (Jobs <-> Skills table) 
# would be normalized, or a PostgreSQL JSONB column would be used for indexing performance.
class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=False)
    # Stored as comma-separated values (e.g. "Python,React,SQL")
    required_skills_raw = Column("required_skills", Text, nullable=False)
    department = Column(String, nullable=False)
    status = Column(String, default="open")  # "open" or "closed"
    created_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    creator = relationship("User", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")

    @property
    def required_skills(self) -> list[str]:
        if not self.required_skills_raw:
            return []
        return [skill.strip() for skill in self.required_skills_raw.split(",") if skill.strip()]

    @required_skills.setter
    def required_skills(self, skills_list: list[str]):
        if not skills_list:
            self.required_skills_raw = ""
        else:
            self.required_skills_raw = ",".join(s.strip() for s in skills_list)
