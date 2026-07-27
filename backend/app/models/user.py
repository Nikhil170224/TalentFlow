from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

# INTERVIEW DEFENSE NOTE:
# Storing sensitive information like passwords as hash is standard cryptographic practice.
# Under the hood, passlib uses bcrypt, which applies a work factor (salting + key stretching) 
# making it highly resistant to brute-force and rainbow table attacks.
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    jobs = relationship("Job", back_populates="creator", cascade="all, delete-orphan")
