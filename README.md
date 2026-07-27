# TalentFlow — AI-Powered Mini Applicant Tracking System (ATS)

TalentFlow is a production-quality, lightweight Applicant Tracking System (ATS) modeled after Recruit CRM, featuring a FastAPI backend, a React (Vite) + Tailwind CSS frontend, and an AI-powered resume matching engine (TF-IDF + Cosine Similarity) written from scratch in pure Python.

---

## 🚀 Quick Start (Docker Compose)

The easiest way to run the entire stack (backend + frontend) is using Docker Compose:

```bash
# Build and launch both containers
docker-compose up --build
```
Once launched:
* **Frontend Dashboard**: [http://localhost:5173](http://localhost:5173)
* **Backend Swagger API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🛠️ Local Setup (Manual Running)

If you prefer to run the backend and frontend separately on your local machine:

### 1. Backend Setup (FastAPI)

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   # Windows
   python -m venv .venv
   .venv\Scripts\activate

   # macOS/Linux
   python3 -m venv .venv
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Seed the database with 3 sample jobs and 10 realistic candidates:
   ```bash
   python seed.py
   ```
5. Start the backend development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend will be available at `http://localhost:8000`.

### 2. Frontend Setup (React + Vite)

1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm packages (resolving peer dependency trees for React 19):
   ```bash
   npm install --legacy-peer-deps
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`. Log in with:
   * **Email**: `recruiter@talentflow.com`
   * **Password**: `password123`

---

## 🧠 How the AI Matching Works (Plain English)

The core matching engine compares a candidate's resume text against a Job Description (JD) using two standard Natural Language Processing (NLP) techniques: **TF-IDF** and **Cosine Similarity**.

### 1. Tokenization & Stopword Filtering
First, both the job description and the resume are cleaned. Punctuation is stripped, and words are converted to lowercase. Standard grammatical filler words called **stopwords** (e.g., *the*, *and*, *is*, *at*) are removed because they contain no relevant skills or context.

### 2. TF-IDF (Term Frequency-Inverse Document Frequency)
TF-IDF calculates a mathematical weight for each remaining word in the document:
* **Term Frequency (TF)**: How often a word appears in a specific document. If "Python" appears 5 times in a resume, it's weighted higher.
* **Inverse Document Frequency (IDF)**: How common or rare a word is across all documents. If the word "developer" appears in every resume, its weight is reduced. If the word "FastAPI" appears in only one resume, its weight is boosted because it is unique and highly descriptive.

This creates a high-dimensional vector for both the candidate and the job description, representing the numerical importance of each skill keyword.

### 3. Cosine Similarity (Fit Percentage)
Instead of counting how many keywords match directly, we measure the **angle** between the candidate's vector and the job's vector. 
* A cosine similarity of `1.0` (100%) means the vectors point in the exact same direction (perfect alignment of skills).
* A cosine similarity of `0.0` (0%) means there is no keyword overlap.

**Why Cosine Similarity?** Because it is **length-invariant**. It measures the *direction* rather than the size of the vectors. This prevents a candidate from scoring 100% simply by copy-pasting a dictionary or writing a 20-page resume (which would inflate term counts but expand vector magnitude).

---

## 🎙️ Interview Defense: Defensible SaaS Architecture Decisions

As an entry-level Java/Python/AI-ML engineer, you should be prepared to defend your code and architecture choices in technical interviews. Below are key questions interviewers may ask about TalentFlow:

### Q1: Why did you write TF-IDF and Cosine Similarity from scratch instead of using `scikit-learn` or `numpy`?
* **Production Reason**: Standard Python machine learning packages (`scikit-learn`, `numpy`) rely heavily on compiled C-extensions. On newer environments (like Python 3.14 on Windows), pre-compiled binary wheels are often unavailable, forcing slow compilation from source which fails if MSVC/GCC linkers are misconfigured.
* **Under-the-Hood Understanding**: Writing these algorithms in pure Python demonstrates a ground-up mathematical understanding of vector space models, tokenization, term-frequency weights, and dot product calculations, rather than just importing libraries. It makes the engine lightweight, fast, and instantly runnable on any platform without compiling binary files.

### Q2: How does this simple AI matching engine defend against "Keyword Stuffing" (candidates hiding matching skills in white text to game the ATS)?
* **Vulnerability**: Keyword-matching engines (including standard TF-IDF) can be tricked if a candidate appends a list of required skills to their resume in 1pt white font.
* **Defensive Solutions**:
  1. **Out-of-Vocabulary Filtering**: We can strip words from the resume that do not appear in a standard dictionary or predefined skills corpus.
  2. **PDF Parser Checks**: Inspect text coordinates and colors during parsing (using tools like `pdfplumber`) to flag text that matches the background color or is suspiciously small.
  3. **Semantic Embeddings**: In a production system, we would replace TF-IDF with dense semantic vectors (using `SentenceTransformers` or `Gemini Embeddings`). These models analyze the semantic context of sentences, so disjointed lists of stuffed keywords will yield low alignment compared to structured, coherent experience sentences.

### Q3: Why did you use SQLite by default but design it with PostgreSQL compatibility?
* **Development Velocity**: SQLite requires no installation, is file-backed, and is ideal for quick local running, testing, and demonstration.
* **Production Portability**: By using SQLAlchemy ORM, we abstract the database dialect. To swap to PostgreSQL in production, we simply set the `DATABASE_URL` environment variable. The code avoids SQLite-specific syntax (like storing array columns directly, which we serialize as comma-separated text) to ensure seamless migrations.

### Q4: Why did you implement JWT-based stateless authentication instead of session cookies?
* **Scalability**: JWT (JSON Web Tokens) are stateless. The server verifies the token signature using the secret key without querying the database on every request, which is crucial for high-concurrency SaaS platforms.
* **Cross-Domain/API-First**: JWTs are easily stored in local storage and attached to HTTP headers, enabling seamless communication across separate domains (FastAPI backend on port 8000, React frontend on port 5173) and supporting mobile or third-party API integrations out-of-the-box.

---

## 🔌 API Endpoints Summary

All routes (except `/auth/register` and `/auth/login`) require a Bearer token in the `Authorization` header.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register a new recruiter account |
| `POST` | `/auth/login` | Log in and receive JWT access token |
| `GET` | `/jobs` | Retrieve all jobs created by recruiter |
| `POST` | `/jobs` | Create a new job description |
| `GET` | `/jobs/{id}/ranked-candidates` | Get candidates ranked by AI match score |
| `POST` | `/candidates/upload-resume` | Upload PDF/TXT, parses and returns profile details |
| `POST` | `/candidates` | Create a candidate manually |
| `PATCH` | `/candidates/{id}` | Update candidate details (name, email, phone, skills, resume text) |
| `DELETE` | `/candidates/{id}` | Delete a candidate (cascades and deletes applications) |
| `GET` | `/applications?job_id={id}` | Get applications grouped by stage (Kanban format) |
| `PATCH` | `/applications/{id}/stage` | Update application stage |
| `POST` | `/applications/{id}/compute-match` | Compute TF-IDF match score and missing skills |

### Example Curl Requests

#### 1. Register User
```bash
curl -X POST "http://localhost:8000/auth/register" \
     -H "Content-Type: application/json" \
     -d '{"email": "recruiter@talentflow.com", "name": "Alice Recruiter", "password": "password123"}'
```

#### 2. Log In (Get Token)
```bash
curl -X POST "http://localhost:8000/auth/login" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "username=recruiter@talentflow.com&password=password123"
```

#### 3. Upload Resume File
```bash
curl -X POST "http://localhost:8000/candidates/upload-resume" \
     -H "Authorization: Bearer <JWT_ACCESS_TOKEN>" \
     -H "Content-Type: multipart/form-data" \
     -F "file=@/path/to/resume.pdf"
```

#### 4. Trigger AI Match for Application
```bash
curl -X POST "http://localhost:8000/applications/1/compute-match" \
     -H "Authorization: Bearer <JWT_ACCESS_TOKEN>"
```

---

## ⚠️ Known Limitations

1. **Symmetric JWT Signing**: We use HS256 (symmetric key) for simplicity in this local ATS setup. In a production enterprise SaaS environment, RS256 (asymmetric key) would be preferred to separate signing (Auth service) from token verification (API Gateway/Microservices).
2. **Stateless JWT Blacklisting**: Currently, there is no token revocation mechanism. For high-security applications, a Redis-backed blacklist should be introduced to revoke compromised or logged-out JWTs before their TTL expires.
3. **In-Memory PDF Parsing**: Resume parsing is executed synchronously within the FastAPI request cycle. In a production-grade system, uploads would be sent to cloud storage (S3/GCS) via signed URLs, and parsing would run asynchronously via background workers (e.g., Celery + Redis).
4. **Lexical Matching Limitation**: The custom TF-IDF search matches literal tokens (lexical match). It does not capture semantic similarity (e.g., mapping "ML" to "Machine Learning" or "JS" to "JavaScript" unless specified in the required skills taxonomy). Introducing Dense Vector Embeddings (like Sentence-BERT or Gemini embeddings) would enable true semantic matching.

---

## 🛠️ Git Repository Initialization

To initialize this repository locally and make the first commit, run the following commands:

```bash
# Initialize git repository
git init

# Add all files to staging (respecting .gitignore)
git add .

# Create the initial commit
git commit -m "Initial commit: Complete TalentFlow AI-powered ATS with Candidate Edit and Delete features"
```
