"""
Import dataset ke database (SQLite dev / PostgreSQL production).

Menangani dua file:
  1. dataset/id-jobs-merged.xlsx  → job_vacancies + job_required_skills
  2. dataset/synthetic_candidates.csv → users (role=candidate) + candidate_profiles
                                        + candidate_skills + candidate_educations

Script ini idempotent — baris yang sudah ada di-skip berdasarkan source_url (jobs)
dan email (candidates), sehingga aman dijalankan ulang tanpa duplikasi.

Jalankan dari folder backend/:
    python scripts/import_dataset.py

Atau dengan path kustom:
    python scripts/import_dataset.py --jobs /app/dataset/id-jobs-merged.xlsx \
                                     --candidates /app/dataset/synthetic_candidates.csv
"""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd
from sqlalchemy.orm import Session

from app.db.base import engine, Base, SessionLocal
from app.models.user import User
from app.models.candidate import CandidateProfile, CandidateSkill, CandidateEducation
from app.models.job import JobVacancy, JobRequiredSkill
import app.models  # noqa: F401

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Mapping department → industry_cluster
# ---------------------------------------------------------------------------
DEPT_MAP: dict[str, str] = {
    "it and engineering": "IT",
    "data and product": "IT",
    "design and creative": "IT",
    "marketing and social media": "Marketing",
    "business dev and sales": "Marketing",
    "finance and accounting": "Finance",
    "finance": "Finance",
    "admin and ops": "HR/Admin",
    "recruiting and people": "HR/Admin",
    "operation": "Operational",
    "health and science": "Operational",
}

# Skills dikaitkan ke cluster IT berdasarkan keywords di title
IT_TITLE_KEYWORDS = [
    "developer", "engineer", "programmer", "software", "data", "backend",
    "frontend", "fullstack", "full stack", "mobile", "devops", "cloud",
    "web", "android", "ios", "database", "qa ", "quality assurance",
    "machine learning", "ai ", "artificial intelligence", "cyber", "network",
    "system", "product", "dashboard", "ui", "ux", "analyst",
]

# Skill keywords yang sering muncul di job title IT — dipakai untuk skill extraction
TITLE_SKILL_KEYWORDS: list[str] = [
    "Python", "JavaScript", "TypeScript", "Java", "PHP", "Go", "Golang",
    "Ruby", "Swift", "Kotlin", "React", "Vue", "Angular", "Node.js",
    "Laravel", "Django", "FastAPI", "Spring", "Flutter", "Android", "iOS",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch",
    "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Linux", "Git",
    "Machine Learning", "Deep Learning", "Data Science", "Data Analysis",
    "UI/UX", "Figma", "DevOps", "CI/CD", "REST API", "GraphQL",
    "C++", "C#", ".NET", "ASP.NET", "CodeIgniter", "jQuery",
]


def classify_cluster(dept: str, title: str) -> str:
    dept_lower = str(dept).lower().strip()
    mapped = DEPT_MAP.get(dept_lower)
    if mapped:
        return mapped
    title_lower = str(title).lower()
    if any(kw in title_lower for kw in IT_TITLE_KEYWORDS):
        return "IT"
    return "Operational"


def extract_skills_from_title(title: str) -> list[str]:
    """Best-effort: match known tech keywords inside the job title."""
    found: list[str] = []
    title_lower = title.lower()
    for skill in TITLE_SKILL_KEYWORDS:
        if skill.lower() in title_lower:
            found.append(skill)
    return found


def parse_salary(val) -> int | None:
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return None
    s = str(val).strip().replace(",", "").replace(".", "")
    if not s.isdigit():
        return None
    v = int(s)
    return v if v > 0 else None


# ---------------------------------------------------------------------------
# Job import
# ---------------------------------------------------------------------------

def import_jobs(xlsx_path: str, limit: int | None, db: Session) -> None:
    logger.info("Reading %s ...", xlsx_path)
    df = pd.read_excel(xlsx_path, nrows=limit)
    df = df.where(pd.notna(df), None)
    logger.info("Loaded %d rows from XLSX.", len(df))

    imported = skipped = errors = 0

    for _, row in df.iterrows():
        try:
            title = str(row.get("job_title") or "").strip()
            if not title:
                skipped += 1
                continue

            is_active_raw = row.get("is_active")
            is_active = bool(is_active_raw) if is_active_raw is not None else False

            url = str(row.get("job_url") or "").strip() or None

            # Skip duplicate by source_url
            if url:
                exists = db.query(JobVacancy).filter_by(source_url=url).first()
                if exists:
                    skipped += 1
                    continue

            dept = str(row.get("job_department") or "")
            industry_cluster = classify_cluster(dept, title)

            salary = parse_salary(row.get("base_salary"))

            job = JobVacancy(
                title=title[:255],
                location=str(row.get("job_location") or "")[:255] or None,
                job_level=str(row.get("job_level") or "")[:100] or None,
                type_of_work=str(row.get("job_type") or "")[:100] or None,
                industry_cluster=industry_cluster,
                description_raw=None,
                requirement_raw=str(row.get("job_department") or "") or None,
                min_work_experience=None,
                max_work_experience=None,
                qualification=None,
                min_salary=salary,
                max_salary=None,
                is_active=is_active,
                source=str(row.get("job_board") or "")[:100] or None,
                source_url=url,
            )
            db.add(job)
            db.flush()

            # Extract skills from title (IT jobs only)
            skills = extract_skills_from_title(title) if industry_cluster == "IT" else []
            for skill_name in skills[:20]:
                from app.engine.preprocessing.token_protection import normalize_token
                db.add(JobRequiredSkill(
                    job_id=job.id,
                    skill_name=skill_name,
                    skill_name_normalized=normalize_token(skill_name).lower(),
                    category="domain",
                ))

            imported += 1
            if imported % 500 == 0:
                db.commit()
                logger.info("  ... %d jobs imported", imported)

        except Exception as exc:
            logger.warning("Job row error: %s", exc)
            db.rollback()
            errors += 1

    db.commit()
    logger.info("Jobs — imported=%d  skipped=%d  errors=%d", imported, skipped, errors)


# ---------------------------------------------------------------------------
# Candidate import
# ---------------------------------------------------------------------------

EDUCATION_DEGREE_MAP = {
    "s1": "S1", "s2": "S2", "s3": "S3",
    "d3": "D3", "d4": "D4",
    "sma": "SMA", "smk": "SMK",
}


def parse_education(edu_str: str) -> tuple[str | None, str | None]:
    """Return (degree, major) from strings like 'S1 Informatika'."""
    if not edu_str:
        return None, None
    parts = edu_str.strip().split(None, 1)
    if not parts:
        return None, None
    degree_raw = parts[0].lower()
    degree = EDUCATION_DEGREE_MAP.get(degree_raw, parts[0])
    major = parts[1] if len(parts) > 1 else None
    return degree, major


def import_candidates(csv_path: str, db: Session) -> None:
    logger.info("Reading %s ...", csv_path)
    df = pd.read_csv(csv_path)
    df = df.where(pd.notna(df), None)
    logger.info("Loaded %d candidate rows.", len(df))

    imported = skipped = errors = 0

    for _, row in df.iterrows():
        try:
            candidate_id_str = str(row.get("candidate_id") or "").strip()
            name = str(row.get("name") or "").strip()
            email = f"{candidate_id_str.lower()}@skillmatch.dev"

            # Skip duplicate by email
            if db.query(User).filter_by(email=email).first():
                skipped += 1
                continue

            # Create user
            from app.core.security import hash_password
            user = User(
                email=email,
                hashed_password=hash_password("SkillMatch2025!"),
                role="candidate",
                is_active=True,
            )
            db.add(user)
            db.flush()

            # Create profile
            profile = CandidateProfile(
                user_id=user.id,
                full_name=name or None,
                location=str(row.get("job_location") or "").strip() or None,
                current_position=str(row.get("current_role") or "").strip() or None,
                summary=str(row.get("summary") or "").strip() or None,
                raw_skills_text=str(row.get("skills") or "").strip() or None,
            )
            db.add(profile)
            db.flush()

            # Skills — semicolon-separated
            skills_raw = str(row.get("skills") or "")
            if skills_raw:
                from app.engine.preprocessing.token_protection import normalize_token
                for skill_name in skills_raw.split(";"):
                    s = skill_name.strip()
                    if s:
                        db.add(CandidateSkill(
                            profile_id=profile.id,
                            skill_name=s,
                            skill_name_normalized=normalize_token(s).lower(),
                            category="domain",
                        ))

            # Education
            edu_str = str(row.get("education") or "").strip()
            if edu_str:
                degree, major = parse_education(edu_str)
                db.add(CandidateEducation(
                    profile_id=profile.id,
                    degree=degree,
                    major=major,
                    institution=None,
                    graduation_year=None,
                ))

            imported += 1

        except Exception as exc:
            logger.warning("Candidate row error: %s", exc)
            db.rollback()
            errors += 1

    db.commit()
    logger.info("Candidates — imported=%d  skipped=%d  errors=%d", imported, skipped, errors)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description="Import SkillMatch dataset")
    parser.add_argument(
        "--jobs",
        default=str(Path(__file__).resolve().parents[2] / "dataset" / "id-jobs-merged.xlsx"),
    )
    parser.add_argument(
        "--candidates",
        default=str(Path(__file__).resolve().parents[2] / "dataset" / "synthetic_candidates.csv"),
    )
    parser.add_argument("--limit", type=int, default=None, help="Max job rows (default: all active only)")
    args = parser.parse_args()

    db: Session = SessionLocal()
    try:
        import_jobs(args.jobs, args.limit, db)
        import_candidates(args.candidates, db)
    finally:
        db.close()

    logger.info("Dataset import complete.")


if __name__ == "__main__":
    main()
