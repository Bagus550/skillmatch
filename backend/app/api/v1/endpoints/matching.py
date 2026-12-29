"""Two-sided matching endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.schemas.matching import MatchingQuery, RequirementQuery, JobMatchResult, CandidateMatchResult
from app.services import matching_service

router = APIRouter(prefix="/matching", tags=["matching"])


@router.post("/candidate/jobs", response_model=list[JobMatchResult])
def match_candidate_to_jobs(
    query: MatchingQuery,
    db: Session = Depends(get_db),
):
    """
    Stateless Candidate-to-Job matching.

    Submit a candidate profile and receive ranked active job recommendations
    with per-field scores, matched skills, and skill gap.
    """
    results = matching_service.candidate_to_job_match(query, db)
    return results


@router.get("/jobs/{job_id}/candidates", response_model=list[CandidateMatchResult])
def match_job_to_candidates(
    job_id: int,
    top_k: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """
    Job-to-Candidate matching.

    Given an active job id, return ranked candidates.
    Only returns results if the job exists and is active.
    """
    results = matching_service.job_to_candidate_match(job_id, top_k=top_k, db=db)
    if results is None:
        raise HTTPException(status_code=404, detail="Job not found or not active.")
    return results


@router.post("/requirement/candidates", response_model=list[CandidateMatchResult])
def match_requirement_to_candidates(
    query: RequirementQuery,
    db: Session = Depends(get_db),
):
    """
    Stateless Job-to-Candidate (Company Mode).

    Submit a job requirement without creating a vacancy record and receive
    ranked candidate recommendations.
    """
    results = matching_service.requirement_to_candidate_match(query, db)
    return results
