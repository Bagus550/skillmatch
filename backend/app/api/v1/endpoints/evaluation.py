"""
Evaluation endpoints — research use only.

GET  /evaluation/stats        → dataset statistics
POST /evaluation/run          → run Precision@K and NDCG@K evaluation
"""

from __future__ import annotations

import time
import logging
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.deps import get_db
from app.schemas.evaluation import EvalRunRequest, EvalRunResponse, MetricResult
from app.engine.evaluation.metrics import precision_at_k, ndcg_at_k
from app.services.matching_service import (
    _get_or_fit_engine,
    _candidate_model_to_doc,
    _job_model_to_doc,
)
from app.repositories.candidate_repo import get_all_candidates
from app.repositories.job_repo import get_active_jobs
from app.models.job import JobVacancy
from app.models.candidate import CandidateProfile

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/evaluation", tags=["evaluation"])


# ---------------------------------------------------------------------------
# Ground truth — built from synthetic candidates' target_cluster + skills
#
# Policy: a job is considered RELEVANT to a candidate if:
#   - The job's industry_cluster matches the candidate's target cluster (from
#     current_position keywords), AND
#   - The job shares at least one skill token with the candidate's skills.
#
# This is a heuristic relevance proxy for the synthetic dataset.
# Real evaluation requires manually annotated relevance judgments.
# ---------------------------------------------------------------------------

def _build_relevance(candidate, active_jobs: list[JobVacancy]) -> set[int]:
    """
    Heuristic relevance: job is relevant if it shares the candidate's
    industry cluster AND at least one skill token.
    """
    cand_skills = {s.skill_name_normalized.lower() for s in candidate.skills}
    cand_position = (candidate.current_position or "").lower()

    # Infer cluster from position keywords
    it_kw = ["developer", "engineer", "data", "software", "frontend", "backend",
             "fullstack", "mobile", "devops", "analyst", "programmer", "web"]
    cand_cluster = "IT" if any(kw in cand_position for kw in it_kw) else None

    relevant: set[int] = set()
    for job in active_jobs:
        # Cluster match
        if cand_cluster and job.industry_cluster != cand_cluster:
            continue
        # Skill overlap
        job_skills = {s.skill_name_normalized.lower() for s in job.required_skills}
        if cand_skills & job_skills:
            relevant.add(job.id)

    return relevant


def _build_relevance_j2c(job: JobVacancy, candidates) -> set[int]:
    """
    Heuristic relevance for Job-to-Candidate: candidate is relevant if
    their cluster matches the job AND they share at least one skill.
    """
    job_skills = {s.skill_name_normalized.lower() for s in job.required_skills}
    it_kw = ["developer", "engineer", "data", "software", "frontend", "backend",
             "fullstack", "mobile", "devops", "analyst", "programmer", "web"]
    job_title_lower = job.title.lower()
    job_cluster = "IT" if any(kw in job_title_lower for kw in it_kw) else job.industry_cluster

    relevant: set[int] = set()
    for cand in candidates:
        cand_skills = {s.skill_name_normalized.lower() for s in cand.skills}
        cand_position = (cand.current_position or "").lower()
        cand_cluster = "IT" if any(kw in cand_position for kw in it_kw) else None
        if cand_cluster != job_cluster:
            continue
        if cand_skills & job_skills:
            relevant.add(cand.id)
    return relevant


# ---------------------------------------------------------------------------
# Stats endpoint
# ---------------------------------------------------------------------------

@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Return real dataset statistics from the database."""
    total_jobs = db.scalar(select(func.count()).select_from(JobVacancy)) or 0
    active_jobs = db.scalar(
        select(func.count()).select_from(JobVacancy).where(JobVacancy.is_active == True)  # noqa: E712
    ) or 0
    total_candidates = db.scalar(select(func.count()).select_from(CandidateProfile)) or 0

    # Cluster distribution for active jobs
    cluster_rows = db.execute(
        select(JobVacancy.industry_cluster, func.count().label("n"))
        .where(JobVacancy.is_active == True)  # noqa: E712
        .group_by(JobVacancy.industry_cluster)
        .order_by(func.count().desc())
    ).all()
    clusters = [{"cluster": r[0] or "Unknown", "count": r[1]} for r in cluster_rows]

    # Source distribution
    source_rows = db.execute(
        select(JobVacancy.source, func.count().label("n"))
        .where(JobVacancy.is_active == True)  # noqa: E712
        .group_by(JobVacancy.source)
        .order_by(func.count().desc())
    ).all()
    sources = [{"source": r[0] or "Unknown", "count": r[1]} for r in source_rows]

    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_candidates": total_candidates,
        "cluster_distribution": clusters,
        "source_distribution": sources,
    }


# ---------------------------------------------------------------------------
# Evaluation run endpoint
# ---------------------------------------------------------------------------

@router.post("/run", response_model=EvalRunResponse)
def run_evaluation(req: EvalRunRequest, db: Session = Depends(get_db)):
    """
    Run Precision@K and NDCG@K evaluation.

    Supported models:
    - proposed              : full field-weighted model
    - baseline              : flat tags (Fitria et al. 2024)
    - ablation_no_weight    : equal weight 0.25 per field
    - ablation_no_tokenprotect : no technical token protection in preprocessing
    - ablation_no_skillgap  : same as proposed (scoring identical, skill gap metadata excluded)
    """
    from app.engine.scoring.matcher import CandidateDoc, JobDoc, MatchingEngine

    k = req.top_k
    engine = _get_or_fit_engine(db)
    active_jobs = get_active_jobs(db)
    all_candidates = get_all_candidates(db)

    if not active_jobs or not all_candidates:
        return EvalRunResponse(
            direction=req.direction, model=req.model, top_k=k,
            results=[], avg_precision=0.0, avg_ndcg=0.0, avg_latency_ms=0.0,
        )

    def make_ranked_ids_c2j(cand_doc, job_docs, model: str) -> list[int]:
        if model == "proposed" or model == "ablation_no_skillgap":
            ranked = engine.rank_jobs(cand_doc, job_docs, top_k=k)
            return [r.job_id for r in ranked]

        if model == "baseline":
            flat_cand = CandidateDoc(
                id=cand_doc.id,
                skills_text=" ".join([cand_doc.skills_text, cand_doc.position_text,
                                      cand_doc.experience_text, cand_doc.location_text]),
            )
            flat_jobs = [
                JobDoc(id=j.id, is_active=j.is_active, required_skills=j.required_skills,
                       skills_text=" ".join([j.skills_text, j.position_text,
                                             j.experience_text, j.location_text]))
                for j in job_docs
            ]
            be = MatchingEngine()
            be.fit(flat_jobs)
            return [r.job_id for r in be.rank_jobs(flat_cand, flat_jobs, top_k=k)]

        if model == "ablation_no_weight":
            # Equal weights: override via temporary engine with 0.25 each
            from app.engine.scoring.similarity import batch_cosine_similarity
            from app.engine.preprocessing.cleaner import clean
            import numpy as np
            # Use existing fitted vectorizers but equal weights
            vecs = engine._vectorizers
            fields = ("skills", "position", "experience", "location")
            cand_texts = {f: clean(getattr(cand_doc, f"{f}_text")) for f in fields}
            job_texts = {f: [clean(getattr(j, f"{f}_text")) for j in job_docs] for f in fields}
            scores = np.zeros(len(job_docs))
            for f in fields:
                q = vecs[f].transform([cand_texts[f]])
                m = vecs[f].transform(job_texts[f])
                scores += 0.25 * batch_cosine_similarity(q, m)
            active_mask = [j.is_active for j in job_docs]
            scores = np.where(active_mask, scores, -1.0)
            top_idx = np.argsort(scores)[::-1][:k]
            return [job_docs[i].id for i in top_idx if job_docs[i].is_active]

        if model == "ablation_no_tokenprotect":
            # Use proposed engine but clean without token protection
            from app.engine.scoring.similarity import batch_cosine_similarity
            import numpy as np
            import re

            def clean_no_protect(text: str) -> str:
                if not text:
                    return ""
                t = text.lower()
                t = re.sub(r"[^\w\s]", " ", t)
                t = re.sub(r"\s+", " ", t).strip()
                return t

            vecs = engine._vectorizers
            fields = ("skills", "position", "experience", "location")
            weights = (0.45, 0.30, 0.15, 0.10)
            cand_texts = {f: clean_no_protect(getattr(cand_doc, f"{f}_text")) for f in fields}
            job_texts = {f: [clean_no_protect(getattr(j, f"{f}_text")) for j in job_docs] for f in fields}
            scores = np.zeros(len(job_docs))
            for f, w in zip(fields, weights):
                q = vecs[f].transform([cand_texts[f]])
                m = vecs[f].transform(job_texts[f])
                scores += w * batch_cosine_similarity(q, m)
            active_mask = [j.is_active for j in job_docs]
            scores = np.where(active_mask, scores, -1.0)
            top_idx = np.argsort(scores)[::-1][:k]
            return [job_docs[i].id for i in top_idx if job_docs[i].is_active]

        return []

    def make_ranked_ids_j2c(job_doc, cand_docs, model: str) -> list[int]:
        if model == "proposed" or model == "ablation_no_skillgap":
            ranked = engine.rank_candidates(job_doc, cand_docs, top_k=k)
            return [r.candidate_id for r in ranked]

        if model == "baseline":
            flat_job = JobDoc(id=job_doc.id, is_active=True,
                              required_skills=job_doc.required_skills,
                              skills_text=" ".join([job_doc.skills_text, job_doc.position_text,
                                                    job_doc.experience_text, job_doc.location_text]))
            flat_cands = [
                CandidateDoc(id=c.id,
                             skills_text=" ".join([c.skills_text, c.position_text,
                                                   c.experience_text, c.location_text]))
                for c in cand_docs
            ]
            be = MatchingEngine()
            be.fit([flat_job])
            return [r.candidate_id for r in be.rank_candidates(flat_job, flat_cands, top_k=k)]

        if model == "ablation_no_weight":
            from app.engine.scoring.similarity import batch_cosine_similarity
            from app.engine.preprocessing.cleaner import clean
            import numpy as np
            vecs = engine._vectorizers
            fields = ("skills", "position", "experience", "location")
            job_texts = {f: clean(getattr(job_doc, f"{f}_text")) for f in fields}
            cand_texts = {f: [clean(getattr(c, f"{f}_text")) for c in cand_docs] for f in fields}
            scores = np.zeros(len(cand_docs))
            for f in fields:
                q = vecs[f].transform([job_texts[f]])
                m = vecs[f].transform(cand_texts[f])
                scores += 0.25 * batch_cosine_similarity(q, m)
            top_idx = np.argsort(scores)[::-1][:k]
            return [cand_docs[i].id for i in top_idx]

        if model == "ablation_no_tokenprotect":
            from app.engine.scoring.similarity import batch_cosine_similarity
            import numpy as np, re
            def clean_no_protect(text: str) -> str:
                if not text: return ""
                t = text.lower()
                t = re.sub(r"[^\w\s]", " ", t)
                return re.sub(r"\s+", " ", t).strip()
            vecs = engine._vectorizers
            fields = ("skills", "position", "experience", "location")
            weights = (0.45, 0.30, 0.15, 0.10)
            job_texts = {f: clean_no_protect(getattr(job_doc, f"{f}_text")) for f in fields}
            cand_texts = {f: [clean_no_protect(getattr(c, f"{f}_text")) for c in cand_docs] for f in fields}
            scores = np.zeros(len(cand_docs))
            for f, w in zip(fields, weights):
                q = vecs[f].transform([job_texts[f]])
                m = vecs[f].transform(cand_texts[f])
                scores += w * batch_cosine_similarity(q, m)
            top_idx = np.argsort(scores)[::-1][:k]
            return [cand_docs[i].id for i in top_idx]

        return []

    results: list[MetricResult] = []

    if req.direction == "candidate_to_job":
        job_docs = [_job_model_to_doc(j) for j in active_jobs]
        for cand in all_candidates:
            cand_doc = _candidate_model_to_doc(cand)
            relevant = _build_relevance(cand, active_jobs)
            if not relevant:
                continue
            t0 = time.perf_counter()
            ranked_ids = make_ranked_ids_c2j(cand_doc, job_docs, req.model)
            latency_ms = (time.perf_counter() - t0) * 1000
            results.append(MetricResult(
                query_id=f"cand_{cand.id}",
                precision_at_k=precision_at_k(ranked_ids, relevant, k),
                ndcg_at_k=ndcg_at_k(ranked_ids, relevant, k),
                latency_ms=round(latency_ms, 2),
            ))

    else:  # job_to_candidate
        it_jobs = [j for j in active_jobs if j.industry_cluster == "IT" and j.required_skills][:10]
        cand_docs = [_candidate_model_to_doc(c) for c in all_candidates]
        for job in it_jobs:
            job_doc = _job_model_to_doc(job)
            relevant = _build_relevance_j2c(job, all_candidates)
            if not relevant:
                continue
            t0 = time.perf_counter()
            ranked_ids = make_ranked_ids_j2c(job_doc, cand_docs, req.model)
            latency_ms = (time.perf_counter() - t0) * 1000
            results.append(MetricResult(
                query_id=f"job_{job.id}_{job.title[:25]}",
                precision_at_k=precision_at_k(ranked_ids, relevant, k),
                ndcg_at_k=ndcg_at_k(ranked_ids, relevant, k),
                latency_ms=round(latency_ms, 2),
            ))

    if not results:
        avg_p = avg_n = avg_l = 0.0
    else:
        avg_p = round(sum(r.precision_at_k for r in results) / len(results), 4)
        avg_n = round(sum(r.ndcg_at_k for r in results) / len(results), 4)
        avg_l = round(sum(r.latency_ms for r in results) / len(results), 2)

    return EvalRunResponse(
        direction=req.direction, model=req.model, top_k=k,
        results=results, avg_precision=avg_p, avg_ndcg=avg_n, avg_latency_ms=avg_l,
    )

