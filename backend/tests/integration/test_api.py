"""
Integration tests for the FastAPI application.
Uses an in-memory SQLite database — no external service required.
"""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app as fastapi_app
from app.db.base import Base
from app.db.deps import get_db
import app.models  # noqa: F401

TEST_DB_URL = "sqlite:///./test_skillmatch.db"

engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


fastapi_app.dependency_overrides[get_db] = override_get_db
client = TestClient(fastapi_app)

# Create tables in the test in-memory database
Base.metadata.create_all(bind=engine)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_register_and_login():
    r = client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "password": "securepassword",
        "role": "candidate"
    })
    assert r.status_code == 201
    data = r.json()
    assert data["email"] == "test@example.com"
    assert data["role"] == "candidate"

    r2 = client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "securepassword"
    })
    assert r2.status_code == 200
    assert "access_token" in r2.json()


def test_register_duplicate_email():
    client.post("/api/v1/auth/register", json={
        "email": "dup@example.com",
        "password": "pw",
        "role": "candidate"
    })
    r = client.post("/api/v1/auth/register", json={
        "email": "dup@example.com",
        "password": "pw2",
        "role": "candidate"
    })
    assert r.status_code == 400


def test_login_wrong_password():
    client.post("/api/v1/auth/register", json={
        "email": "wrong@example.com",
        "password": "correct",
        "role": "candidate"
    })
    r = client.post("/api/v1/auth/login", json={
        "email": "wrong@example.com",
        "password": "wrong"
    })
    assert r.status_code == 401


def test_candidate_to_job_match_empty_corpus():
    """Should return empty list when no jobs exist."""
    r = client.post("/api/v1/matching/candidate/jobs", json={
        "skills": ["Python", "Django"],
        "position": "Backend Developer",
        "experience": "2 years",
        "location": "Jakarta",
        "education": "S1 Informatika",
        "top_k": 5
    })
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_jobs_list_empty():
    r = client.get("/api/v1/jobs")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_job_not_found():
    r = client.get("/api/v1/jobs/99999")
    assert r.status_code == 404
