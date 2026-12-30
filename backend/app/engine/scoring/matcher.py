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
    # Batch scoring: candidate against all pre-fitted job matrix rows
    # ------------------------------------------------------------------

    def _batch_score_candidate(
        self, cand: CandidateDoc
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
        """
        Vectorise candidate fields and compute cosine similarity against all
        pre-fitted job matrices in one pass per field.

        Returns four arrays (skills_sims, position_sims, experience_sims, location_sims),
        each of shape (n_jobs,).
        """
        if not self._is_fitted:
            raise RuntimeError("Call fit() before scoring.")

        field_map = {
            "skills": clean(cand.skills_text),
            "position": clean(cand.position_text),
            "experience": clean(cand.experience_text),
            "location": clean(cand.location_text),
        }

        sims: dict[str, np.ndarray] = {}
        for f, text in field_map.items():
            q_vec = self._vectorizers[f].transform([text])
            sims[f] = batch_cosine_similarity(q_vec, self._job_matrices[f])

        return sims["skills"], sims["position"], sims["experience"], sims["location"]

    def _batch_score_job(
        self, job: JobDoc, cand_docs: list[CandidateDoc]
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
        """
        Vectorise all candidate fields and compute cosine similarity against
        a single job vector in one pass per field.

        Returns four arrays of shape (n_candidates,).
        """
        if not self._is_fitted:
            raise RuntimeError("Call fit() before scoring.")

        from scipy.sparse import vstack

        job_field_texts = {
            "skills": clean(job.skills_text),
            "position": clean(job.position_text),
            "experience": clean(job.experience_text),
            "location": clean(job.location_text),
        }
        cand_field_texts = {
            "skills": [clean(c.skills_text) for c in cand_docs],
            "position": [clean(c.position_text) for c in cand_docs],
            "experience": [clean(c.experience_text) for c in cand_docs],
            "location": [clean(c.location_text) for c in cand_docs],
        }

        sims: dict[str, np.ndarray] = {}
        for f in _FIELDS:
            job_vec = self._vectorizers[f].transform([job_field_texts[f]])
            cand_matrix = self._vectorizers[f].transform(cand_field_texts[f])
            sims[f] = batch_cosine_similarity(job_vec, cand_matrix)

        return sims["skills"], sims["position"], sims["experience"], sims["location"]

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
        Rank active jobs for a candidate using batch vectorization.
        Returns sorted list (highest score first), length ≤ top_k.
        """
        t0 = time.perf_counter()

        active_jobs = [j for j in jobs if j.is_active]
        if not active_jobs:
            return []

        # Build temporary matrices for active jobs only (may differ from fitted corpus)
        # Re-use the fitted vectorizers by transforming active job texts.
        active_indices = [i for i, j in enumerate(jobs) if j.is_active]
        n = len(active_jobs)

        # Vectorise candidate once per field
        cand_texts = {
            "skills": clean(candidate.skills_text),
            "position": clean(candidate.position_text),
            "experience": clean(candidate.experience_text),
            "location": clean(candidate.location_text),
        }
        job_texts = {
            "skills": [clean(j.skills_text) for j in active_jobs],
            "position": [clean(j.position_text) for j in active_jobs],
            "experience": [clean(j.experience_text) for j in active_jobs],
            "location": [clean(j.location_text) for j in active_jobs],
        }

        all_sims: dict[str, np.ndarray] = {}
        for f in _FIELDS:
            q_vec = self._vectorizers[f].transform([cand_texts[f]])
            corpus_mat = self._vectorizers[f].transform(job_texts[f])
            all_sims[f] = batch_cosine_similarity(q_vec, corpus_mat)

        w = settings
        scores = (
            w.WEIGHT_SKILLS * all_sims["skills"]
            + w.WEIGHT_POSITION * all_sims["position"]
            + w.WEIGHT_EXPERIENCE * all_sims["experience"]
            + w.WEIGHT_LOCATION * all_sims["location"]
        )

        # Get top-k indices sorted descending
        if n <= top_k:
            top_idx = np.argsort(scores)[::-1]
        else:
            top_idx = np.argpartition(scores, -top_k)[-top_k:]
            top_idx = top_idx[np.argsort(scores[top_idx])[::-1]]

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        results: list[MatchResult] = []
        for i in top_idx:
            job = active_jobs[i]
            cand_skill_list = candidate.skills_text.split()
            matched, missing = self._compute_skill_overlap(cand_skill_list, job.required_skills)
            results.append(MatchResult(
                job_id=job.id,
                title=job.title,
                company_name=job.company_name,
                location=job.location,
                type_of_work=job.type_of_work,
                industry_cluster=job.industry_cluster,
                score_total=round(float(scores[i]), 4),
                field_scores=FieldScores(
                    skills=round(float(all_sims["skills"][i]), 4),
                    position=round(float(all_sims["position"][i]), 4),
                    experience=round(float(all_sims["experience"][i]), 4),
                    location=round(float(all_sims["location"][i]), 4),
                ),
                matched_skills=matched,
                missing_skills=missing,
                latency_ms=elapsed_ms,
            ))

        return results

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
        Rank candidates for a given job using batch vectorization.
        Returns sorted list (highest score first), length ≤ top_k.
        """
        t0 = time.perf_counter()

        if not candidates:
            return []

        n = len(candidates)
        job_texts = {
            "skills": clean(job.skills_text),
            "position": clean(job.position_text),
            "experience": clean(job.experience_text),
            "location": clean(job.location_text),
        }
        cand_texts = {
            "skills": [clean(c.skills_text) for c in candidates],
            "position": [clean(c.position_text) for c in candidates],
            "experience": [clean(c.experience_text) for c in candidates],
            "location": [clean(c.location_text) for c in candidates],
        }

        all_sims: dict[str, np.ndarray] = {}
        for f in _FIELDS:
            job_vec = self._vectorizers[f].transform([job_texts[f]])
            cand_matrix = self._vectorizers[f].transform(cand_texts[f])
            all_sims[f] = batch_cosine_similarity(job_vec, cand_matrix)

        w = settings
        scores = (
            w.WEIGHT_SKILLS * all_sims["skills"]
            + w.WEIGHT_POSITION * all_sims["position"]
            + w.WEIGHT_EXPERIENCE * all_sims["experience"]
            + w.WEIGHT_LOCATION * all_sims["location"]
        )

        if n <= top_k:
            top_idx = np.argsort(scores)[::-1]
        else:
            top_idx = np.argpartition(scores, -top_k)[-top_k:]
            top_idx = top_idx[np.argsort(scores[top_idx])[::-1]]

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        results: list[MatchResult] = []
        for i in top_idx:
            cand = candidates[i]
            cand_skill_list = cand.skills_text.split()
            matched, missing = self._compute_skill_overlap(cand_skill_list, job.required_skills)
            results.append(MatchResult(
                candidate_id=cand.id,
                score_total=round(float(scores[i]), 4),
                field_scores=FieldScores(
                    skills=round(float(all_sims["skills"][i]), 4),
                    position=round(float(all_sims["position"][i]), 4),
                    experience=round(float(all_sims["experience"][i]), 4),
                    location=round(float(all_sims["location"][i]), 4),
                ),
                matched_skills=matched,
                missing_skills=missing,
                latency_ms=elapsed_ms,
            ))

        return results
