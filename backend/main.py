"""HireSense AI API. Run with: python main.py"""

import io

import uvicorn
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

import config
from schemas import AssessmentRequest, AssessmentResponse, HealthResponse, ResumeResponse, Skill
from services.assessment import ModelUnavailableError, assess, model_status
from services.pdf import UnreadablePdfError, extract_text
from services.profile import read_profile
from services.skills import load_skills

app = FastAPI(
    title="HireSense AI API",
    description="Resume screening against a job description",
    version="2.0.0",
)

# Any local port, because Next.js moves to 3001 when 3000 is taken.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Plain "def" endpoints run in worker threads, so slow work does not block other requests.


@app.get("/api/health", response_model=HealthResponse)
def health_check():
    online, ready = model_status()
    return HealthResponse(
        status="ok", ollama_online=online, model_ready=ready, model=config.OLLAMA_MODEL
    )


@app.get("/api/skills", response_model=list[Skill])
def list_skills():
    # Read on each request, so edits to the file show up on the next page load.
    skills = load_skills(config.SKILLS_FILE)
    return [Skill(name=name, spellings=spellings) for name, spellings in skills.items()]


@app.post("/api/resumes", response_model=ResumeResponse)
def read_resume(resume: UploadFile = File(...)):
    """Extract the text and contact details. The PDF is never written to disk by the app."""
    filename = resume.filename or ""
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported.")

    limit = config.MAX_UPLOAD_MB * 1024 * 1024
    content = resume.file.read(limit + 1)
    if len(content) > limit:
        raise HTTPException(413, f"The PDF is larger than {config.MAX_UPLOAD_MB} MB.")

    try:
        text = extract_text(io.BytesIO(content))
    except UnreadablePdfError as exc:
        raise HTTPException(
            400, "This PDF could not be opened. It may be damaged or password-protected."
        ) from exc
    if not text:
        raise HTTPException(
            400, "No text was found in this PDF. Scanned images are not supported."
        )

    profile = read_profile(text, filename)
    return ResumeResponse(
        filename=filename,
        name=profile.name,
        email=profile.email,
        phone=profile.phone,
        years=profile.years,
        text=text,
    )


@app.post("/api/assess", response_model=AssessmentResponse)
def assess_candidate(request: AssessmentRequest):
    """Write an AI report. Needs Ollama and the configured model."""
    try:
        result = assess(
            request.resume_text,
            request.job_description,
            request.matched_skills,
            request.missing_skills,
        )
    except ModelUnavailableError as exc:
        raise HTTPException(503, str(exc)) from exc
    return AssessmentResponse(score=result.score, category=result.category, report=result.report)


if __name__ == "__main__":
    uvicorn.run("main:app", host=config.HOST, port=config.PORT, reload=True)
