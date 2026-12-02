#!/bin/sh
# Usage (from repo root on the VPS):
#   infrastructure/scripts/restore.sh                  # list backups
#   infrastructure/scripts/restore.sh <name>.sql.gz    # restore (destructive)
set -eu
C="docker compose -f infrastructure/docker/docker-compose.yml --env-file .env"
if [ $# -eq 0 ]; then
  $C run --rm --entrypoint sh backup -c '. /scripts/rclone-env.sh && rclone ls "OFFSITE:$BACKUP_S3_BUCKET/postgres/"'
  exit 0
fi
printf "This OVERWRITES database contents with %s. Type 'yes': " "$1"
read a; [ "$a" = yes ] || exit 1
$C stop api
$C run --rm --entrypoint sh backup -c ". /scripts/rclone-env.sh && rclone cat \"OFFSITE:\$BACKUP_S3_BUCKET/postgres/$1\" | gunzip | psql \"\$DATABASE_URL\" -v ON_ERROR_STOP=1"
$C start api
