"""
Core matching engine — field-weighted two-sided matching.

This module implements the symmetric Score(C, J) function described in AGENTS.md:

    Score(C, J) = 0.45 * Sim(C_skills, J_skills)
                + 0.30 * Sim(C_position, J_position)
                + 0.15 * Sim(C_experience, J_experience)
                + 0.10 * Sim(C_location, J_location)

The same function is used for both Candidate-to-Job and Job-to-Candidate.

Weights are read from app.core.config.settings — not hardcoded here.

Usage
-----
    engine = MatchingEngine()
    engine.fit(jobs)                        # builds per-field TF-IDF from job corpus
    results = engine.rank_jobs(candidate, jobs, top_k=10)
    results = engine.rank_candidates(job, candidates, top_k=10)
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

from app.core.config import settings
from app.engine.preprocessing.cleaner import clean
from app.engine.preprocessing.token_protection import normalize_token
from app.engine.vectorization.tfidf import make_tfidf_vectorizer
from app.engine.scoring.similarity import batch_cosine_similarity


# ---------------------------------------------------------------------------
# Data containers
# ---------------------------------------------------------------------------

@dataclass
class CandidateDoc:
    """Flat representation of a candidate used by the engine."""
    id: int
    skills_text: str = ""       # space-joined skill names
    position_text: str = ""     # current/target position
    experience_text: str = ""   # summary of experience + education
    location_text: str = ""


@dataclass
class JobDoc:
    """Flat representation of a job used by the engine."""
    id: int
    title: str = ""
    company_name: str = ""
    location: str = ""
    type_of_work: str = ""
    industry_cluster: str = ""
    skills_text: str = ""       # requirement field parsed to skills
    position_text: str = ""     # job title
    experience_text: str = ""   # requirement / description relevant to exp/edu
    location_text: str = ""
    is_active: bool = True
    required_skills: list[str] = field(default_factory=list)  # canonical skill names


@dataclass
class FieldScores:
    skills: float = 0.0
    position: float = 0.0
    experience: float = 0.0
    location: float = 0.0


@dataclass
class MatchResult:
    job_id: int | None = None
    candidate_id: int | None = None
    # Job fields (populated in Candidate-to-Job)
    title: str = ""
    company_name: str = ""
    location: str = ""
    type_of_work: str = ""
    industry_cluster: str = ""
    # Candidate fields (populated in Job-to-Candidate)
    full_name: str = ""
    current_position: str = ""
    # Scores
    score_total: float = 0.0
    field_scores: FieldScores = field(default_factory=FieldScores)
    matched_skills: list[str] = field(default_factory=list)
    missing_skills: list[str] = field(default_factory=list)
    latency_ms: float = 0.0


# ---------------------------------------------------------------------------
# Field name constants
# ---------------------------------------------------------------------------
_FIELDS = ("skills", "position", "experience", "location")


class MatchingEngine:
    """
    Two-sided matching engine backed by per-field TF-IDF + cosine similarity.

    Workflow
    --------
    1. Call fit(job_docs) to build vectorizers on the job corpus.
    2. Call rank_jobs(candidate, job_docs, top_k) for Candidate-to-Job.
    3. Call rank_candidates(job, candidate_docs, top_k) for Job-to-Candidate.
    """

    def __init__(self) -> None:
        self._vectorizers: dict[str, TfidfVectorizer] = {}
        self._job_matrices: dict[str, object] = {}   # sparse matrices per field
        self._is_fitted = False

    # ------------------------------------------------------------------
    # Fit
    # ------------------------------------------------------------------

    def fit(self, job_docs: list[JobDoc]) -> None:
        """
        Fit one TF-IDF vectorizer per field on the combined job corpus.
        Call this whenever the job corpus changes significantly.
        """
        field_texts: dict[str, list[str]] = {f: [] for f in _FIELDS}
        for job in job_docs:
            field_texts["skills"].append(clean(job.skills_text))
            field_texts["position"].append(clean(job.position_text))
            field_texts["experience"].append(clean(job.experience_text))
            field_texts["location"].append(clean(job.location_text))

        for f in _FIELDS:
            vec = make_tfidf_vectorizer()
            # Guard: if all texts are empty or corpus is empty, return zero scores
            corpus = field_texts[f]
            if not corpus or not any(t.strip() for t in corpus):
                # Store a fitted vectorizer on a dummy corpus so transform() still works
                vec.fit(["__empty__"])
            else:
                vec.fit(corpus)
            self._vectorizers[f] = vec
            self._job_matrices[f] = vec.transform(corpus if corpus else ["__empty__"])

        self._is_fitted = True

    # ------------------------------------------------------------------
    # Score one (candidate, job) pair
    # ------------------------------------------------------------------

    def _score_match(self, cand: CandidateDoc, job: JobDoc) -> tuple[float, FieldScores]:
        """
        Compute weighted field similarity between a candidate and a job.
        Returns (score_total, FieldScores).
        """
        if not self._is_fitted:
            raise RuntimeError("Call fit() before scoring.")

        def sim(field: str, cand_text: str, job_text: str) -> float:
            vec = self._vectorizers[field]
            c_cleaned = clean(cand_text)
            j_cleaned = clean(job_text)
            c_vec = vec.transform([c_cleaned])
            j_vec = vec.transform([j_cleaned])
            from app.engine.scoring.similarity import cosine_similarity_sparse
            return cosine_similarity_sparse(c_vec, j_vec)

        s_skills = sim("skills", cand.skills_text, job.skills_text)
        s_position = sim("position", cand.position_text, job.position_text)
        s_experience = sim("experience", cand.experience_text, job.experience_text)
        s_location = sim("location", cand.location_text, job.location_text)

        score_total = (
            settings.WEIGHT_SKILLS * s_skills
            + settings.WEIGHT_POSITION * s_position
            + settings.WEIGHT_EXPERIENCE * s_experience
            + settings.WEIGHT_LOCATION * s_location
        )

        return score_total, FieldScores(
            skills=round(s_skills, 4),
            position=round(s_position, 4),
            experience=round(s_experience, 4),
            location=round(s_location, 4),
        )

    # ------------------------------------------------------------------
    # Skill overlap
    # ------------------------------------------------------------------

    @staticmethod
    def _compute_skill_overlap(
        cand_skills: list[str], job_skills: list[str]
    ) -> tuple[list[str], list[str]]:
        """
        Return (matched_skills, missing_skills).

        Matching is done on lowercased normalised skill names.
        Display names come from job_skills (required skills perspective).
        """
        cand_norm = {normalize_token(s).lower() for s in cand_skills}
        matched: list[str] = []
        missing: list[str] = []
        for s in job_skills:
            if normalize_token(s).lower() in cand_norm:
                matched.append(s)
            else:
                missing.append(s)
        return matched, missing

    # ------------------------------------------------------------------
    # Candidate-to-Job
    # ------------------------------------------------------------------

    def rank_jobs(
        self,
        candidate: CandidateDoc,
        jobs: list[JobDoc],
        top_k: int = 10,
    ) -> list[MatchResult]:
        """
        Rank active jobs for a candidate.
        Returns sorted list (highest score first), length ≤ top_k.
        """
        t0 = time.perf_counter()

        active_jobs = [j for j in jobs if j.is_active]
        if not active_jobs:
            return []

        results: list[MatchResult] = []
        for job in active_jobs:
            score_total, field_scores = self._score_match(candidate, job)
            cand_skill_list = candidate.skills_text.split()
            matched, missing = self._compute_skill_overlap(cand_skill_list, job.required_skills)
            results.append(MatchResult(
                job_id=job.id,
                title=job.title,
                company_name=job.company_name,
                location=job.location,
                type_of_work=job.type_of_work,
                industry_cluster=job.industry_cluster,
                score_total=round(score_total, 4),
                field_scores=field_scores,
                matched_skills=matched,
                missing_skills=missing,
            ))

        results.sort(key=lambda r: r.score_total, reverse=True)
        elapsed_ms = (time.perf_counter() - t0) * 1000

        for r in results[:top_k]:
            r.latency_ms = round(elapsed_ms, 2)

        return results[:top_k]

    # ------------------------------------------------------------------
    # Job-to-Candidate
    # ------------------------------------------------------------------

    def rank_candidates(
        self,
        job: JobDoc,
        candidates: list[CandidateDoc],
        top_k: int = 10,
    ) -> list[MatchResult]:
        """
        Rank candidates for a given job.
        Returns sorted list (highest score first), length ≤ top_k.
        """
        t0 = time.perf_counter()

        results: list[MatchResult] = []
        for cand in candidates:
            score_total, field_scores = self._score_match(cand, job)
            cand_skill_list = cand.skills_text.split()
            matched, missing = self._compute_skill_overlap(cand_skill_list, job.required_skills)
            results.append(MatchResult(
                candidate_id=cand.id,
                score_total=round(score_total, 4),
                field_scores=field_scores,
                matched_skills=matched,
                missing_skills=missing,
            ))

        results.sort(key=lambda r: r.score_total, reverse=True)
        elapsed_ms = (time.perf_counter() - t0) * 1000

        for r in results[:top_k]:
            r.latency_ms = round(elapsed_ms, 2)

        return results[:top_k]
