#!/usr/bin/env bash
# Gece yedeği: veritabanı (pg_dump) + yüklenen görseller (media). 7 günden eski yedekler silinir.
# BACKUP_REMOTE tanımlıysa yedekler oraya da kopyalanır (rsync). KVKK: o sunucu Türkiye'de olmalı.
#
# Cron (her gece 03:30):
#   30 3 * * * /opt/kostum-sitesi/scripts/backup.sh >> /var/log/kostum-backup.log 2>&1
#
# Geri yükleme: docs/yayin.md > "Yedekten geri yükleme"
set -euo pipefail
cd "$(dirname "$0")/.."

COMPOSE="docker compose -f docker-compose.prod.yml"
KEEP_DAYS=7
DIR=backups
STAMP=$(date +%Y%m%d-%H%M)

# .env.production'dan sadece gerekenleri oku
POSTGRES_USER=$(grep -E '^POSTGRES_USER=' .env.production | cut -d= -f2-)
POSTGRES_DB=$(grep -E '^POSTGRES_DB=' .env.production | cut -d= -f2-)
BACKUP_REMOTE=$(grep -E '^BACKUP_REMOTE=' .env.production | cut -d= -f2- || true)

mkdir -p "$DIR"
chmod 700 "$DIR"

echo "[$(date -Is)] Yedek başlıyor"

# Veritabanı (sıkıştırılmış, pg_restore ile geri yüklenir)
$COMPOSE exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc > "$DIR/db-$STAMP.dump"

# Görseller (media volume'u)
docker run --rm -v kostum_media:/media:ro -v "$PWD/$DIR":/out alpine \
  tar czf "/out/media-$STAMP.tgz" -C /media .

# Boş yedek çıktıysa hata ver (sessizce bozuk yedek birikmesin)
for f in "$DIR/db-$STAMP.dump" "$DIR/media-$STAMP.tgz"; do
  [[ -s "$f" ]] || { echo "HATA: $f boş" >&2; exit 1; }
done

# Eski yedekleri sil
find "$DIR" -type f \( -name 'db-*.dump' -o -name 'media-*.tgz' \) -mtime +"$KEEP_DAYS" -delete

# Sunucu dışına kopya
if [[ -n "$BACKUP_REMOTE" ]]; then
  rsync -a --delete "$DIR/" "$BACKUP_REMOTE"
  echo "Uzak kopya: $BACKUP_REMOTE"
fi

echo "[$(date -Is)] Bitti: db-$STAMP.dump, media-$STAMP.tgz"
