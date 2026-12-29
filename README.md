# SkillMatch

Sistem rekomendasi kerja dua arah (*two-sided job matching*) berbasis **Field-Weighted TF-IDF + Cosine Similarity**. Kandidat mendapat rekomendasi lowongan yang relevan; perusahaan mendapat rekomendasi kandidat yang sesuai kebutuhan — tanpa perlu login untuk mencoba matching.

---

## Daftar Isi

- [Arsitektur](#arsitektur)
- [Algoritma Matching](#algoritma-matching)
- [Struktur Proyek](#struktur-proyek)
- [Prasyarat](#prasyarat)
- [Setup & Menjalankan](#setup--menjalankan)
  - [Backend](#backend)
  - [Frontend](#frontend)
- [Konfigurasi](#konfigurasi)
- [API Endpoints](#api-endpoints)
- [Menjalankan Tes](#menjalankan-tes)
- [Catatan Pengembangan](#catatan-pengembangan)

---

## Arsitektur

```
skillmatch/
├── backend/   FastAPI + SQLAlchemy + scikit-learn
└── frontend/  React 19 + Vite + Tailwind CSS
```

Komunikasi antara frontend dan backend melalui REST API di `http://localhost:8000/api/v1`. Frontend membaca base URL dari variabel `VITE_API_URL` (default: `http://localhost:8000/api/v1`).

---

## Algoritma Matching

Skor kemiripan antara kandidat **C** dan lowongan **J** dihitung dengan rumus:

```
Score(C, J) = 0.45 × Sim(C_skills,     J_skills)
            + 0.30 × Sim(C_position,   J_position)
            + 0.15 × Sim(C_experience, J_experience)
            + 0.10 × Sim(C_location,   J_location)
```

- `Sim(·, ·)` adalah cosine similarity dari vektor TF-IDF per field.
- Bobot dikonfigurasi di `backend/.env` dan harus berjumlah 1.0.
- Engine di-fit ulang otomatis saat ada perubahan daftar lowongan aktif.

Matching bersifat **simetris** — fungsi yang sama dipakai untuk *Candidate-to-Job* maupun *Job-to-Candidate*.

---

## Struktur Proyek

```
skillmatch/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/   # auth, jobs, candidates, matching
│   │   ├── core/               # config, security (JWT)
│   │   ├── db/                 # SQLAlchemy engine & session
│   │   ├── engine/             # TF-IDF vectorizer, scorer, preprocessor
│   │   ├── models/             # ORM models (User, Job, Candidate, …)
│   │   ├── repositories/       # query layer per entitas
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/           # matching_service (orkestrasi engine)
│   │   └── main.py             # FastAPI app entrypoint
│   ├── alembic/                # migrasi database
│   ├── tests/
│   │   ├── unit/               # test scorer, similarity, token protection
│   │   └── integration/        # test API end-to-end
│   ├── .env                    # konfigurasi lokal (tidak di-commit)
│   ├── .env.example            # template konfigurasi
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── pages/              # LandingPage, DashboardPage, JobDetailPage, …
    │   ├── components/         # Badge, Button, Card, Header, Sidebar, …
    │   ├── utils/api.js        # service layer ke backend
    │   └── main.jsx
    └── package.json
```

---

## Prasyarat

| Kebutuhan | Versi |
|-----------|-------|
| Python | **3.12** (bukan 3.13/3.14 — scikit-learn belum support) |
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| Database | SQLite *(dev)* atau PostgreSQL *(production)* |

---

## Setup & Menjalankan

### Backend

**1. Buat virtual environment Python 3.12**

> Jika path proyek mengandung spasi (seperti "PROYEK AKHIR"), buat venv di path pendek:

```powershell
py -3.12 -m venv C:\skillmatch_venv
C:\skillmatch_venv\Scripts\python.exe -m ensurepip --upgrade
```

**2. Install dependencies**

```powershell
C:\skillmatch_venv\Scripts\pip3.12.exe install -r backend/requirements.txt
```

> `psycopg2-binary` hanya dibutuhkan untuk PostgreSQL. Untuk SQLite, baris ini bisa diabaikan jika gagal.

**3. Konfigurasi environment**

```powershell
copy backend\.env.example backend\.env
```

Edit `backend\.env`. Untuk dev dengan SQLite:

```env
DATABASE_URL=sqlite:///./skillmatch.db
SECRET_KEY=ganti_dengan_random_hex_32_karakter
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:5173
APP_ENV=development
```

Generate `SECRET_KEY`:
```powershell
C:\skillmatch_venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(32))"
```

**4. Jalankan backend**

```powershell
cd backend
C:\skillmatch_venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Backend berjalan di **http://localhost:8000**
- Interactive docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health

> SQLite: tabel dibuat otomatis saat startup. PostgreSQL: jalankan `alembic upgrade head` terlebih dahulu.

---

### Frontend

**1. Install dependencies**

```powershell
cd frontend
npm install
```

**2. Jalankan dev server**

```powershell
npm run dev
```

Frontend berjalan di **http://localhost:5173**

**Opsional** — Override URL backend via file `.env.local` di folder `frontend`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## Konfigurasi

Semua konfigurasi backend dibaca dari `backend/.env`. Variabel lengkap:

| Variabel | Default | Keterangan |
|----------|---------|------------|
| `DATABASE_URL` | `sqlite:///./skillmatch_dev.db` | SQLite atau PostgreSQL connection string |
| `SECRET_KEY` | *(wajib diganti)* | Secret untuk signing JWT |
| `ALGORITHM` | `HS256` | Algoritma JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Masa berlaku token (menit) |
| `CORS_ORIGINS` | `http://localhost:5173` | Origins yang diizinkan, pisah koma |
| `APP_ENV` | `development` | Environment label |
| `WEIGHT_SKILLS` | `0.45` | Bobot field skills dalam scoring |
| `WEIGHT_POSITION` | `0.30` | Bobot field posisi |
| `WEIGHT_EXPERIENCE` | `0.15` | Bobot field pengalaman |
| `WEIGHT_LOCATION` | `0.10` | Bobot field lokasi |

> Keempat bobot harus berjumlah `1.0` persis — backend akan error saat startup jika tidak.

---

## API Endpoints

Base URL: `http://localhost:8000/api/v1`

### Auth

| Method | Path | Deskripsi |
|--------|------|-----------|
| `POST` | `/auth/register` | Daftar akun baru (`role`: `candidate` atau `company`) |
| `POST` | `/auth/login` | Login, mendapat JWT token |

### Candidates

| Method | Path | Auth | Deskripsi |
|--------|------|------|-----------|
| `GET` | `/candidates/me` | ✅ | Ambil profil kandidat milik user yang login |
| `PUT` | `/candidates/me` | ✅ | Buat atau update profil kandidat |

### Jobs

| Method | Path | Deskripsi |
|--------|------|-----------|
| `GET` | `/jobs` | List lowongan aktif. Query params: `skip`, `limit`, `industry`, `location` |
| `GET` | `/jobs/{job_id}` | Detail satu lowongan |

### Matching

| Method | Path | Deskripsi |
|--------|------|-----------|
| `POST` | `/matching/candidate/jobs` | **Candidate Mode** — submit profil kandidat, dapat ranked jobs |
| `GET` | `/matching/jobs/{job_id}/candidates` | **Company Mode** — ranked kandidat untuk job ID tertentu |
| `POST` | `/matching/requirement/candidates` | **Company Mode (stateless)** — submit requirement, dapat ranked kandidat tanpa membuat lowongan |

**Contoh request `POST /matching/candidate/jobs`:**

```json
{
  "skills": ["Python", "FastAPI", "PostgreSQL"],
  "position": "Backend Engineer",
  "experience": "2 tahun pengalaman di startup fintech",
  "education": "S1 Teknik Informatika",
  "location": "Jakarta",
  "top_k": 10
}
```

**Contoh response:**

```json
[
  {
    "job_id": 42,
    "title": "Backend Developer",
    "company_name": "PT Maju Jaya",
    "location": "Jakarta",
    "score_total": 0.7812,
    "field_scores": {
      "skills": 0.91,
      "position": 0.85,
      "experience": 0.60,
      "location": 1.00
    },
    "matched_skills": ["Python", "FastAPI"],
    "missing_skills": ["PostgreSQL"],
    "latency_ms": 23.4
  }
]
```

---

## Menjalankan Tes

```powershell
cd backend
C:\skillmatch_venv\Scripts\python.exe -m pytest tests/ -v
```

Unit test ada di `tests/unit/` (scorer, similarity, token protection). Integration test ada di `tests/integration/` (API endpoint end-to-end).

---

## Catatan Pengembangan

- **Python 3.14 tidak didukung** — scikit-learn dan psycopg2-binary belum menyediakan wheel untuk Python 3.14. Gunakan Python 3.12.
- **Path dengan spasi** — Windows kadang gagal generate `pip.exe` di venv yang ada di path dengan spasi. Solusinya buat venv di path pendek seperti `C:\skillmatch_venv`.
- **Engine di-refit otomatis** — `MatchingEngine` di-fit ulang di memori setiap kali ada perubahan pada daftar job aktif. Untuk corpus besar, pertimbangkan cache ke disk.
- **Mock data di frontend** — beberapa halaman masih menggunakan data dari `src/data/mock*.js`. Koneksi penuh ke backend dilakukan via `src/utils/api.js`.
- **PostgreSQL untuk production** — ganti `DATABASE_URL` ke connection string PostgreSQL dan jalankan `alembic upgrade head` untuk migrasi skema.
