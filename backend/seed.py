import sys
import os

# Add parent directory to path so we can import app modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.models import Base, engine, User, Job, Candidate, Application
from app.services.auth import get_password_hash
from app.services.matcher import compute_similarity_and_missing_skills

def seed_database():
    print("Reinitializing database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = Session(bind=engine)
    
    try:
        # 1. Create Recruiter User
        print("Seeding recruiter...")
        recruiter = User(
            name="Alice Recruiter",
            email="recruiter@talentflow.com",
            hashed_password=get_password_hash("password123")
        )
        db.add(recruiter)
        db.commit()
        db.refresh(recruiter)
        
        # 2. Create Jobs
        print("Seeding jobs...")
        job1 = Job(
            title="Python Backend Developer",
            description="We are looking for a Python Backend Developer to design, build, and maintain our high-performance SaaS platforms. You will work with FastAPI, SQLAlchemy, PostgreSQL, Docker, and write robust APIs. Git experience is required.",
            department="Engineering",
            status="open",
            created_by=recruiter.id
        )
        job1.required_skills = ["Python", "FastAPI", "SQL", "PostgreSQL", "Docker", "Git"]
        
        job2 = Job(
            title="Frontend React Engineer",
            description="Join our frontend engineering team to build sleek, interactive, and premium user experiences. Candidates must demonstrate proficiency in React, TypeScript, Tailwind CSS, Vite, HTML, and CSS. Responsive design and modern SPA architectures are core components of this role.",
            department="Engineering",
            status="open",
            created_by=recruiter.id
        )
        job2.required_skills = ["React", "JavaScript", "TypeScript", "Tailwind", "HTML", "CSS", "Vite"]
        
        job3 = Job(
            title="Data Scientist / ML Engineer",
            description="We are hiring a Data Scientist to build and deploy intelligent matching models, recommendation engines, and natural language processing pipelines. You will clean datasets, train classifiers, and optimize recommendation algorithms. Experience with Python, Scikit-learn, Pandas, NumPy, NLP, and Machine Learning is required.",
            department="AI & Data Science",
            status="open",
            created_by=recruiter.id
        )
        job3.required_skills = ["Python", "Machine Learning", "NLP", "Pandas", "Scikit-learn", "NumPy"]
        
        db.add_all([job1, job2, job3])
        db.commit()
        db.refresh(job1)
        db.refresh(job2)
        db.refresh(job3)
        
        # 3. Create Candidates
        print("Seeding candidates...")
        candidates_data = [
            {
                "name": "Alex Mercer",
                "email": "alex.mercer@example.com",
                "phone": "+1 555-010-2938",
                "skills": ["Python", "FastAPI", "SQL", "PostgreSQL", "Docker", "Git"],
                "resume_text": "Alex Mercer\nEmail: alex.mercer@example.com\nPhone: +1 555-010-2938\n\nProfile:\nExperienced Python Backend Developer with 4 years building APIs using FastAPI and Flask. Strong SQL knowledge, working extensively with PostgreSQL and SQLite databases. Expert in SQLAlchemy ORM, database migrations, and containerizing microservices with Docker. Version control via Git is second nature. Looking for engineering roles."
            },
            {
                "name": "Sarah Connor",
                "email": "sarah.connor@example.com",
                "phone": "555-234-5678",
                "skills": ["React", "JavaScript", "TypeScript", "Tailwind", "HTML", "CSS", "Vite"],
                "resume_text": "Sarah Connor\nEmail: sarah.connor@example.com\nPhone: 555-234-5678\n\nExperience:\nFrontend Software Engineer skilled in React, Javascript, and Typescript. Proficient in UI layouts utilizing Tailwind CSS and CSS grid. Bundles applications with Vite. Experience in HTML, document structures, and clean modular component architectures. Enthusiastic about state management and animations."
            },
            {
                "name": "Bruce Banner",
                "email": "bruce.banner@example.com",
                "phone": "987-654-3210",
                "skills": ["Python", "Machine Learning", "NLP", "Pandas", "Scikit-learn", "NumPy"],
                "resume_text": "Bruce Banner, PhD\nEmail: bruce.banner@example.com\nPhone: 987-654-3210\n\nData Scientist & AI Practitioner.\nDeveloped several classification systems and predictive models. Expert in Python data stack: Pandas dataframes, NumPy arrays, Scikit-learn models, and natural language processing (NLP) pipelines. Familiar with Machine Learning concepts, regressions, and feature engineering."
            },
            {
                "name": "Tony Stark",
                "email": "tony.stark@example.com",
                "phone": "555-3000-000",
                "skills": ["Python", "Docker", "Kubernetes", "AWS", "Git", "SQL"],
                "resume_text": "Tony Stark\nEmail: tony.stark@example.com\n\nSenior Systems Architect.\nI build engines that fly. Experienced in Python scripting, Docker containers, and Kubernetes orchestration. Cloud-native architecture utilizing AWS. Solid understanding of SQL and database engines. Expert Git branching models."
            },
            {
                "name": "Peter Parker",
                "email": "peter.parker@example.com",
                "phone": "555-987-6543",
                "skills": ["React", "JavaScript", "HTML", "CSS", "Git"],
                "resume_text": "Peter Parker\nEmail: peter.parker@example.com\n\nJunior Frontend Developer.\nPassionate developer building responsive web layouts. Knowledge of JavaScript and React. Good base in HTML, CSS structure, and version control via Git. Great photography skills as a side gig."
            },
            {
                "name": "Clark Kent",
                "email": "clark.kent@example.com",
                "phone": "555-888-9999",
                "skills": ["Java", "Spring Boot", "SQL", "Git", "Maven"],
                "resume_text": "Clark Kent\nEmail: clark.kent@example.com\n\nEnterprise Java Developer.\nBackend engineer focused on Spring Boot microservices, SQL databases (MySQL, Oracle), and build tooling like Maven or Gradle. Version control via Git. Reliable under pressure. Quick turnaround times."
            },
            {
                "name": "Selina Kyle",
                "email": "selina.kyle@example.com",
                "phone": "555-666-7777",
                "skills": ["Python", "React", "SQL", "Git"],
                "resume_text": "Selina Kyle\nEmail: selina.kyle@example.com\n\nFull-Stack Engineer.\nJack of all trades, master of integration. Python backend scripting combined with React frontend builds. Writes custom SQL queries. Version control using Git. Excellent at navigating complex legacy code systems."
            },
            {
                "name": "Diana Prince",
                "email": "diana.prince@example.com",
                "phone": "555-444-2222",
                "skills": ["Agile", "Scrum", "Jira"],
                "resume_text": "Diana Prince\nEmail: diana.prince@example.com\n\nIT Project Manager / Scrum Master.\nLed cross-functional teams in Agile software delivery. Expert in Scrum framework, Jira tracking, workflow automation, and stakeholder management. I do not write code, but I organize team pipelines."
            },
            {
                "name": "Wanda Maximoff",
                "email": "wanda.maximoff@example.com",
                "phone": "555-111-2222",
                "skills": ["JavaScript", "HTML", "CSS", "Vue"],
                "resume_text": "Wanda Maximoff\nEmail: wanda.maximoff@example.com\n\nWeb Designer & Developer.\nCreative designer building front-end user experiences. Skilled in Vue.js, vanilla JavaScript, CSS custom properties, and HTML semantic structuring. Looking to expand into React."
            },
            {
                "name": "Arthur Curry",
                "email": "arthur.curry@example.com",
                "phone": "555-999-8888",
                "skills": ["Python", "Git"],
                "resume_text": "Arthur Curry\nEmail: arthur.curry@example.com\n\nBioinformatics Scientist.\nAnalyzes aquatic datasets and sequencing data using Python scripts. Familiar with Git repositories. Not a web or API developer, but a heavy user of script automation."
            }
        ]
        
        db_candidates = []
        for cand_info in candidates_data:
            c = Candidate(
                name=cand_info["name"],
                email=cand_info["email"],
                phone=cand_info["phone"],
                resume_text=cand_info["resume_text"]
            )
            c.skills = cand_info["skills"]
            db.add(c)
            db_candidates.append(c)
            
        db.commit()
        for c in db_candidates:
            db.refresh(c)
            
        # 4. Create Applications and Pre-compute Match Scores
        print("Linking candidates to jobs (creating applications) and computing match scores...")
        
        # Mapping candidates to job lists
        # We link candidates based on relevance to show full range of Kanban boards and Match scores
        app_links = [
            # Job 1 (Python Backend Developer)
            (job1.id, db_candidates[0].id, "SOURCED", "Strong candidate, fits backend stack perfectly."),       # Alex (100% fit)
            (job1.id, db_candidates[3].id, "SCREENED", "Senior systems guy, has Docker/SQL but no FastAPI."),   # Tony (Good fit)
            (job1.id, db_candidates[5].id, "INTERVIEW", "Java dev trying to pivot or adapt to Python."),         # Clark (Partial fit)
            (job1.id, db_candidates[6].id, "OFFER", "Capable fullstack developer, knows Python & SQL."),         # Selina (Good fit)
            (job1.id, db_candidates[9].id, "REJECTED", "Bioinformatics background, lack of API/FastAPI experience."), # Arthur (Low fit)
            (job1.id, db_candidates[7].id, "SOURCED", "Project manager, no actual coding experience."),          # Diana (0% code fit)
            
            # Job 2 (Frontend React Engineer)
            (job2.id, db_candidates[1].id, "INTERVIEW", "Excellent React candidate, matches CSS/TS skills."),    # Sarah (100% fit)
            (job2.id, db_candidates[4].id, "SOURCED", "Junior dev with React knowledge, needs mentoring."),      # Peter (Partial fit)
            (job2.id, db_candidates[8].id, "SCREENED", "Vue developer with solid JS foundation."),                # Wanda (Partial fit)
            (job2.id, db_candidates[6].id, "SOURCED", "Selina has React listed on her resume."),                  # Selina (Good fit)
            
            # Job 3 (Data Scientist / ML Engineer)
            (job3.id, db_candidates[2].id, "HIRED", "Outstanding PhD candidate, data stack matches perfectly."), # Bruce (100% fit)
            (job3.id, db_candidates[0].id, "SOURCED", "Python backend dev with no specific ML background.")       # Alex (Partial/Low fit)
        ]
        
        for job_id, cand_id, stage, notes in app_links:
            app = Application(
                job_id=job_id,
                candidate_id=cand_id,
                stage=stage,
                notes=notes
            )
            
            # Compute match score dynamically on the spot
            cand_record = next(c for c in db_candidates if c.id == cand_id)
            job_record = next(j for j in [job1, job2, job3] if j.id == job_id)
            
            score, _ = compute_similarity_and_missing_skills(
                resume_text=cand_record.resume_text,
                job_description=job_record.description,
                required_skills=job_record.required_skills
            )
            
            app.match_score = score
            db.add(app)
            
        db.commit()
        print("Database successfully seeded with realistic sample data!")
        
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
