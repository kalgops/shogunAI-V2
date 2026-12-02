# Estimated infrastructure costs (USD/month)

Approximate list prices; verify on the provider's pricing page before approving. Excludes AI inference (variable, per-token billing).

## Recommended MVP (target <= $30)

| Item | Option A: Hetzner | Option B: DigitalOcean | Option C: Hostinger |
|---|---|---|---|
| VPS 2 vCPU / 4 GB / 40-80 GB SSD | ~$5-8 (CX22/CPX11-class) | $24 (4 GB Basic Droplet) | ~$7-10 (KVM 2, longer term discount) |
| Provider backups/snapshots (optional) | ~$1-2 | ~$5 | ~$0-5 |
| Off-site S3 bucket for DB backups + assets (Backblaze B2 / R2) | ~$1-5 | $5 (Spaces, incl. 250 GB) | ~$1-5 (B2) |
| Domain | ~$1 (amortized) | ~$1 | ~$1 |
| Monitoring/logging (Kuma, Dozzle, GH Actions free tier, GHCR free) | $0 | $0 | $0 |
| TLS (Let's Encrypt via Caddy) | $0 | $0 | $0 |
| **Total** | **~$8-16** | **~$30-35** | **~$9-21** |

DigitalOcean slightly exceeds the target at 4 GB; a 2 GB droplet ($12) is workable (with swap) and brings DO to ~$18-23, but leaves little headroom for Postgres + API.

## Sizing note

Postgres + 2 uvicorn workers + Caddy fit in 2 GB but 4 GB is recommended with pgvector. No GPU needed (external inference, local rendering).

## Not included / approval needed

Paid object storage beyond free tiers, paid monitoring, a staging server (+ same VPS cost; can be skipped by using the dev compose locally), email sending service, Stripe fees (transaction-based), TURN/CDN for large asset delivery (VRM files; Cloudflare free CDN in front of an object bucket is the cheap option).

Nothing has been provisioned. Please approve a provider/plan before any resource is created.
