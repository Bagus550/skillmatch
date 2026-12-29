/**
 * API service layer — prepared for future FastAPI backend integration.
 * Currently returns mock data. Swap BASE_URL and remove mock returns
 * once the backend is running.
 *
 * Base URL is read from the Vite env variable VITE_API_URL.
 * Fallback: http://localhost:8000/api/v1
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

/**
 * Generic fetch wrapper with consistent error handling.
 * @param {string} path   - Relative path, e.g. "/jobs"
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function apiFetch(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}: ${body}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Matching endpoints
// ---------------------------------------------------------------------------

/**
 * Candidate-to-Job: request ranked job recommendations for a candidate profile.
 * @param {{ skills: string[], position: string, location: string, experience: string, education: string }} profile
 * @param {{ topK?: number }} [options]
 */
export async function getJobRecommendations(profile, { topK = 10 } = {}) {
  return apiFetch(`/matching/candidate/jobs?top_k=${topK}`, {
    method: "POST",
    body: JSON.stringify(profile),
  });
}

/**
 * Job-to-Candidate: request ranked candidate recommendations for a job requirement.
 * @param {string} jobId
 * @param {{ topK?: number }} [options]
 */
export async function getCandidateRecommendations(jobId, { topK = 10 } = {}) {
  return apiFetch(`/matching/jobs/${jobId}/candidates?top_k=${topK}`);
}

/**
 * Run a matching query for a manually entered job requirement (Company Mode).
 * @param {{ title: string, description: string, skills: string[], experience: string, education: string, location?: string }} requirement
 * @param {{ topK?: number }} [options]
 */
export async function matchRequirementToCandidates(requirement, { topK = 10 } = {}) {
  return apiFetch(`/matching/requirement/candidates?top_k=${topK}`, {
    method: "POST",
    body: JSON.stringify(requirement),
  });
}

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------

/** @param {{ page?: number, limit?: number, industry?: string, location?: string }} [params] */
export async function getJobs(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")),
  ).toString();
  return apiFetch(`/jobs${qs ? "?" + qs : ""}`);
}

/** @param {string} jobId */
export async function getJobById(jobId) {
  return apiFetch(`/jobs/${jobId}`);
}

// ---------------------------------------------------------------------------
// Evaluation
// ---------------------------------------------------------------------------

/**
 * Trigger evaluation pipeline on the backend.
 * @param {{ direction: "candidate_to_job" | "job_to_candidate", model: "proposed" | "baseline" }} params
 */
export async function runEvaluation(params) {
  return apiFetch("/evaluation/run", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

/** Fetch the latest cached evaluation results. */
export async function getEvaluationResults() {
  return apiFetch("/evaluation/results");
}

// ---------------------------------------------------------------------------
// Candidates (authenticated, used by candidate's own session)
// ---------------------------------------------------------------------------

export async function getCandidateProfile() {
  return apiFetch("/candidates/me");
}

/** @param {object} profileData */
export async function updateCandidateProfile(profileData) {
  return apiFetch("/candidates/me", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
}
