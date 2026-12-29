"""MatchingResult — optional cache for computed scores."""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class MatchingResult(Base):
    __tablename__ = "matching_results"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    candidate_id: Mapped[int] = mapped_column(ForeignKey("candidate_profiles.id", ondelete="CASCADE"), index=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("job_vacancies.id", ondelete="CASCADE"), index=True)

    # Overall weighted score [0..1]
    score_total: Mapped[float] = mapped_column(Float, nullable=False)

    # Per-field scores
    score_skills: Mapped[float | None] = mapped_column(Float)
    score_position: Mapped[float | None] = mapped_column(Float)
    score_experience: Mapped[float | None] = mapped_column(Float)
    score_location: Mapped[float | None] = mapped_column(Float)

    # Serialised skill lists for display
    matched_skills: Mapped[list | None] = mapped_column(JSON)
    missing_skills: Mapped[list | None] = mapped_column(JSON)

    computed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    candidate: Mapped["CandidateProfile"] = relationship("CandidateProfile", back_populates="matching_results")  # type: ignore[name-defined]  # noqa: F821
    job: Mapped["JobVacancy"] = relationship("JobVacancy", back_populates="matching_results")  # type: ignore[name-defined]  # noqa: F821
