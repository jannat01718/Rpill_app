FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run typecheck && npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
RUN addgroup -S rpill && adduser -S rpill -G rpill
COPY --from=builder --chown=rpill:rpill /app/package.json ./package.json
COPY --from=builder --chown=rpill:rpill /app/node_modules ./node_modules
COPY --from=builder --chown=rpill:rpill /app/.next ./.next
COPY --from=builder --chown=rpill:rpill /app/public ./public
COPY --from=builder --chown=rpill:rpill /app/scripts ./scripts
COPY --from=builder --chown=rpill:rpill /app/integrations ./integrations
COPY --from=builder --chown=rpill:rpill /app/src/server/db/migrations ./src/server/db/migrations
USER rpill
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 CMD node -e "fetch('http://127.0.0.1:3000/api/v1/health/live').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["npm","start"]
