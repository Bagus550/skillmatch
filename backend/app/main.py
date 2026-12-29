"""FastAPI application entrypoint."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import v1_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="SkillMatch API",
    description="Two-Sided Job Matching System — Field-Weighted TF-IDF",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(v1_router)


@app.on_event("startup")
async def startup() -> None:
    # Create tables for SQLite dev mode (Alembic handles PostgreSQL migrations)
    if settings.DATABASE_URL.startswith("sqlite"):
        from app.db.base import engine, Base
        import app.models  # noqa: F401 — register all models with metadata
        Base.metadata.create_all(bind=engine)
        logger.info("SQLite tables created (dev mode).")
    logger.info("SkillMatch API started. ENV=%s", settings.APP_ENV)


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok", "version": app.version}
