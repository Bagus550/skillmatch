from __future__ import annotations

from pydantic import BaseModel


class SkillIn(BaseModel):
    skill_name: str
    category: str = "domain"  # domain | transferable


class ExperienceIn(BaseModel):
    title: str | None = None
    company: str | None = None
    duration_months: int | None = None
    description: str | None = None


class EducationIn(BaseModel):
    degree: str | None = None
    major: str | None = None
    institution: str | None = None
    graduation_year: int | None = None


class CandidateProfileIn(BaseModel):
    full_name: str | None = None
    location: str | None = None
    current_position: str | None = None
    summary: str | None = None
    skills: list[SkillIn] = []
    experiences: list[ExperienceIn] = []
    educations: list[EducationIn] = []


class SkillOut(BaseModel):
    id: int
    skill_name: str
    category: str
    model_config = {"from_attributes": True}


class CandidateProfileOut(BaseModel):
    id: int
    full_name: str | None
    location: str | None
    current_position: str | None
    summary: str | None
    skills: list[SkillOut] = []
    model_config = {"from_attributes": True}
