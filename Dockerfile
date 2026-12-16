# Stage 1: Install workspace deps & build frontend + backend
FROM node:24-bookworm-slim AS builder

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@10.26.1 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json tsconfig.json ./
COPY lib ./lib
COPY artifacts/api-server ./artifacts/api-server
COPY artifacts/aula-estudio ./artifacts/aula-estudio
COPY scripts ./scripts

RUN pnpm install --frozen-lockfile --filter @workspace/api-server... --filter @workspace/aula-estudio...

# Build static frontend (SPA served by Express in production)
ENV NODE_ENV=production
ENV BASE_PATH=/
ENV PORT=80
RUN pnpm --filter @workspace/aula-estudio run build

# Build Express API server bundle
RUN pnpm --filter @workspace/api-server run build

# Stage 2: Minimal production runtime with embedded SQLite
FROM node:24-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=80
ENV DATA_DIR=/app/data
ENV STATIC_DIR=/app/public

# Copy compiled API bundle (preserving package path so pnpm node_modules resolution finds better-sqlite3) and frontend static assets
COPY --from=builder /app/artifacts/api-server/dist ./artifacts/api-server/dist
COPY --from=builder /app/artifacts/aula-estudio/dist/public ./public
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/artifacts/api-server/node_modules ./artifacts/api-server/node_modules

RUN mkdir -p /app/data/uploads

VOLUME ["/app/data"]

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 80) + '/api/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "--enable-source-maps", "./artifacts/api-server/dist/index.mjs"]
