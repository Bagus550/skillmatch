# ── Stage 1: build ──────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

RUN npm config set fetch-timeout 300000 && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 120000 && \
    npm config set fetch-retries 5

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# VITE_API_URL sengaja dikosongkan — nginx proxy /api/ ke backend
RUN npm run build

# ── Stage 2: serve with Nginx ────────────────────────────────────────────────
FROM nginx:alpine

# envsubst tersedia di nginx:alpine via gettext
RUN apk add --no-cache gettext

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# nginx:alpine official image menjalankan /docker-entrypoint.sh yang otomatis
# memproses semua file di /etc/nginx/templates/ dengan envsubst.
# BACKEND_HOST default ke "backend" (cocok untuk docker-compose lokal).
ENV BACKEND_HOST=backend

CMD ["nginx", "-g", "daemon off;"]
