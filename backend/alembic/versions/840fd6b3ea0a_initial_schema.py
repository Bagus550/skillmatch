"""initial_schema

Revision ID: 840fd6b3ea0a
Revises: 
Create Date: 2026-12-30 21:05:13.153278
"""
from __future__ import annotations

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


revision: str = '840fd6b3ea0a'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Use get_bind to check dialect — SQLite already has tables from create_all in dev.
    # On a fresh PostgreSQL (production), all tables are created here.
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing = set(inspector.get_table_names())

    if "users" in existing:
        # Tables already exist (SQLite dev mode) — nothing to do.
        return

    # users
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("role", sa.Enum("candidate", "company", "admin", name="userrole"), nullable=False, server_default="candidate"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_users_email", "users", ["email"])

    # companies
    op.create_table(
        "companies",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("location", sa.String(255)),
        sa.Column("industry", sa.String(100)),
        sa.Column("description", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )

    # job_vacancies
    op.create_table(
        "job_vacancies",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("location", sa.String(255)),
        sa.Column("job_level", sa.String(100)),
        sa.Column("type_of_work", sa.String(100)),
        sa.Column("industry_cluster", sa.String(100)),
        sa.Column("description_raw", sa.Text()),
        sa.Column("requirement_raw", sa.Text()),
        sa.Column("min_work_experience", sa.Integer()),
        sa.Column("max_work_experience", sa.Integer()),
        sa.Column("qualification", sa.String(100)),
        sa.Column("min_salary", sa.Integer()),
        sa.Column("max_salary", sa.Integer()),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("source", sa.String(100)),
        sa.Column("source_url", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_job_vacancies_title", "job_vacancies", ["title"])
    op.create_index("ix_job_vacancies_is_active", "job_vacancies", ["is_active"])

    # job_required_skills
    op.create_table(
        "job_required_skills",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("job_id", sa.Integer(), sa.ForeignKey("job_vacancies.id", ondelete="CASCADE"), nullable=False),
        sa.Column("skill_name", sa.String(100), nullable=False),
        sa.Column("skill_name_normalized", sa.String(100), nullable=False),
        sa.Column("category", sa.String(50), nullable=False, server_default="domain"),
    )

    # candidate_profiles
    op.create_table(
        "candidate_profiles",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("full_name", sa.String(255)),
        sa.Column("location", sa.String(255)),
        sa.Column("current_position", sa.String(255)),
        sa.Column("summary", sa.Text()),
        sa.Column("raw_skills_text", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_candidate_profiles_id", "candidate_profiles", ["id"])

    # candidate_skills
    op.create_table(
        "candidate_skills",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("profile_id", sa.Integer(), sa.ForeignKey("candidate_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("skill_name", sa.String(100), nullable=False),
        sa.Column("skill_name_normalized", sa.String(100), nullable=False),
        sa.Column("category", sa.String(50), nullable=False, server_default="domain"),
    )

    # candidate_experiences
    op.create_table(
        "candidate_experiences",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("profile_id", sa.Integer(), sa.ForeignKey("candidate_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(255)),
        sa.Column("company", sa.String(255)),
        sa.Column("duration_months", sa.Integer()),
        sa.Column("description", sa.Text()),
    )

    # candidate_educations
    op.create_table(
        "candidate_educations",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("profile_id", sa.Integer(), sa.ForeignKey("candidate_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("degree", sa.String(100)),
        sa.Column("major", sa.String(255)),
        sa.Column("institution", sa.String(255)),
        sa.Column("graduation_year", sa.Integer()),
    )

    # matching_results
    op.create_table(
        "matching_results",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("candidate_id", sa.Integer(), sa.ForeignKey("candidate_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("job_id", sa.Integer(), sa.ForeignKey("job_vacancies.id", ondelete="CASCADE"), nullable=False),
        sa.Column("score_total", sa.Float(), nullable=False),
        sa.Column("score_skills", sa.Float()),
        sa.Column("score_position", sa.Float()),
        sa.Column("score_experience", sa.Float()),
        sa.Column("score_location", sa.Float()),
        sa.Column("matched_skills", sa.JSON()),
        sa.Column("missing_skills", sa.JSON()),
        sa.Column("computed_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_matching_results_candidate_id", "matching_results", ["candidate_id"])
    op.create_index("ix_matching_results_job_id", "matching_results", ["job_id"])


def downgrade() -> None:
    op.drop_table("matching_results")
    op.drop_table("candidate_educations")
    op.drop_table("candidate_experiences")
    op.drop_table("candidate_skills")
    op.drop_table("candidate_profiles")
    op.drop_table("job_required_skills")
    op.drop_table("job_vacancies")
    op.drop_table("companies")
    op.drop_table("users")
    op.execute("DROP TYPE IF EXISTS userrole")
