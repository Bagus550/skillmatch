#!/bin/sh
set -e

echo "==> Waiting for database..."
python - <<'PYEOF'
import time, sys, os
from sqlalchemy import create_engine, text

url = os.environ.get('DATABASE_URL', '')
if not url:
    print('DATABASE_URL not set, skipping wait.')
    sys.exit(0)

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
print('Database not ready after 60s.')
sys.exit(1)
PYEOF

echo "==> Checking migration state..."
python - <<'PYEOF'
import os, subprocess
from sqlalchemy import create_engine, inspect

url = os.environ.get('DATABASE_URL', '')
engine = create_engine(url)
insp = inspect(engine)
tables = insp.get_table_names()

if 'users' in tables and 'alembic_version' not in tables:
    print('Tables exist but no alembic_version -- stamping head.')
    subprocess.run(['python', '-m', 'alembic', 'stamp', 'head'], check=True)
else:
    print('Migration state OK.')
PYEOF

echo "==> Running Alembic migrations..."
python -m alembic upgrade head

echo "==> Importing dataset..."
python scripts/import_dataset.py \
    --jobs /app/dataset/id-jobs-merged.xlsx \
    --candidates /app/dataset/synthetic_candidates.csv

echo "==> Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
