"""Job vacancy model."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class JobVacancy(Base):
    __tablename__ = "job_vacancies"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    company_id: Mapped[int | None] = mapped_column(ForeignKey("companies.id", ondelete="SET NULL"), nullable=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    location: Mapped[str | None] = mapped_column(String(255))
    job_level: Mapped[str | None] = mapped_column(String(100))
    type_of_work: Mapped[str | None] = mapped_column(String(100))
    industry_cluster: Mapped[str | None] = mapped_column(String(100))

    # Text fields stored raw + cleaned for audit
    description_raw: Mapped[str | None] = mapped_column(Text)
    requirement_raw: Mapped[str | None] = mapped_column(Text)

    min_work_experience: Mapped[int | None] = mapped_column(Integer)
    max_work_experience: Mapped[int | None] = mapped_column(Integer)
    qualification: Mapped[str | None] = mapped_column(String(100))
    min_salary: Mapped[int | None] = mapped_column(Integer)
    max_salary: Mapped[int | None] = mapped_column(Integer)

    # Active status — only active jobs appear in recommendations
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    source: Mapped[str | None] = mapped_column(String(100))  # e.g. "glints", "manual"
    source_url: Mapped[str | None] = mapped_column(Text)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    company: Mapped["Company | None"] = relationship("Company", back_populates="jobs")  # type: ignore[name-defined]  # noqa: F821
    required_skills: Mapped[list["JobRequiredSkill"]] = relationship(
        "JobRequiredSkill", back_populates="job", cascade="all, delete-orphan"
    )
    matching_results: Mapped[list["MatchingResult"]] = relationship(  # type: ignore[name-defined]  # noqa: F821
        "MatchingResult", back_populates="job", cascade="all, delete-orphan"
    )


class JobRequiredSkill(Base):
    __tablename__ = "job_required_skills"

    id: Mapped[int] = mapped_column(primary_key=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("job_vacancies.id", ondelete="CASCADE"))
    skill_name: Mapped[str] = mapped_column(String(100), nullable=False)
    skill_name_normalized: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="domain")  # domain | transferable

    job: Mapped["JobVacancy"] = relationship("JobVacancy", back_populates="required_skills")
