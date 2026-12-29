"""Job vacancy endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.repositories.job_repo import get_all_jobs, get_job_by_id
from app.schemas.job import JobOut, JobListItem

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("", response_model=list[JobListItem])
def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    industry: str | None = Query(None),
    location: str | None = Query(None),
    db: Session = Depends(get_db),
):
    jobs = get_all_jobs(db, skip=skip, limit=limit)
    if industry:
        jobs = [j for j in jobs if j.industry_cluster and industry.lower() in j.industry_cluster.lower()]
    if location:
        jobs = [j for j in jobs if j.location and location.lower() in j.location.lower()]
    return jobs


@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = get_job_by_id(db, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job
