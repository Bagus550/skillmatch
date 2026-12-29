"""Job vacancy repository — database access layer."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.job import JobVacancy, JobRequiredSkill


def get_active_jobs(db: Session) -> list[JobVacancy]:
    """Return all active job vacancies."""
    return list(db.scalars(select(JobVacancy).where(JobVacancy.is_active == True)))  # noqa: E712


def get_job_by_id(db: Session, job_id: int) -> JobVacancy | None:
    return db.get(JobVacancy, job_id)


def get_all_jobs(db: Session, skip: int = 0, limit: int = 100) -> list[JobVacancy]:
    return list(db.scalars(select(JobVacancy).offset(skip).limit(limit)))


def create_job(db: Session, **kwargs) -> JobVacancy:
    job = JobVacancy(**kwargs)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job
