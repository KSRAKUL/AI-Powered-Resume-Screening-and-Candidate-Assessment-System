"""API request and response models."""

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    ollama_online: bool
    model_ready: bool
    model: str


class Skill(BaseModel):
    name: str
    spellings: list[str]


class ResumeResponse(BaseModel):
    filename: str
    name: str
    email: str | None
    phone: str | None
    years: int | None
    text: str


class AssessmentRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=100_000)
    job_description: str = Field(min_length=1, max_length=50_000)
    matched_skills: list[str] = []
    missing_skills: list[str] = []


class AssessmentResponse(BaseModel):
    score: float | None
    category: str | None
    report: str
