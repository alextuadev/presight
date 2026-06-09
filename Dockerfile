# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Stage 1 — build: install all deps, build client + server, and seed a template
# SQLite DB (faker/tsx are dev-only and stay in this stage, out of the runtime).
# ---------------------------------------------------------------------------
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN corepack enable

# Install deps first (cached unless a package.json/lockfile changes).
COPY package.json yarn.lock ./
COPY client/package.json ./client/
COPY server/package.json ./server/
RUN yarn install --frozen-lockfile

COPY . .

ARG SEED_COUNT=5000
RUN yarn workspace presight-client build \
 && yarn workspace presight-server build \
 && DB_PATH=/app/seed/app.db SEED_COUNT=${SEED_COUNT} yarn workspace presight-server seed

# ---------------------------------------------------------------------------
# Stage 2 — runtime: production deps only + compiled output + seeded template.
# ---------------------------------------------------------------------------
FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=3001 \
    DB_PATH=/data/app.db \
    CLIENT_DIST=/app/client/dist
WORKDIR /app
RUN corepack enable

COPY package.json yarn.lock ./
COPY client/package.json ./client/
COPY server/package.json ./server/
RUN yarn install --production --frozen-lockfile && yarn cache clean

# Compiled server, built client, and the seed template from the build stage.
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/client/dist ./client/dist
COPY --from=build /app/seed/app.db ./seed/app.db
COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x docker-entrypoint.sh

EXPOSE 3001
ENTRYPOINT ["./docker-entrypoint.sh"]
