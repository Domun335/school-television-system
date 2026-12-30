# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
# postinstall copies pdf.worker.min.mjs into public/
RUN mkdir -p public && npm ci

FROM node:22-alpine AS builder
WORKDIR /app

ENV DOCKER_BUILD=true
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholders strictly for Next.js build-time module evaluation
ENV MONGODB_URI=mongodb://placeholder:27017/school-tv
ENV SECRET_KEY=build-only-placeholder-secret-key

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

RUN mkdir -p /app/public/uploads/gallery \
  && chown -R nextjs:nodejs /app/public/uploads

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
