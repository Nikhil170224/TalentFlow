import re
import io
import math
import pdfplumber
from typing import List, Dict, Tuple, Optional

# INTERVIEW DEFENSE NOTE: Common Industry Skills List
# Hardcoded dictionary acts as a lookup dictionary to perform keyword extraction.
# In a large-scale system, this would be backed by a Knowledge Graph (like ESCO or O*NET)
# or a custom Named Entity Recognition (NER) model trained on resume datasets.
COMMON_SKILLS = [
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "golang", "ruby", "php", "swift", "kotlin", "rust",
    "fastapi", "django", "flask", "spring boot", "spring", "express", "nest.js", "next.js", "react", "angular", "vue",
    "node.js", "node", "sql", "postgresql", "mysql", "sqlite", "mongodb", "redis", "elasticsearch", "cassandra",
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "git", "ci/cd", "jenkins", "github actions",
    "html", "css", "tailwind", "bootstrap", "scikit-learn", "tensorflow", "pytorch", "keras", "pandas", "numpy",
    "matplotlib", "seaborn", "nltk", "spacy", "bert", "gpt", "llm", "nlp", "machine learning", "deep learning",
    "data science", "rest api", "graphql", "microservices", "agile", "scrum", "jira", "junit", "pytest", "maven", "gradle"
]

# Standard list of English stopwords to filter out noise tokens in pure-python TF-IDF
STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "cant", "cannot", "could",
    "couldnt", "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during", "each", "few", "for", "from",
    "further", "had", "hadnt", "has", "hasnt", "have", "havent", "having", "he", "hed", "hell", "hes", "her", "here",
    "heres", "hers", "herself", "him", "himself", "his", "how", "hows", "i", "id", "ill", "im", "ive", "if", "in",
    "into", "is", "isnt", "it", "its", "itself", "lets", "me", "more", "most", "mustnt", "my", "myself", "no", "nor",
    "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own",
    "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such", "than", "that", "thats",
    "the", "their", "theirs", "them", "themselves", "then", "there", "theres", "these", "they", "theyd", "theyll",
    "theyre", "theyve", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "wasnt", "we",
    "wed", "well", "were", "weve", "werent", "what", "whats", "when", "whens", "where", "wheres", "which", "while",
    "who", "whos", "whom", "why", "whys", "with", "wont", "would", "wouldnt", "you", "youd", "youll", "youre", "youve",
    "your", "yours", "yourself", "yourselves"
}

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts raw text from a PDF file using pdfplumber.
    """
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        raise ValueError(f"Failed to parse PDF resume: {str(e)}")
    return text.strip()

def parse_resume_text(text: str) -> Dict[str, any]:
    """
    Extracts name, email, phone, and skills from raw resume text using heuristics and regex.
    """
    # 1. Extract Email
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    emails = re.findall(email_pattern, text)
    email = emails[0] if emails else None

    # 2. Extract Phone
    # Captures various formats like: +1 (555) 019-2834, 555-123-4567, +91 9876543210
    phone_pattern = r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    phones = re.findall(phone_pattern, text)
    phone = phones[0] if phones else None

    # 3. Extract Name
    name = None
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    for line in lines[:5]:
        # Skip if contains email/phone/address keywords
        if email and email in line:
            continue
        if phone and any(char in line for char in phone if char.isdigit()):
            continue
        if any(keyword in line.lower() for keyword in ["resume", "cv", "curriculum", "page", "phone", "email"]):
            continue
        # Standard name is usually 2-4 words, starts with capital letters
        words = line.split()
        if 1 <= len(words) <= 4 and all(w[0].isupper() for w in words if w.isalpha()):
            name = line
            break
            
    # Fallback if no clean line found
    if not name:
        if email:
            username = email.split("@")[0]
            name = " ".join(w.capitalize() for w in re.split(r'[-._]', username))
        else:
            name = "Unknown Candidate"

    # 4. Extract Skills
    extracted_skills = []
    text_lower = text.lower()
    for skill in COMMON_SKILLS:
        if re.search(r'\+', skill):
            pattern = rf'\b{re.escape(skill)}'
        else:
            pattern = rf'\b{re.escape(skill)}\b'
            
        if re.search(pattern, text_lower):
            extracted_skills.append(skill)
            
    extracted_skills = sorted(list(set(extracted_skills)))

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": extracted_skills,
        "resume_text": text
    }

def verify_skill_match(skill: str, text: str) -> bool:
    """
    Checks if a job requirement skill matches in the resume text case-insensitively.
    """
    text_lower = text.lower()
    skill_lower = skill.lower()
    if re.search(r'\+', skill_lower):
        pattern = rf'\b{re.escape(skill_lower)}'
    else:
        pattern = rf'\b{re.escape(skill_lower)}\b'
    return bool(re.search(pattern, text_lower))

def _tokenize(text: str) -> List[str]:
    """
    Tokenizes text, filters out non-alphanumeric tokens, and removes standard stopwords.
    """
    # Replace non-alphanumeric/non-space with empty string (keeping + for skills like C++)
    text_clean = re.sub(r'[^a-zA-Z0-9\s\+]', '', text.lower())
    tokens = text_clean.split()
    return [t for t in tokens if t not in STOPWORDS and len(t) > 1]

def compute_similarity_and_missing_skills(
    resume_text: str, 
    job_description: str, 
    required_skills: List[str]
) -> Tuple[float, List[str]]:
    """
    Computes TF-IDF cosine similarity score and extracts missing required skills in pure Python.
    
    INTERVIEW DEFENSE NOTE (TF-IDF + Cosine Similarity from scratch):
    1. Implementing TF-IDF and Cosine Similarity from scratch avoids compiled binary installation 
       failures (e.g. scikit-learn / NumPy wheel issues in new Python versions like 3.14 on Windows)
       and shows the interviewer a robust command of the underlying mathematical concepts.
    2. Term Frequency (TF): tf(t, d) = count(t, d) / total_tokens_in_d
    3. Inverse Document Frequency (IDF): idf(t, D) = ln((1 + N) / (1 + df(t))) + 1
       This follows the standard scikit-learn formula to ensure exact equivalence.
    4. Cosine Similarity: dot_product(v1, v2) / (norm(v1) * norm(v2))
       This captures the cosine of the angle between documents, ensuring length-invariance
       (preventing candidates from scoring highly just by having long resumes).
    """
    # Clean inputs
    resume_clean = resume_text.strip()
    job_clean = f"{job_description} {' '.join(required_skills)}"

    # Tokenize
    resume_tokens = _tokenize(resume_clean)
    job_tokens = _tokenize(job_clean)

    if not resume_tokens or not job_tokens:
        return 0.0, required_skills

    # Create vocabulary
    vocabulary = set(resume_tokens + job_tokens)
    
    # Calculate Term Frequencies (TF)
    tf_job = {}
    tf_resume = {}
    for term in vocabulary:
        tf_job[term] = job_tokens.count(term) / len(job_tokens)
        tf_resume[term] = resume_tokens.count(term) / len(resume_tokens)

    # Calculate Document Frequencies (DF) and Inverse Document Frequencies (IDF)
    # Total documents N = 2 (job description and candidate resume)
    N = 2
    idf = {}
    for term in vocabulary:
        df_t = 0
        if term in job_tokens:
            df_t += 1
        if term in resume_tokens:
            df_t += 1
            
        # scikit-learn standard formula: ln((1 + N) / (1 + df_t)) + 1
        idf[term] = math.log((1 + N) / (1 + df_t)) + 1.0

    # Calculate TF-IDF vectors
    tfidf_job = {}
    tfidf_resume = {}
    for term in vocabulary:
        tfidf_job[term] = tf_job[term] * idf[term]
        tfidf_resume[term] = tf_resume[term] * idf[term]

    # Calculate Dot Product and Norms for Cosine Similarity
    dot_product = sum(tfidf_job[term] * tfidf_resume[term] for term in vocabulary)
    
    sum_job_sq = sum(tfidf_job[term] ** 2 for term in vocabulary)
    sum_resume_sq = sum(tfidf_resume[term] ** 2 for term in vocabulary)
    
    norm_job = math.sqrt(sum_job_sq)
    norm_resume = math.sqrt(sum_resume_sq)

    if norm_job == 0 or norm_resume == 0:
        match_score = 0.0
    else:
        similarity = dot_product / (norm_job * norm_resume)
        match_score = round(float(similarity) * 100, 2)

    # Extract missing skills
    missing_skills = []
    for skill in required_skills:
        if not verify_skill_match(skill, resume_clean):
            missing_skills.append(skill)

    return match_score, missing_skills
