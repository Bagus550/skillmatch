from __future__ import annotations

from pydantic import BaseModel, Field


class EvalRunRequest(BaseModel):
    direction: str = Field(..., pattern="^(candidate_to_job|job_to_candidate)$")
    model: str = Field(..., pattern="^(proposed|baseline)$")
    top_k: int = Field(default=10, ge=1, le=50)


class MetricResult(BaseModel):
    query_id: str
    precision_at_k: float
    ndcg_at_k: float
    latency_ms: float


class EvalRunResponse(BaseModel):
    direction: str
    model: str
    top_k: int
    results: list[MetricResult]
    avg_precision: float
    avg_ndcg: float
    avg_latency_ms: float
