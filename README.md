# SkillMatch — Two-Sided Job Matching System

Monorepo untuk sistem rekomendasi pekerjaan dua arah berbasis Field-Weighted TF-IDF.

```
skillmatch/
├── frontend/      React + Vite + Tailwind
└── backend/       FastAPI + SQLAlchemy + PostgreSQL
```

## Cara Menjalankan

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
cp .env.example .env          # isi DATABASE_URL dan SECRET_KEY
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env          # isi VITE_API_URL=http://localhost:8000/api/v1
npm run dev
```

## Docs
- Backend API: http://localhost:8000/docs
- Frontend: http://localhost:5173
