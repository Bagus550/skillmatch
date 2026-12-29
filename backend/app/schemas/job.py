from __future__ import annotations

from pydantic import BaseModel, HttpUrl


class JobCreate(BaseModel):
    title: str
    location: str | None = None
    job_level: str | None = None
    type_of_work: str | None = None
    industry_cluster: str | None = None
    description_raw: str | None = None
    requirement_raw: str | None = None
    min_work_experience: int | None = None
    max_work_experience: int | None = None
    qualification: str | None = None
    min_salary: int | None = None
    max_salary: int | None = None
    source: str | None = None
    source_url: str | None = None


class JobOut(BaseModel):
    id: int
    title: str
    location: str | None
    job_level: str | None
    type_of_work: str | None
    industry_cluster: str | None
    description_raw: str | None
    requirement_raw: str | None
    min_work_experience: int | None
    max_work_experience: int | None
    min_salary: int | None
    max_salary: int | None
    is_active: bool
    model_config = {"from_attributes": True}


class JobListItem(BaseModel):
    id: int
    title: str
    location: str | None
    job_level: str | None
    type_of_work: str | None
    industry_cluster: str | None
    is_active: bool
    model_config = {"from_attributes": True}
