# Security hardening checklist

## Server
- [ ] SSH key-only login, root login disabled (`provision.sh`); verify second session before closing first
- [ ] Optional: move SSH off 22 or restrict by IP in provider firewall
- [ ] UFW: only 22, 80, 443 open; also set the provider cloud firewall (defense in depth)
- [ ] fail2ban active (`fail2ban-client status sshd`)
- [ ] unattended-upgrades enabled; reboot on kernel updates (schedule monthly)
- [ ] Swap configured; disk usage alert at 80%
- [ ] Docker published ports: only caddy 80/443. Postgres/Redis have no `ports:`. Note: Docker bypasses UFW for published ports, so never publish extra ports
- [ ] Monitoring UIs bound to 127.0.0.1 (SSH tunnel only)

## Application
- [ ] Containers run as non-root (API does); pin image versions beyond `latest` for db/caddy once stable
- [ ] `.env` mode 600, owned by deploy; never committed (gitignored)
- [ ] Unique strong secrets: `openssl rand -hex 32`; JWT secret rotated on compromise
- [ ] CORS restricted to real origins; rate limiting on auth/LLM endpoints (Caddy rate-limit plugin or Redis)
- [ ] Input validation (pydantic), parameterized SQL only
- [ ] HTTPS enforced, HSTS header (Caddyfile); security headers set
- [ ] Stripe webhooks signature-verified; no card data stored
- [ ] Per-user LLM spend caps to prevent cost abuse
- [ ] Dependabot / `pip-audit` / image scan (Trivy) in CI

## Data
- [ ] Daily encrypted-in-transit off-site backups; bucket private, scoped keys (write-only key for backup if provider supports)
- [ ] Optional: encrypt dumps with `age`/gpg before upload
- [ ] Restore tested; documented RTO/RPO (RPO ~24h at default schedule)
- [ ] Separate object storage keys for assets vs backups

## CI/CD
- [ ] GitHub `production` environment with required reviewer
- [ ] Dedicated deploy SSH key (no passphrase-less personal key), limited to `deploy` user
- [ ] Least-privilege GHCR read token on the VPS; branch protection on `main`
- [ ] No secrets in logs or workflow files

## Operations
- [ ] Uptime alerts to a channel you actually read
- [ ] Log rotation verified; no PII/tokens in logs
- [ ] Incident/runbook: how to restore, rotate secrets, roll back (`IMAGE=...:<old-sha>` then `up -d`)
