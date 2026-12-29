"""Unit tests for evaluation metrics."""

import pytest
from app.engine.evaluation.metrics import precision_at_k, ndcg_at_k, mean_reciprocal_rank


def test_precision_perfect():
    assert precision_at_k([1, 2, 3], {1, 2, 3}, k=3) == pytest.approx(1.0)


def test_precision_zero():
    assert precision_at_k([4, 5, 6], {1, 2, 3}, k=3) == pytest.approx(0.0)


def test_precision_partial():
    assert precision_at_k([1, 4, 2], {1, 2, 3}, k=3) == pytest.approx(2 / 3)


def test_precision_k_larger_than_ranked():
    assert precision_at_k([1, 2], {1, 2, 3}, k=5) == pytest.approx(2 / 5)


def test_precision_k_zero():
    assert precision_at_k([1, 2, 3], {1, 2, 3}, k=0) == 0.0


def test_ndcg_perfect():
    result = ndcg_at_k([1, 2, 3], {1, 2, 3}, k=3)
    assert result == pytest.approx(1.0, abs=1e-6)


def test_ndcg_zero():
    assert ndcg_at_k([4, 5, 6], {1, 2, 3}, k=3) == pytest.approx(0.0)


def test_ndcg_no_relevant():
    assert ndcg_at_k([1, 2, 3], set(), k=3) == pytest.approx(0.0)


def test_mrr_first_position():
    assert mean_reciprocal_rank([1, 2, 3], {1}) == pytest.approx(1.0)


def test_mrr_third_position():
    assert mean_reciprocal_rank([2, 3, 1], {1}) == pytest.approx(1 / 3)


def test_mrr_not_found():
    assert mean_reciprocal_rank([2, 3, 4], {1}) == 0.0


def test_weights_sum_to_one():
    """Matching weights must sum exactly to 1.0."""
    from app.core.config import settings
    total = settings.WEIGHT_SKILLS + settings.WEIGHT_POSITION + settings.WEIGHT_EXPERIENCE + settings.WEIGHT_LOCATION
    assert abs(total - 1.0) < 1e-9


def test_score_in_range():
    """Score(C,J) must always be in [0, 1]."""
    from app.engine.scoring.matcher import MatchingEngine, CandidateDoc, JobDoc
    engine = MatchingEngine()
    jobs = [
        JobDoc(id=1, title="Backend Dev", skills_text="Python Flask", position_text="backend developer",
               experience_text="2 years", location_text="Jakarta", required_skills=["Python", "Flask"])
    ]
    engine.fit(jobs)
    cand = CandidateDoc(id=1, skills_text="Python Django", position_text="backend developer",
                        experience_text="2 years python", location_text="Jakarta")
    results = engine.rank_jobs(cand, jobs, top_k=5)
    for r in results:
        assert 0.0 <= r.score_total <= 1.0, f"Score out of range: {r.score_total}"


def test_inactive_jobs_filtered():
    """Inactive jobs must not appear in rank_jobs results."""
    from app.engine.scoring.matcher import MatchingEngine, CandidateDoc, JobDoc
    engine = MatchingEngine()
    jobs = [
        JobDoc(id=1, title="Active Job", skills_text="Python", position_text="developer",
               experience_text="", location_text="", is_active=True, required_skills=["Python"]),
        JobDoc(id=2, title="Closed Job", skills_text="Python", position_text="developer",
               experience_text="", location_text="", is_active=False, required_skills=["Python"]),
    ]
    engine.fit(jobs)
    cand = CandidateDoc(id=1, skills_text="Python", position_text="developer",
                        experience_text="", location_text="")
    results = engine.rank_jobs(cand, jobs)
    ids = [r.job_id for r in results]
    assert 2 not in ids, "Inactive job must not appear in results"
    assert 1 in ids
