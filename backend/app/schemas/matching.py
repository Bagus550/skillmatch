from __future__ import annotations

from pydantic import BaseModel, Field


class MatchingQuery(BaseModel):
    """Input for Candidate-to-Job matching submitted by the frontend."""
    skills: list[str] = Field(default=[], description="Skill names from candidate profile")
    position: str = Field(default="", description="Current or target position title")
    experience: str = Field(default="", description="Free-text experience summary")
    location: str = Field(default="", description="Candidate location")
    education: str = Field(default="", description="Education summary")
    top_k: int = Field(default=10, ge=1, le=50)


class RequirementQuery(BaseModel):
    """Input for Job-to-Candidate reverse matching."""
    title: str
    description: str = ""
    skills: list[str] = []
    experience: str = ""
    education: str = ""
    location: str = ""
    top_k: int = Field(default=10, ge=1, le=50)


class FieldScores(BaseModel):
    skills: float
    position: float
    experience: float
    location: float


class JobMatchResult(BaseModel):
    job_id: int
    title: str
    company_name: str | None
    location: str | None
    type_of_work: str | None
    industry_cluster: str | None
    score_total: float
    field_scores: FieldScores
    matched_skills: list[str]
    missing_skills: list[str]
    latency_ms: float | None = None


class CandidateMatchResult(BaseModel):
    candidate_id: int
    full_name: str | None
    current_position: str | None
    location: str | None
    score_total: float
    field_scores: FieldScores
    matched_skills: list[str]
    missing_skills: list[str]
    latency_ms: float | None = None
