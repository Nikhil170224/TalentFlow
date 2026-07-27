from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# INTERVIEW DEFENSE NOTE:
# Storing the original parsed text ('resume_text') allows the matching engine to re-run 
# dynamically whenever the similarity matching algorithms or job requirements change, 
# without needing to parse the PDF again. Parsing PDFs is an I/O and CPU-bound process.
class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=True)
    resume_text = Column(Text, nullable=True)
    resume_file_path = Column(String, nullable=True)
    # Stored as comma-separated values (e.g. "Python,Machine Learning,FastAPI")
    skills_raw = Column("skills", Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    applications = relationship("Application", back_populates="candidate", cascade="all, delete-orphan")

    @property
    def skills(self) -> list[str]:
        if not self.skills_raw:
            return []
        return [skill.strip() for skill in self.skills_raw.split(",") if skill.strip()]

    @skills.setter
    def skills(self, skills_list: list[str]):
        if not skills_list:
            self.skills_raw = ""
        else:
            self.skills_raw = ",".join(s.strip() for s in skills_list)
