"""
Cosine similarity helpers for sparse TF-IDF matrices.

Policy for empty / zero-norm vectors
--------------------------------------
If a candidate field or a job field produces a zero-length TF-IDF vector
(e.g. field is empty or all tokens are filtered out), the similarity for
that field is defined as 0.0. This is explicitly logged and never returns NaN.
"""

from __future__ import annotations

import numpy as np
from scipy.sparse import issparse, spmatrix


def cosine_similarity_sparse(vec_a, vec_b) -> float:
    """
    Cosine similarity between two sparse (1, n) vectors.

    Returns 0.0 when either vector has zero norm.
    """
    if issparse(vec_a):
        norm_a = float(np.sqrt(vec_a.multiply(vec_a).sum()))
    else:
        norm_a = float(np.linalg.norm(vec_a))

    if issparse(vec_b):
        norm_b = float(np.sqrt(vec_b.multiply(vec_b).sum()))
    else:
        norm_b = float(np.linalg.norm(vec_b))

    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0

    if issparse(vec_a) and issparse(vec_b):
        dot = float(vec_a.multiply(vec_b).sum())
    else:
        dot = float(np.dot(np.asarray(vec_a).ravel(), np.asarray(vec_b).ravel()))

    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


def batch_cosine_similarity(query_vec, corpus_matrix) -> np.ndarray:
    """
    Cosine similarity between one query vector and a matrix of corpus vectors.

    Returns a 1-D array of shape (n_corpus,) with values in [0.0, 1.0].
    Zero-norm vectors produce 0.0 similarity.

    Parameters
    ----------
    query_vec : sparse (1, vocab) or dense (vocab,)
    corpus_matrix : sparse (n, vocab) or dense (n, vocab)
    """
    if issparse(query_vec):
        q_norm = float(np.sqrt(query_vec.multiply(query_vec).sum()))
    else:
        q_norm = float(np.linalg.norm(query_vec))

    if q_norm == 0.0:
        n = corpus_matrix.shape[0]
        return np.zeros(n, dtype=float)

    if issparse(corpus_matrix):
        # Row norms of corpus
        norms = np.sqrt(np.asarray(corpus_matrix.multiply(corpus_matrix).sum(axis=1)).ravel())
        # Dot products
        if issparse(query_vec):
            dots = np.asarray(corpus_matrix.dot(query_vec.T).todense()).ravel()
        else:
            dots = corpus_matrix.dot(query_vec).ravel()
    else:
        norms = np.linalg.norm(corpus_matrix, axis=1)
        dots = corpus_matrix.dot(np.asarray(query_vec).ravel())

    # Safe division
    with np.errstate(divide="ignore", invalid="ignore"):
        sims = np.where(norms == 0.0, 0.0, dots / (q_norm * norms))

    return np.clip(sims, 0.0, 1.0)
