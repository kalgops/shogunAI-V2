# Shogun AI Infrastructure (cloud-agnostic MVP)

Single Ubuntu VPS running Docker Compose. Nothing here provisions or bills anything: all steps are manual and require approval.

## Layout

| Path | Purpose |
|---|---|
| `apps/api/Dockerfile` | FastAPI image (non-root, healthcheck) |
| `infrastructure/docker/docker-compose.yml` | Production stack: caddy, api, db (pgvector), migrate, backup; optional profiles `redis`, `monitoring` |
| `infrastructure/docker/docker-compose.dev.yml` | Local dev (hot reload, local Postgres, optional redis) |
| `infrastructure/caddy/Caddyfile` | Reverse proxy, automatic Let's Encrypt TLS, security headers |
| `infrastructure/db/` | `migrate.sh` + `migrations/*.sql` (plain SQL, applied once each) |
| `infrastructure/scripts/` | `provision.sh`, `backup.sh`, `backup-loop.sh`, `restore.sh` |
| `.env.example` | All configuration; copy to `.env` |
| `.github/workflows/ci-deploy.yml` | Test -> build image to GHCR -> SSH deploy (gated by `production` environment) |

## Local development

```
docker compose -f infrastructure/docker/docker-compose.dev.yml up --build
curl localhost:8000/health ; curl localhost:8000/ready
# with redis:  add --profile redis
```
Three.js/VRM rendering runs in the desktop/web client; the server never renders and needs no GPU. AI inference uses external APIs (`LLM_API_BASE`, `LLM_API_KEY`).

## Production flow (summary)

1. Create VPS (see guides), point DNS A record of `DOMAIN` to it.
2. As root: run `provision.sh` (user, SSH hardening, firewall, fail2ban, auto-updates, swap, Docker).
3. As `deploy`: clone repo to `~/shogun-ai`, `cp .env.example .env`, `chmod 600 .env`, fill values.
4. First start: `docker compose -f infrastructure/docker/docker-compose.yml --env-file .env up -d` (image must exist in GHCR, so run CI once first; for a private GHCR package run `docker login ghcr.io`).
5. Optional: `--profile monitoring` (Uptime Kuma + Dozzle, bound to localhost; reach via `ssh -L 3001:localhost:3001 -L 8888:localhost:8888 deploy@host`) and `--profile redis`.

GitHub secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `GHCR_READ_TOKEN`. Enable required reviewers on the `production` environment for manual approval.

## Backups and restore

- `backup` container runs `pg_dump | gzip` daily at 03:00 UTC to any S3-compatible bucket (Backblaze B2, Hetzner Object Storage, DO Spaces, Cloudflare R2, Wasabi, AWS S3) via rclone; old files deleted after `BACKUP_RETENTION_DAYS`.
- Use a bucket at a **different provider/region** than the VPS (off-site).
- Manual run: `docker compose ... exec backup /bin/sh /scripts/backup.sh`
- List / restore: `infrastructure/scripts/restore.sh` / `restore.sh <file>` (stops api, restores, restarts).
- **Test a restore on a scratch VM or the dev stack before launch and monthly after.**
- Also enable the provider's weekly VPS snapshots/backups (extra ~20% of server price).

## Logging and monitoring

- All containers log JSON to stdout; Docker `json-file` rotation (10 MB x 5) prevents disk fill. Caddy access logs are JSON.
- Centralized viewing: Dozzle (profile `monitoring`) for live logs of all containers. For persistence/search later, add Grafana Cloud free tier (Loki via Alloy) or self-hosted Loki without changing the apps.
- Uptime Kuma: monitor `https://DOMAIN/health` and `/ready`, with email/Telegram/Discord alerts. Add an external free monitor (e.g. UptimeRobot) too, since Kuma on the same box dies with it.
- Host metrics: provider dashboards (CPU/disk/net) + `docker stats`; add Netdata/node_exporter if needed.

## Secrets management

MVP: `.env` on the VPS (chmod 600, not in git), CI secrets in GitHub encrypted secrets/environments. Rotate on staff change. Upgrade path: SOPS+age encrypted env in repo, or Doppler/Infisical/Vault, or a cloud secret manager after migration. App reads everything from environment variables only.

## Database

`pgvector/pgvector:pg16`. Postgres is not exposed publicly (no `ports:`). `0001_init.sql` creates `vector` extension and a `messages.embedding vector(1536)` column; drop it if you don't want pgvector (use `postgres:16` image instead). New migration = add `NNNN_name.sql`; it runs automatically on deploy via the `migrate` service. Moving to a managed Postgres = change `DATABASE_URL`, remove `db` service, restore latest dump.

## Redis

Off by default. Enable only for rate limiting, sessions/websocket fan-out, or job queues: `--profile redis`. Capped at 128 MB, not exposed.

## Docs

- [Cost estimate](costs.md)
- [Security checklist](security-checklist.md)
- [DigitalOcean guide](digitalocean.md)
- [Hostinger VPS guide](hostinger.md)
- [Scaling and migration strategy](scaling-and-migration.md)
