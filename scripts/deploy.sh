#!/usr/bin/env bash
# Siteyi günceller veya ilk kez kurar. Sunucuda, proje klasöründe çalıştır:
#
#   ./scripts/deploy.sh
#
# Sıra önemli: veritabanı → migration → derleme (derleme veritabanını okur) → site + Caddy.
set -euo pipefail
cd "$(dirname "$0")/.."

COMPOSE="docker compose -f docker-compose.prod.yml"

if [[ ! -f .env.production ]]; then
  echo "HATA: .env.production yok. .env.production.example dosyasını kopyalayıp doldur." >&2
  exit 1
fi
if grep -q 'BURAYA_' .env.production; then
  echo "HATA: .env.production içinde doldurulmamış değer var (BURAYA_...)." >&2
  exit 1
fi

echo "==> Kod güncelleniyor"
git pull --ff-only

echo "==> Veritabanı başlatılıyor"
$COMPOSE up -d --wait db

echo "==> Migration'lar uygulanıyor"
$COMPOSE run --rm --build migrate

echo "==> Site derleniyor"
$COMPOSE build app

echo "==> Site ve Caddy başlatılıyor"
$COMPOSE up -d --wait app caddy

echo "==> Eski imajlar temizleniyor"
docker image prune -f > /dev/null

echo "Tamam. Durum: $COMPOSE ps"
