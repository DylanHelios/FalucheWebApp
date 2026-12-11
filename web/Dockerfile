# Contexte de build = racine du dépôt (voir docker-compose.yml) : le front importe
# Database/seed/*.json et Database/images/** au build (cf. web/src/data/local-catalogue.ts).
FROM node:22-bookworm-slim

WORKDIR /app/web

COPY web/package.json ./
RUN npm install --legacy-peer-deps

COPY web/ ./
COPY Database/seed /app/Database/seed
COPY Database/images /app/Database/images

RUN npm run build

EXPOSE 3003
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3003"]
