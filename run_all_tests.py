import subprocess, sys, os

be = os.path.join(os.path.dirname(__file__), "backend")

# Clean test db
db = os.path.join(be, "test_skillmatch.db")
if os.path.exists(db):
    os.remove(db)

r = subprocess.run([sys.executable, "-m", "pytest", "tests", "-v", "--tb=short", "--no-header"],
                   cwd=be, capture_output=False)
sys.exit(r.returncode)
