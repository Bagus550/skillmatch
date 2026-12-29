"""Candidate repository — database access layer."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.candidate import CandidateProfile, CandidateSkill


def get_candidate_by_user_id(db: Session, user_id: int) -> CandidateProfile | None:
    return db.scalar(select(CandidateProfile).where(CandidateProfile.user_id == user_id))


def get_candidate_by_id(db: Session, candidate_id: int) -> CandidateProfile | None:
    return db.get(CandidateProfile, candidate_id)


def get_all_candidates(db: Session, skip: int = 0, limit: int = 200) -> list[CandidateProfile]:
    return list(db.scalars(select(CandidateProfile).offset(skip).limit(limit)))


def upsert_candidate_profile(db: Session, user_id: int, **kwargs) -> CandidateProfile:
    profile = get_candidate_by_user_id(db, user_id)
    if profile is None:
        profile = CandidateProfile(user_id=user_id, **kwargs)
        db.add(profile)
    else:
        for k, v in kwargs.items():
            setattr(profile, k, v)
    db.commit()
    db.refresh(profile)
    return profile
