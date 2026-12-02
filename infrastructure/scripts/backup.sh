#!/bin/sh
# pg_dump -> gzip -> upload to S3-compatible storage (rclone). Needs env from .env.
set -eu
. /scripts/rclone-env.sh
: "${BACKUP_RETENTION_DAYS:=14}"
f="/tmp/shogun-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"
pg_dump "$DATABASE_URL" --no-owner | gzip > "$f"
rclone copy "$f" "OFFSITE:$BACKUP_S3_BUCKET/postgres/"
rm -f "$f"
rclone delete "OFFSITE:$BACKUP_S3_BUCKET/postgres/" --min-age "${BACKUP_RETENTION_DAYS}d"
echo "backup ok: $f"
