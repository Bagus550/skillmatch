"""
Script to import job-vacancy-dataset.csv into the database.

Usage (from backend/ directory, with venv active):
    python scripts/import_jobs.py --file "../Dataset/job-vacancy-dataset.csv" --limit 5000

The script reads the CSV, preprocesses each row, and upserts into job_vacancies.
Existing jobs (by source_url) are skipped to avoid duplicates.
"""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

# Allow running from project root
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pandas as pd
from sqlalchemy.orm import Session

from app.db.base import engine, Base, SessionLocal
from app.models.job import JobVacancy, JobRequiredSkill
import app.models  # noqa: F401 — register all models

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)


INDUSTRY_KEYWORDS: dict[str, list[str]] = {
    "IT": [
        "developer", "engineer", "programmer", "software", "data", "backend",
        "frontend", "fullstack", "mobile", "devops", "cloud", "it ", "tech",
        "sistem", "web", "android", "ios", "database", "qa", "quality assurance",
    ],
    "Finance": [
        "akuntan", "finance", "keuangan", "audit", "pajak", "tax", "treasury",
        "accounting", "risk", "compliance", "bank", "analyst",
    ],
    "Marketing": [
        "marketing", "digital marketing", "seo", "content", "social media",
        "brand", "campaign", "copywriter", "growth", "advertising",
    ],
    "HR/Admin": [
        "hr ", "human resource", "sdm", "rekrutmen", "recruitment", "payroll",
        "admin", "general affair", "hrd", "people", "talent",
    ],
    "Operational": [
        "operasional", "logistik", "supply chain", "warehouse", "produksi",
        "supervisor", "manager", "quality control", "purchasing", "procurement",
    ],
}


def classify_industry(title: str, description: str = "") -> str:
    combined = (title + " " + description).lower()
    for cluster, keywords in INDUSTRY_KEYWORDS.items():
        if any(kw in combined for kw in keywords):
            return cluster
    return "Operational"  # default


def parse_skills(requirement: str) -> list[str]:
    """Extract skill tokens from the requirement field."""
    if not requirement or pd.isna(requirement):
        return []
    # The Glints CSV separates skills with pipe chars: "Skill A | Skill B"
    parts = [p.strip() for p in str(requirement).split("|") if p.strip()]
    # Also split on comma within each part
    skills: list[str] = []
    for part in parts:
        for sub in part.split(","):
            s = sub.strip()
            if s and len(s) < 80:
                skills.append(s)
    return skills


def run_import(csv_path: str, limit: int | None = None) -> None:
    Base.metadata.create_all(bind=engine)

    logger.info("Reading %s ...", csv_path)
    df = pd.read_csv(csv_path, nrows=limit)
    df = df.where(pd.notna(df), None)
    logger.info("Loaded %d rows.", len(df))

    db: Session = SessionLocal()
    imported = skipped = errors = 0

    try:
        for _, row in df.iterrows():
            try:
                url = row.get("link") or None
                title = str(row.get("title") or "").strip()
                if not title:
                    skipped += 1
                    continue

                # Skip duplicate by source_url
                if url:
                    exists = db.query(JobVacancy).filter_by(source_url=url).first()
                    if exists:
                        skipped += 1
                        continue

                description = str(row.get("description") or "")
                requirement = str(row.get("requirement") or "")
                industry_cluster = classify_industry(title, description)

                min_exp = int(row["min_work_experience"]) if row.get("min_work_experience") else None
                max_exp = int(row["max_work_experience"]) if row.get("max_work_experience") else None
                min_sal = int(row["min_salary"]) if row.get("min_salary") and row["min_salary"] != 0 else None
                max_sal = int(row["max_salary"]) if row.get("max_salary") and row["max_salary"] != 0 else None

                job = JobVacancy(
                    title=title[:255],
                    location=str(row.get("location") or "")[:255] or None,
                    job_level=str(row.get("job_level") or "")[:100] or None,
                    type_of_work=str(row.get("type_of_work") or "")[:100] or None,
                    industry_cluster=industry_cluster,
                    description_raw=description[:65535] or None,
                    requirement_raw=requirement[:65535] or None,
                    min_work_experience=min_exp,
                    max_work_experience=max_exp,
                    qualification=str(row.get("qualification") or "")[:100] or None,
                    min_salary=min_sal,
                    max_salary=max_sal,
                    is_active=True,
                    source="glints",
                    source_url=url,
                )
                db.add(job)
                db.flush()  # get job.id

                # Parse and add required skills
                skills = parse_skills(requirement)
                for skill_name in skills[:30]:  # cap per job to avoid very long lists
                    from app.engine.preprocessing.token_protection import normalize_token
                    db.add(JobRequiredSkill(
                        job_id=job.id,
                        skill_name=skill_name[:100],
                        skill_name_normalized=normalize_token(skill_name).lower()[:100],
                        category="domain",
                    ))

                imported += 1
                if imported % 500 == 0:
                    db.commit()
                    logger.info("  ... %d imported", imported)

            except Exception as exc:
                logger.warning("Row error: %s", exc)
                db.rollback()
                errors += 1
                continue

        db.commit()
    finally:
        db.close()

    logger.info(
        "Import done. imported=%d  skipped=%d  errors=%d",
        imported, skipped, errors,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Import job-vacancy-dataset.csv")
    parser.add_argument("--file", required=True, help="Path to CSV file")
    parser.add_argument("--limit", type=int, default=None, help="Max rows to import")
    args = parser.parse_args()
    run_import(args.file, args.limit)
