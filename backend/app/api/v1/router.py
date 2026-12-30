"""Aggregate all v1 endpoint routers."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.v1.endpoints import auth, jobs, matching, candidates, evaluation

v1_router = APIRouter(prefix="/api/v1")
v1_router.include_router(auth.router)
v1_router.include_router(jobs.router)
v1_router.include_router(matching.router)
v1_router.include_router(candidates.router)
v1_router.include_router(evaluation.router)
