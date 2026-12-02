#!/bin/sh
# Backup container loop: runs backup.sh daily at 03:00 UTC.
set -eu
while true; do
  now=$(date -u +%s)
  next=$(date -u -d "today 03:00" +%s)
  [ "$next" -le "$now" ] && next=$(date -u -d "tomorrow 03:00" +%s)
  sleep $((next - now))
  /bin/sh /scripts/backup.sh || echo "BACKUP FAILED" >&2
done
