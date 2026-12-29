"""Import all models here so Alembic autogenerate can detect them."""

from app.models.user import User  # noqa: F401
from app.models.candidate import CandidateProfile, CandidateSkill, CandidateExperience, CandidateEducation  # noqa: F401
from app.models.company import Company  # noqa: F401
from app.models.job import JobVacancy, JobRequiredSkill  # noqa: F401
from app.models.matching import MatchingResult  # noqa: F401
