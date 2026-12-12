# Production image for the faculty server (Portainer + Podman + Traefik).
# Full image names (docker.io/library/...) so Podman can resolve the registry.

# === Install dependencies ===
FROM docker.io/library/node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# === Build ===
FROM docker.io/library/node:24-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle at build time,
# so they must be passed as build args (setting them at runtime has no effect).
ARG NEXT_PUBLIC_LIFF_ID
ENV NEXT_PUBLIC_LIFF_ID=$NEXT_PUBLIC_LIFF_ID \
    NEXT_TELEMETRY_DISABLED=1
RUN test -n "$NEXT_PUBLIC_LIFF_ID" || (echo "ERROR: build arg NEXT_PUBLIC_LIFF_ID is required" && exit 1)
RUN npm run build

# === Runner (standalone server only, no full node_modules) ===
FROM docker.io/library/node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 app && \
    adduser --system --uid 1001 --ingroup app app

COPY --from=builder --chown=app:app /app/public ./public
COPY --from=builder --chown=app:app /app/.next/standalone ./
COPY --from=builder --chown=app:app /app/.next/static ./.next/static

USER app

EXPOSE 3000

CMD ["node", "server.js"]
