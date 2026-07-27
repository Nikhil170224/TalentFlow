import pytest
from app.services.matcher import _tokenize, verify_skill_match, compute_similarity_and_missing_skills

def test_tokenize_lowercase_and_stopwords():
    text = "FastAPI is a modern web framework for Python."
    tokens = _tokenize(text)
    # Stopwords like 'is', 'a', 'for' should be removed.
    # 'fastapi', 'modern', 'web', 'framework', 'python' should remain.
    assert "fastapi" in tokens
    assert "python" in tokens
    assert "is" not in tokens
    assert "for" not in tokens

def test_tokenize_special_characters():
    text = "Developing in C++ and .NET on AWS."
    tokens = _tokenize(text)
    assert "c++" in tokens
    assert "aws" in tokens

def test_verify_skill_match():
    resume = "Candidate has experience with Python, React, and C++ programming."
    
    # Positive matches
    assert verify_skill_match("Python", resume) is True
    assert verify_skill_match("python", resume) is True
    assert verify_skill_match("React", resume) is True
    assert verify_skill_match("C++", resume) is True
    
    # Negative matches
    assert verify_skill_match("FastAPI", resume) is False
    assert verify_skill_match("Java", resume) is False  # Java is a substring of JavaScript, test word boundary
    
    # Substring boundary check
    resume_with_js = "Candidate has JavaScript skills."
    assert verify_skill_match("Java", resume_with_js) is False
    assert verify_skill_match("JavaScript", resume_with_js) is True

def test_compute_similarity_identical():
    jd = "Python FastAPI Backend Developer with SQL skills."
    resume = "Python FastAPI Backend Developer with SQL skills."
    skills = ["Python", "FastAPI", "SQL"]
    
    score, missing = compute_similarity_and_missing_skills(resume, jd, skills)
    # Identical documents should yield 100% or close to 100% similarity (accounting for skill boosting on JD side)
    assert score > 90.0
    assert len(missing) == 0

def test_compute_similarity_unrelated():
    jd = "Frontend React Engineer TypeScript Tailwind CSS"
    resume = "Accountant with excel and bookkeeping expertise finance budgeting"
    skills = ["React", "TypeScript"]
    
    score, missing = compute_similarity_and_missing_skills(resume, jd, skills)
    # Unrelated documents should yield 0.0 or extremely low similarity
    assert score < 5.0
    assert "React" in missing
    assert "TypeScript" in missing

def test_compute_similarity_missing_skills():
    jd = "Data Scientist with Python and Machine Learning expertise."
    resume = "Data Analyst working with Python and Pandas dataframes."
    skills = ["Python", "Machine Learning", "Pandas"]
    
    score, missing = compute_similarity_and_missing_skills(resume, jd, skills)
    # Python and Pandas are in resume, Machine Learning is missing
    assert "Machine Learning" in missing
    assert "Python" not in missing
    assert "Pandas" not in missing
    assert 0.0 < score < 100.0
