#!/bin/sh
set -e

echo "==> DATABASE_URL set: $([ -n "$DATABASE_URL" ] && echo YES || echo NO)"
echo "==> APP_ENV: ${APP_ENV:-not set}"

if [ -z "$DATABASE_URL" ]; then
  echo "WARNING: DATABASE_URL not set. Skipping DB steps."
else
  echo "==> Waiting for database..."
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

  echo "==> Stamping Alembic to head (safe if tables already exist)..."
  python - <<'PYEOF'
import os, subprocess
from sqlalchemy import create_engine, inspect, text

url = os.environ['DATABASE_URL']
engine = create_engine(url)
insp = inspect(engine)
tables = insp.get_table_names()
print(f'Tables found: {sorted(tables)}')

# Check current alembic revision
current_rev = None
if 'alembic_version' in tables:
    with engine.connect() as conn:
        row = conn.execute(text('SELECT version_num FROM alembic_version')).fetchone()
        current_rev = row[0] if row else None

print(f'Current alembic revision: {current_rev}')

if current_rev is None and 'users' in tables:
    # Tables exist but no revision recorded — stamp so upgrade becomes no-op
    print('Stamping head...')
    subprocess.run(['python', '-m', 'alembic', 'stamp', 'head'], check=True)
    print('Stamped.')
else:
    print('Alembic state OK, proceeding to upgrade.')
PYEOF

  echo "==> Running Alembic upgrade head..."
  python -m alembic upgrade head

  echo "==> Importing dataset..."
  python scripts/import_dataset.py \
      --jobs /app/dataset/id-jobs-merged.xlsx \
      --candidates /app/dataset/synthetic_candidates.csv
fi

echo "==> Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
