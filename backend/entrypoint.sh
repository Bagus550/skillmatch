#!/bin/sh
set -e

echo "==> DATABASE_URL set: $([ -n "$DATABASE_URL" ] && echo YES || echo NO)"
echo "==> APP_ENV: ${APP_ENV:-not set}"

# ── 1. Wait for database ──────────────────────────────────────────────────────
if [ -z "$DATABASE_URL" ]; then
  echo "WARNING: DATABASE_URL is not set. Skipping DB wait, migration, and import."
else
  echo "==> Waiting for database to be ready..."
  python - <<'PYEOF'
import time, sys, os
from sqlalchemy import create_engine, text

url = os.environ['DATABASE_URL']
engine = create_engine(url)
for i in range(30):
    try:
        with engine.connect() as conn:
            conn.execute(text('SELECT 1'))
        print('Database is ready.')
        sys.exit(0)
    except Exception as e:
        print(f'  Attempt {i+1}/30: {e}')
        time.sleep(2)
print('ERROR: Database not ready after 60s.')
sys.exit(1)
PYEOF

  # ── 2. Stamp alembic if tables exist without version tracking ──────────────
  echo "==> Checking Alembic state..."
  python - <<'PYEOF'
import os, subprocess
from sqlalchemy import create_engine, inspect, text

url = os.environ['DATABASE_URL']
engine = create_engine(url)
insp = inspect(engine)
tables = insp.get_table_names()
print(f'Existing tables: {tables}')

if 'users' in tables and 'alembic_version' not in tables:
    print('Tables exist without alembic_version -- stamping head to skip initial migration.')
    subprocess.run(['python', '-m', 'alembic', 'stamp', 'head'], check=True)
else:
    print('Alembic state OK.')
PYEOF

  # ── 3. Run migrations ──────────────────────────────────────────────────────
  echo "==> Running Alembic upgrade head..."
  python -m alembic upgrade head

  # ── 4. Import dataset (idempotent) ─────────────────────────────────────────
  echo "==> Importing dataset..."
  python scripts/import_dataset.py \
      --jobs /app/dataset/id-jobs-merged.xlsx \
      --candidates /app/dataset/synthetic_candidates.csv
fi

# ── 5. Start API server ────────────────────────────────────────────────────
echo "==> Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
