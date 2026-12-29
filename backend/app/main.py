"""FastAPI application entrypoint."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import v1_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── startup ──
    # Alembic handles migrations in production (CMD in Dockerfile).
    # For SQLite dev mode, create tables directly so `uvicorn app.main:app` just works.
    if settings.DATABASE_URL.startswith("sqlite"):
        from app.db.base import engine, Base
        import app.models  # noqa: F401
        Base.metadata.create_all(bind=engine)
        logger.info("SQLite tables ensured (dev mode).")
    logger.info("SkillMatch API started — ENV=%s", settings.APP_ENV)
    yield
    # ── shutdown ──
    logger.info("SkillMatch API shutting down.")


app = FastAPI(
    title="SkillMatch API",
    description="Two-Sided Job Matching System — Field-Weighted TF-IDF",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(v1_router)


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok", "version": app.version}
