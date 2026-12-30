/**
 * API service layer — connects to the FastAPI backend.
 *
 * Base URL is read from the Vite env variable VITE_API_URL.
 * Falls back to /api/v1 (relative) so the same build works behind a
 * reverse-proxy where frontend and backend share the same host.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";

async function apiFetch(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${body || res.statusText}`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

/**
 * Candidate-to-Job stateless match.
 * @param {{ skills: string[], position: string, experience: string, location: string, education: string, top_k?: number }} payload
 */
export async function getJobRecommendations(payload) {
  return apiFetch("/matching/candidate/jobs", {
    method: "POST",
    body: JSON.stringify({ top_k: 10, ...payload }),
  });
}

/**
 * Job-to-Candidate: ranked candidates for a stored job.
 * @param {number} jobId
 * @param {number} topK
 */
export async function getCandidateRecommendations(jobId, topK = 10) {
  return apiFetch(`/matching/jobs/${jobId}/candidates?top_k=${topK}`);
}

/**
 * Company Mode: stateless job requirement → ranked candidates.
 * @param {{ title: string, description?: string, skills: string[], experience?: string, education?: string, location?: string, top_k?: number }} payload
 */
export async function matchRequirementToCandidates(payload) {
  return apiFetch("/matching/requirement/candidates", {
    method: "POST",
    body: JSON.stringify({ top_k: 10, ...payload }),
  });
}

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------

/** @param {{ page?: number, limit?: number, industry?: string, location?: string }} params */
export async function getJobs(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")),
  ).toString();
  return apiFetch(`/jobs${qs ? "?" + qs : ""}`);
}

/** @param {number} jobId */
export async function getJobById(jobId) {
  return apiFetch(`/jobs/${jobId}`);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function register(email, password, role = "candidate") {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, role }),
  });
}

export async function login(email, password) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// ---------------------------------------------------------------------------
// Candidate profile (authenticated)
// ---------------------------------------------------------------------------

export async function getCandidateProfile(token) {
  return apiFetch("/candidates/me", { headers: { Authorization: `Bearer ${token}` } });
}

export async function updateCandidateProfile(token, profileData) {
  return apiFetch("/candidates/me", {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(profileData),
  });
}

// ---------------------------------------------------------------------------
// Evaluation (Research)
// ---------------------------------------------------------------------------

export async function getEvaluationStats() {
  return apiFetch("/evaluation/stats");
}

/**
 * @param {{ direction: "candidate_to_job"|"job_to_candidate", model: "proposed"|"baseline", top_k?: number }} payload
 */
export async function runEvaluation(payload) {
  return apiFetch("/evaluation/run", {
    method: "POST",
    body: JSON.stringify({ top_k: 10, ...payload }),
  });
}

export async function healthCheck() {
  return apiFetch("/health".replace("/api/v1", ""));
}
