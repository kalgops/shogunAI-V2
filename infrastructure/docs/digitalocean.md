# DigitalOcean deployment guide

Only the Droplet is DigitalOcean-specific; everything else is portable. Spaces is optional (any S3-compatible store works).

1. **Create Droplet** (requires your approval, billable): Ubuntu 24.04 LTS, Basic Regular, 2 GB ($12) or 4 GB ($24), region near users, add your SSH key, enable Monitoring; enable Backups (+20%) if desired.
2. **Cloud Firewall**: inbound TCP 22 (ideally your IP), 80, 443, UDP 443; apply to the Droplet.
3. **DNS**: point `api.yourdomain` A record to the Droplet IP (DO DNS is free, or use any registrar).
4. **Provision**: `ssh root@IP`, then `curl -fsSL https://raw.githubusercontent.com/<owner>/<repo>/main/infrastructure/scripts/provision.sh | bash` (or scp the file and review first). Test `ssh deploy@IP`.
5. **App**: as `deploy`: `git clone <repo> ~/shogun-ai && cd ~/shogun-ai && cp .env.example .env && chmod 600 .env`, edit values.
6. **Backups bucket**: create a DO Space (or Backblaze B2) in a different region; set `BACKUP_S3_*` (endpoint like `https://nyc3.digitaloceanspaces.com`). Create a Spaces key limited to that bucket.
7. **GitHub**: add secrets `VPS_HOST`, `VPS_USER=deploy`, `VPS_SSH_KEY`, `GHCR_READ_TOKEN`; create `production` environment with a required reviewer; push to `main`.
8. **Start**: `docker login ghcr.io` then `docker compose -f infrastructure/docker/docker-compose.yml --env-file .env up -d`; check `https://DOMAIN/health`.
9. **Verify backup**: `docker compose ... exec backup /bin/sh /scripts/backup.sh`, then `infrastructure/scripts/restore.sh` to list.
10. Add Uptime Kuma monitors; see `README.md`.
