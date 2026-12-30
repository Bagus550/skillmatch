"""Quick smoke test for all major endpoints."""
import urllib.request
import urllib.error
import json

BASE = "http://localhost:8000/api/v1"


def post(path, body):
    data = json.dumps(body).encode()
    req = urllib.request.Request(
        BASE + path, data=data,
        headers={"Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def get(path, token=None):
    req = urllib.request.Request(BASE + path)
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


# 1. Register
status, data = post("/auth/register", {"email": "smoke@test.dev", "password": "Test1234!", "role": "candidate"})
print(f"[{status}] Register: {data}")

# 2. Login
status, data = post("/auth/login", {"email": "smoke@test.dev", "password": "Test1234!"})
print(f"[{status}] Login token length: {len(data.get('access_token',''))}")
token = data.get("access_token", "")

# 3. Jobs list
status, data = get("/jobs?limit=3")
print(f"[{status}] Jobs: {[j['title'] for j in data]}")

# 4. Candidate-to-Job matching
status, data = post("/matching/candidate/jobs", {
    "skills": ["Python", "FastAPI", "PostgreSQL"],
    "position": "Backend Developer",
    "experience": "2 tahun backend",
    "education": "S1 Informatika",
    "location": "Jakarta",
    "top_k": 3,
})
print(f"[{status}] C2J results: {[(r['title'], r['score_total']) for r in data]}")

# 5. Job-to-Candidate (job_id=1)
status, data = get("/matching/jobs/1/candidates?top_k=3")
if isinstance(data, list):
    print(f"[{status}] J2C results: {[(r['full_name'], r['score_total']) for r in data]}")
else:
    print(f"[{status}] J2C: {data}")

# 6. Health
req = urllib.request.Request("http://localhost:8000/health")
with urllib.request.urlopen(req, timeout=5) as r:
    print(f"[{r.status}] Health: {json.loads(r.read())}")
