"""Candidate profile endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.api.v1.deps import get_current_user
from app.schemas.candidate import CandidateProfileIn, CandidateProfileOut
from app.repositories.candidate_repo import get_candidate_by_user_id, upsert_candidate_profile
from app.models.candidate import CandidateSkill, CandidateExperience, CandidateEducation

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.get("/me", response_model=CandidateProfileOut)
def get_my_profile(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    profile = get_candidate_by_user_id(db, current_user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found. Please create one.")
    return profile


@router.put("/me", response_model=CandidateProfileOut)
def update_my_profile(
    payload: CandidateProfileIn,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = upsert_candidate_profile(
        db,
        user_id=current_user.id,
        full_name=payload.full_name,
        location=payload.location,
        current_position=payload.current_position,
        summary=payload.summary,
    )

    # Replace skills
    for s in profile.skills:
        db.delete(s)
    db.flush()
    for skill_in in payload.skills:
        from app.engine.preprocessing.token_protection import normalize_token
        db.add(CandidateSkill(
            profile_id=profile.id,
            skill_name=skill_in.skill_name,
            skill_name_normalized=normalize_token(skill_in.skill_name).lower(),
            category=skill_in.category,
        ))

    # Replace experiences
    for e in profile.experiences:
        db.delete(e)
    db.flush()
    for exp_in in payload.experiences:
        db.add(CandidateExperience(
            profile_id=profile.id,
            title=exp_in.title,
            company=exp_in.company,
            duration_months=exp_in.duration_months,
            description=exp_in.description,
        ))

    # Replace educations
    for e in profile.educations:
        db.delete(e)
    db.flush()
    for edu_in in payload.educations:
        db.add(CandidateEducation(
            profile_id=profile.id,
            degree=edu_in.degree,
            major=edu_in.major,
            institution=edu_in.institution,
            graduation_year=edu_in.graduation_year,
        ))

    db.commit()
    db.refresh(profile)
    return profile
