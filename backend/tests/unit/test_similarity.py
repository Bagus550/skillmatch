"""Unit tests for cosine similarity helpers."""

import numpy as np
import pytest
from scipy.sparse import csr_matrix

from app.engine.scoring.similarity import cosine_similarity_sparse, batch_cosine_similarity


def test_identical_vectors_return_1():
    v = csr_matrix([[1.0, 0.5, 0.3]])
    assert cosine_similarity_sparse(v, v) == pytest.approx(1.0, abs=1e-6)


def test_orthogonal_vectors_return_0():
    a = csr_matrix([[1.0, 0.0]])
    b = csr_matrix([[0.0, 1.0]])
    assert cosine_similarity_sparse(a, b) == pytest.approx(0.0, abs=1e-6)


def test_zero_vector_returns_0():
    a = csr_matrix([[0.0, 0.0]])
    b = csr_matrix([[1.0, 2.0]])
    assert cosine_similarity_sparse(a, b) == 0.0


def test_result_never_nan():
    a = csr_matrix([[0.0, 0.0]])
    b = csr_matrix([[0.0, 0.0]])
    result = cosine_similarity_sparse(a, b)
    assert not np.isnan(result)


def test_batch_cosine_shape():
    query = csr_matrix([[1.0, 0.5, 0.0]])
    corpus = csr_matrix([[1.0, 0.5, 0.0],
                         [0.0, 0.0, 1.0],
                         [0.5, 0.5, 0.5]])
    sims = batch_cosine_similarity(query, corpus)
    assert sims.shape == (3,)
    assert sims[0] == pytest.approx(1.0, abs=1e-6)
    assert sims[1] == pytest.approx(0.0, abs=1e-6)


def test_batch_zero_query_returns_all_zeros():
    query = csr_matrix([[0.0, 0.0, 0.0]])
    corpus = csr_matrix([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]])
    sims = batch_cosine_similarity(query, corpus)
    assert all(s == 0.0 for s in sims)


def test_values_clipped_to_0_1():
    sims = batch_cosine_similarity(
        csr_matrix([[1.0, 1.0]]),
        csr_matrix([[1.0, 1.0], [-1.0, -1.0]])
    )
    assert all(0.0 <= s <= 1.0 for s in sims)
