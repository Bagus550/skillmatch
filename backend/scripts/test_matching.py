import urllib.request, json, time, sys

body = json.dumps({
    "skills": ["Python", "FastAPI", "PostgreSQL", "Docker"],
    "position": "Backend Developer",
    "experience": "2 tahun backend developer",
    "education": "S1 Informatika",
    "location": "Jakarta",
    "top_k": 5,
}).encode()

req = urllib.request.Request(
    "http://localhost:8000/api/v1/matching/candidate/jobs",
    data=body,
    headers={"Content-Type": "application/json"},
    method="POST",
)
t0 = time.perf_counter()
with urllib.request.urlopen(req, timeout=30) as resp:
    data = json.loads(resp.read())
elapsed = round((time.perf_counter() - t0) * 1000, 1)

print(f"HTTP round-trip : {elapsed} ms")
print(f"Engine latency  : {data[0]['latency_ms']} ms")
print()
for r in data:
    fs = r["field_scores"]
    print(f"  [{r['score_total']:.4f}] {r['title']}")
    print(f"           loc={r['location']}  type={r['type_of_work']}")
    print(f"           skills={fs['skills']}  pos={fs['position']}  exp={fs['experience']}  loc_score={fs['location']}")
    print(f"           matched={r['matched_skills']}  missing={r['missing_skills']}")
    print()
