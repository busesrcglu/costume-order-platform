# Üretim imajı (Next.js standalone + Payload). docker-compose.prod.yml ile kullanılır.
#
# Hedefler (target):
#   migrator -> kaynak kod + bağımlılıklar; `pnpm payload migrate` çalıştırır (deploy.sh, derlemeden önce)
#   runner   -> sitenin kendisi (küçük imaj, sadece çalışması gereken dosyalar)
#
# Derleme sırasında veritabanına erişim gerekir: ana sayfa, ürün ve sayfalar derlemede önceden üretilir.
# Bu yüzden compose derlemeyi host ağında yapar; ortam değişkenleri imaja YAZILMAZ, sadece derleme
# adımında gizli dosya (secret) olarak okunur.

FROM node:22.23.5-alpine AS base
RUN apk add --no-cache libc6-compat
# package.json'daki "packageManager" sürümü kullanılır
RUN corepack enable
WORKDIR /app

# --- Bağımlılıklar -------------------------------------------------------------
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# --- Migration çalıştırıcı -----------------------------------------------------
FROM base AS migrator
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=production
CMD ["pnpm", "payload", "migrate"]

# --- Derleme ---------------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# .env.production derleme sırasında /app/.env.production olarak bağlanır; imajda kalmaz
RUN --mount=type=secret,id=env,target=/app/.env.production pnpm run build

# --- Çalışan imaj ----------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV MEDIA_DIR=/app/media

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
RUN mkdir .next media && chown nextjs:nodejs .next media

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/robots.txt > /dev/null || exit 1

CMD ["node", "server.js"]
