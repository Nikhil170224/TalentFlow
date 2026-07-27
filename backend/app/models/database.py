import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# INTERVIEW DEFENSE NOTE:
# Dynamic database URL selection allows easy toggling between a development environment (SQLite)
# and a cloud-native production environment (PostgreSQL) using environment variables.
# For SQLite, we set 'check_same_thread=False' to enable multithreading in FastAPI, 
# which handles request-level concurrency natively.
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./talentflow.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
