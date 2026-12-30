#!/bin/sh
set -e

echo "==> Waiting for database to be ready..."
python -c "
import time, sys
from sqlalchemy import create_engine, text
import os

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
print('Database not ready after 60s, exiting.')
sys.exit(1)
"

echo "==> Running Alembic migrations..."
# If tables already exist but alembic_version doesn't (pre-Alembic deploy),
# stamp as head so upgrade head becomes a no-op for existing tables.
python -c "
from sqlalchemy import create_engine, inspect, text
import os, subprocess

url = os.environ.get('DATABASE_URL', '')
engine = create_engine(url)
insp = inspect(engine)
tables = insp.get_table_names()

if 'users' in tables and 'alembic_version' not in tables:
    print('Tables exist without alembic_version â€” stamping head.')
    subprocess.run(['python', '-m', 'alembic', 'stamp', 'head'], check=True)
"
python -m alembic upgrade head

echo "==> Importing dataset (idempotent)..."
python scripts/import_dataset.py \
    --jobs /app/dataset/id-jobs-merged.xlsx \
    --candidates /app/dataset/synthetic_candidates.csv

echo "==> Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
