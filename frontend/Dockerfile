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

RUN apk add --no-cache gettext

COPY nginx.conf /etc/nginx/nginx.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

# BACKEND_HOST default "backend" untuk docker-compose lokal.
# Di Dokploy set env var BACKEND_HOST=skillmatch-backend-irzmva
ENV BACKEND_HOST=backend

# envsubst hanya untuk ${BACKEND_HOST} — variabel nginx lain ($host, $uri, dll.) dibiarkan
CMD ["/bin/sh", "-c", "envsubst '${BACKEND_HOST}' < /etc/nginx/nginx.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
