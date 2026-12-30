from __future__ import annotations

from pydantic import BaseModel, Field

# Supported model variants:
# proposed          - full field-weighted model (AGENTS.md weights)
# baseline          - flat tags concatenation (Fitria et al. 2024 approach)
# ablation_no_weight - equal weight 0.25 per field (no field weighting)
# ablation_no_tokenprotect - proposed but without technical token protection
# ablation_no_skillgap  - proposed but score only, no skill gap analysis (same scoring, metadata only)
MODEL_PATTERN = (
    r"^(proposed|baseline|ablation_no_weight|ablation_no_tokenprotect|ablation_no_skillgap)$"
)


class EvalRunRequest(BaseModel):
    direction: str = Field(..., pattern=r"^(candidate_to_job|job_to_candidate)$")
    model: str = Field(..., pattern=MODEL_PATTERN)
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
