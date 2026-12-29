"""
Matching service — bridges the FastAPI layer and the MatchingEngine.

Responsibilities
----------------
- Build CandidateDoc / JobDoc from database models.
- Obtain a fitted MatchingEngine (lazy-fitted on first request, refitted on demand).
- Delegate to engine.rank_jobs() or engine.rank_candidates().
- Convert MatchResult → response schema.
"""

from __future__ import annotations

import logging
from functools import lru_cache

from sqlalchemy.orm import Session

from app.engine.scoring.matcher import CandidateDoc, JobDoc, MatchingEngine
from app.engine.preprocessing.cleaner import clean, clean_skills_text
from app.repositories.job_repo import get_active_jobs, get_job_by_id
from app.repositories.candidate_repo import get_all_candidates, get_candidate_by_id
from app.schemas.matching import MatchingQuery, RequirementQuery, JobMatchResult, CandidateMatchResult, FieldScores

logger = logging.getLogger(__name__)

# Global engine instance — fitted lazily on first use
_engine: MatchingEngine | None = None
_fitted_job_ids: set[int] = set()


def _get_or_fit_engine(db: Session) -> MatchingEngine:
    global _engine, _fitted_job_ids
    active_jobs = get_active_jobs(db)
    current_ids = {j.id for j in active_jobs}

    if _engine is None or current_ids != _fitted_job_ids:
        logger.info("Fitting MatchingEngine on %d active jobs", len(active_jobs))
        job_docs = [_job_model_to_doc(j) for j in active_jobs]
        _engine = MatchingEngine()
        _engine.fit(job_docs)
        _fitted_job_ids = current_ids

    return _engine


def invalidate_engine() -> None:
    """Force refit on next request (call after bulk job import)."""
    global _engine, _fitted_job_ids
    _engine = None
    _fitted_job_ids = set()


# ---------------------------------------------------------------------------
# Model → Doc converters
# ---------------------------------------------------------------------------

def _job_model_to_doc(job) -> JobDoc:
    """Convert a JobVacancy ORM model to a JobDoc for the engine."""
    required_skills = [s.skill_name for s in job.required_skills] if job.required_skills else []
    skills_text = " ".join(required_skills)
    # Also append skills mentioned in the requirement_raw field
    if job.requirement_raw:
        skills_text = skills_text + " " + job.requirement_raw

    exp_text = ""
    if job.requirement_raw:
        exp_text += job.requirement_raw + " "
    if job.description_raw:
        exp_text += job.description_raw

    return JobDoc(
        id=job.id,
        title=job.title or "",
        company_name=job.company.name if job.company else "",
        location=job.location or "",
        type_of_work=job.type_of_work or "",
        industry_cluster=job.industry_cluster or "",
        skills_text=skills_text.strip(),
        position_text=job.title or "",
        experience_text=exp_text.strip(),
        location_text=job.location or "",
        is_active=job.is_active,
        required_skills=required_skills,
    )


def _candidate_model_to_doc(candidate) -> CandidateDoc:
    """Convert a CandidateProfile ORM model to a CandidateDoc."""
    skills_text = " ".join(s.skill_name for s in candidate.skills) if candidate.skills else ""
    exp_text = " ".join(
        f"{e.title or ''} {e.company or ''} {e.description or ''}"
        for e in candidate.experiences
    ).strip() if candidate.experiences else ""
    edu_text = " ".join(
        f"{e.degree or ''} {e.major or ''} {e.institution or ''}"
        for e in candidate.educations
    ).strip() if candidate.educations else ""

    return CandidateDoc(
        id=candidate.id,
        skills_text=skills_text,
        position_text=candidate.current_position or "",
        experience_text=(exp_text + " " + edu_text).strip(),
        location_text=candidate.location or "",
    )


def _query_to_candidate_doc(query: MatchingQuery) -> CandidateDoc:
    """Build a CandidateDoc directly from a MatchingQuery (stateless path)."""
    return CandidateDoc(
        id=-1,
        skills_text=" ".join(query.skills),
        position_text=query.position,
        experience_text=query.experience + " " + query.education,
        location_text=query.location,
    )


def _requirement_to_job_doc(query: RequirementQuery) -> JobDoc:
    """Build a JobDoc from a RequirementQuery (Company Mode, stateless)."""
    return JobDoc(
        id=-1,
        title=query.title,
        location=query.location,
        skills_text=" ".join(query.skills),
        position_text=query.title,
        experience_text=query.experience + " " + query.education + " " + query.description,
        location_text=query.location,
        is_active=True,
        required_skills=query.skills,
    )


# ---------------------------------------------------------------------------
# Public service functions
# ---------------------------------------------------------------------------

def candidate_to_job_match(query: MatchingQuery, db: Session) -> list[JobMatchResult]:
    """Stateless Candidate-to-Job: no login needed, profile from request body."""
    active_jobs = get_active_jobs(db)
    if not active_jobs:
        return []

    engine = _get_or_fit_engine(db)
    cand_doc = _query_to_candidate_doc(query)
    job_docs = [_job_model_to_doc(j) for j in active_jobs]

    results = engine.rank_jobs(cand_doc, job_docs, top_k=query.top_k)

    return [
        JobMatchResult(
            job_id=r.job_id,
            title=r.title,
            company_name=r.company_name or None,
            location=r.location or None,
            type_of_work=r.type_of_work or None,
            industry_cluster=r.industry_cluster or None,
            score_total=r.score_total,
            field_scores=FieldScores(
                skills=r.field_scores.skills,
                position=r.field_scores.position,
                experience=r.field_scores.experience,
                location=r.field_scores.location,
            ),
            matched_skills=r.matched_skills,
            missing_skills=r.missing_skills,
            latency_ms=r.latency_ms,
        )
        for r in results
    ]


def job_to_candidate_match(job_id: int, top_k: int, db: Session) -> list[CandidateMatchResult]:
    """Job-to-Candidate: recommend candidates for a given active job."""
    job = get_job_by_id(db, job_id)
    if job is None or not job.is_active:
        return []

    engine = _get_or_fit_engine(db)
    job_doc = _job_model_to_doc(job)

    all_candidates = get_all_candidates(db)
    cand_docs = [_candidate_model_to_doc(c) for c in all_candidates]

    results = engine.rank_candidates(job_doc, cand_docs, top_k=top_k)

    # Map id back to model for display fields
    id_map = {c.id: c for c in all_candidates}

    return [
        CandidateMatchResult(
            candidate_id=r.candidate_id,
            full_name=id_map[r.candidate_id].full_name if r.candidate_id in id_map else None,
            current_position=id_map[r.candidate_id].current_position if r.candidate_id in id_map else None,
            location=id_map[r.candidate_id].location if r.candidate_id in id_map else None,
            score_total=r.score_total,
            field_scores=FieldScores(
                skills=r.field_scores.skills,
                position=r.field_scores.position,
                experience=r.field_scores.experience,
                location=r.field_scores.location,
            ),
            matched_skills=r.matched_skills,
            missing_skills=r.missing_skills,
            latency_ms=r.latency_ms,
        )
        for r in results
    ]


def requirement_to_candidate_match(query: RequirementQuery, db: Session) -> list[CandidateMatchResult]:
    """Stateless Job-to-Candidate: profile from request body (Company Mode)."""
    engine = _get_or_fit_engine(db)
    job_doc = _requirement_to_job_doc(query)

    all_candidates = get_all_candidates(db)
    cand_docs = [_candidate_model_to_doc(c) for c in all_candidates]

    results = engine.rank_candidates(job_doc, cand_docs, top_k=query.top_k)
    id_map = {c.id: c for c in all_candidates}

    return [
        CandidateMatchResult(
            candidate_id=r.candidate_id,
            full_name=id_map[r.candidate_id].full_name if r.candidate_id in id_map else None,
            current_position=id_map[r.candidate_id].current_position if r.candidate_id in id_map else None,
            location=id_map[r.candidate_id].location if r.candidate_id in id_map else None,
            score_total=r.score_total,
            field_scores=FieldScores(
                skills=r.field_scores.skills,
                position=r.field_scores.position,
                experience=r.field_scores.experience,
                location=r.field_scores.location,
            ),
            matched_skills=r.matched_skills,
            missing_skills=r.missing_skills,
            latency_ms=r.latency_ms,
        )
        for r in results
    ]
