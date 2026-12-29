# Deploy ke Dokploy

Panduan ini mengasumsikan Dokploy sudah berjalan di VPS Anda.

## Arsitektur

```
Internet → Dokploy Traefik (HTTPS) → frontend:80 (Nginx)
                                           ↓ proxy /api/*
                                      backend:8000 (FastAPI)
                                           ↓
                                      db:5432 (PostgreSQL)
```

Semua traffic publik masuk melalui satu port (80/443) ke container frontend.
Backend dan database tidak terekspos langsung ke internet.

---

## Langkah 1 — Push ke Git

Pastikan monorepo ini sudah di-push ke GitHub/GitLab:

```bash
git init          # jika belum
git add .
git commit -m "initial"
git remote add origin https://github.com/YOURUSER/skillmatch.git
git push -u origin main
```

Pastikan `.env` **tidak** ter-commit (sudah ada di `.gitignore`).

---

## Langkah 2 — Buat Project di Dokploy

1. Buka Dokploy dashboard → **Projects** → **New Project** → beri nama `skillmatch`.

---

## Langkah 3 — Tambahkan Service: Database

1. Di dalam project → **Add Service** → **Database** → pilih **PostgreSQL 17**.
2. Beri nama: `db`.
3. Catat nama database, user, password yang dibuat Dokploy (atau isi sendiri).

---

## Langkah 4 — Tambahkan Service: Backend

1. **Add Service** → **Application** → beri nama `backend`.
2. Source: **Git** → masukkan URL repo → branch `main`.
3. **Build Path**: `./backend` (sub-direktori).
4. **Dockerfile Path**: `./backend/Dockerfile`.
5. **Environment Variables** (isi di tab Env Dokploy):

```env
DATABASE_URL=postgresql://skillmatch:PASSWORD@db:5432/skillmatch_db
SECRET_KEY=isi_secret_key_panjang_dan_acak
CORS_ORIGINS=https://YOURDOMAIN.com
APP_ENV=production
```

> Ganti `PASSWORD` dengan password database dari langkah 3.
> Ganti `YOURDOMAIN.com` dengan domain Anda.

6. **Port**: Di tab **"General"** atau **"Ports"** Dokploy, isi **Container Port: `8000`**.
   Jangan centang "Expose to internet" / jangan tambahkan port publik — backend hanya diakses internal oleh nginx frontend, bukan langsung dari luar.
7. **Healthcheck**: `GET /health` (opsional, dianjurkan).
8. Jangan tambahkan domain publik ke service ini — traffic hanya lewat frontend nginx.

---

## Langkah 5 — Tambahkan Service: Frontend

1. **Add Service** → **Application** → beri nama `frontend`.
2. Source: **Git** → URL repo yang sama → branch `main`.
3. **Build Path**: `./frontend`.
4. **Dockerfile Path**: `./frontend/Dockerfile`.
5. **Environment Variables**:

```env
# Tidak perlu VITE_API_URL — nginx.conf sudah proxy /api/ ke backend:8000
```

6. **Port**: `80`.
7. **Domain**: tambahkan domain publik Anda (misal `skillmatch.yourdomain.com`).
8. Aktifkan **HTTPS / Let's Encrypt** di Dokploy → Dokploy Traefik otomatis mengurus sertifikat.

---

## Langkah 6 — Deploy

1. Klik **Deploy** pada service `backend` terlebih dahulu (tunggu hingga healthy).
2. Klik **Deploy** pada service `frontend`.

Dokploy akan:
- Build Docker image masing-masing
- Jalankan `alembic upgrade head` (dari CMD backend Dockerfile)
- Start semua container

---

## Langkah 7 — Import Dataset (Opsional)

Setelah backend berjalan, import data lowongan:

```bash
# Di server, masuk ke container backend
docker exec -it <backend_container_id> sh

# Jalankan import (file CSV harus tersedia atau di-mount ke container)
python scripts/import_jobs.py --file /data/job-vacancy-dataset.csv --limit 10000
```

Atau upload CSV melalui volume yang di-mount.

---

## Variabel Lingkungan Lengkap

### Backend

| Variable | Deskripsi | Contoh |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@db:5432/skillmatch_db` |
| `SECRET_KEY` | JWT signing secret (min 32 chars) | `python -c "import secrets; print(secrets.token_hex(32))"` |
| `CORS_ORIGINS` | Allowed origins, comma-separated | `https://skillmatch.example.com` |
| `APP_ENV` | Environment label | `production` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT expiry | `60` |

### Frontend (Build-time, via Dokploy build args)

| Variable | Deskripsi | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `/api/v1` (relative, diproxy oleh nginx) |

Jika frontend dan backend berada di domain yang sama (dianjurkan), biarkan `VITE_API_URL` kosong — nginx akan proxy secara otomatis.

Jika backend di domain terpisah, set `VITE_API_URL=https://api.yourdomain.com/api/v1` sebagai **build arg** di Dokploy.

---

## Troubleshooting

| Gejala | Kemungkinan penyebab | Solusi |
|---|---|---|
| `/api/v1/...` → 502 Bad Gateway | Backend belum ready | Cek logs backend, pastikan healthcheck `/health` → 200 |
| `alembic upgrade head` gagal | DATABASE_URL salah atau db belum siap | Cek env variable dan healthcheck db |
| CORS error di browser | CORS_ORIGINS tidak sesuai domain | Set `CORS_ORIGINS=https://YOURDOMAIN.com` |
| Frontend halaman putih | JavaScript error di console | Cek browser console; pastikan build berhasil |
| Rekomendasi kosong | Tidak ada data job di database | Jalankan import_jobs.py |

---

## Development Lokal dengan Docker Compose

```bash
# Di root monorepo
cp .env.example .env        # isi POSTGRES_PASSWORD dan SECRET_KEY
docker-compose up --build
```

Buka http://localhost (frontend) dan http://localhost/docs (API docs).

> **Catatan:** docker-compose.yml ini untuk development lokal.
> Di Dokploy, gunakan pendekatan per-service di atas agar Dokploy mengurus networking, volume, dan TLS.
