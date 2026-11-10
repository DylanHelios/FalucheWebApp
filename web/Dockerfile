# Contexte de build = racine du dépôt (voir docker-compose.yml) : le front importe
# Database/seed/*.json et Database/images/** au build (cf. web/src/data/local-catalogue.ts).
# Deux cibles : `dev` (serveur Vite, Bun) et `prod` (build Node + vite preview).

FROM oven/bun:1.3.14 AS dev
WORKDIR /app/web

COPY web/package.json web/bun.lock ./
RUN bun install --frozen-lockfile

COPY web/ ./
COPY Database/seed/ /app/Database/seed/
COPY Database/images/ /app/Database/images/

# Le port vient de FRONTEND_PORT (voir .env). Docker a besoin d'un bind sur 0.0.0.0 ;
# Compose limite l'accès publié à 127.0.0.1.
ENV FRONTEND_PORT=3003
CMD ["sh", "-c", "if [ ! -d node_modules ] || [ -z \"$(ls -A node_modules)\" ]; then bun install --frozen-lockfile; fi && bun run --bun dev --host 0.0.0.0 --port ${FRONTEND_PORT}"]

FROM node:22-bookworm-slim AS prod
WORKDIR /app/web

COPY web/package.json ./
RUN npm install --legacy-peer-deps

COPY web/ ./
COPY Database/seed /app/Database/seed
COPY Database/images /app/Database/images

# `npm run build` = tsc -b && vite build
RUN npm run build

ENV FRONTEND_PORT=3003
CMD ["sh", "-c", "npm run preview -- --host 0.0.0.0 --port ${FRONTEND_PORT}"]
