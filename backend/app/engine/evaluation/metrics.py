"""
Evaluation metrics: Precision@K and NDCG@K.

Both functions accept binary relevance labels (0 or 1).
Graded relevance can be passed as floats if needed; DCG formula remains valid.

All inputs are validated to avoid silent division-by-zero.
"""

from __future__ import annotations

import math


def precision_at_k(ranked_ids: list[int], relevant_ids: set[int], k: int) -> float:
    """
    Precision@K = (relevant items in top-K) / K

    Returns 0.0 if K == 0 or ranked_ids is empty.
    """
    if k <= 0 or not ranked_ids:
        return 0.0
    top_k = ranked_ids[:k]
    hits = sum(1 for doc_id in top_k if doc_id in relevant_ids)
    return hits / k


def ndcg_at_k(
    ranked_ids: list[int],
    relevant_ids: set[int],
    k: int,
    *,
    relevance_scores: dict[int, float] | None = None,
) -> float:
    """
    NDCG@K using binary relevance by default.

    If relevance_scores is provided, graded relevance is used for DCG.
    IDCG is computed from the ideal ranking of the same relevance scores.

    Returns 0.0 if no relevant documents exist.
    """
    if k <= 0 or not ranked_ids or not relevant_ids:
        return 0.0

    def gain(doc_id: int) -> float:
        if doc_id not in relevant_ids:
            return 0.0
        if relevance_scores:
            return relevance_scores.get(doc_id, 1.0)
        return 1.0

    # DCG
    dcg = 0.0
    for i, doc_id in enumerate(ranked_ids[:k], start=1):
        dcg += gain(doc_id) / math.log2(i + 1)

    # IDCG — ideal ranking: all relevant docs first, sorted by gain desc
    if relevance_scores:
        ideal_gains = sorted(
            (relevance_scores.get(rid, 1.0) for rid in relevant_ids if rid in relevant_ids),
            reverse=True,
        )
    else:
        ideal_gains = [1.0] * len(relevant_ids)

    idcg = 0.0
    for i, g in enumerate(ideal_gains[:k], start=1):
        idcg += g / math.log2(i + 1)

    if idcg == 0.0:
        return 0.0

    return dcg / idcg


def mean_reciprocal_rank(ranked_ids: list[int], relevant_ids: set[int]) -> float:
    """
    MRR = 1 / (rank of first relevant document).
    Returns 0.0 if no relevant document is found.
    """
    for i, doc_id in enumerate(ranked_ids, start=1):
        if doc_id in relevant_ids:
            return 1.0 / i
    return 0.0
