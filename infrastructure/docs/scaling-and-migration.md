# Scaling and cloud migration strategy

## Portability principles (already applied)
- Everything is containers + env vars; no provider SDKs. Object storage via the S3 API with a configurable endpoint; Postgres via `DATABASE_URL`; Redis via `REDIS_URL`; inference via external HTTP APIs.
- State lives in only three places: Postgres volume, object storage, `.env`.

## Scaling path (in order, only when metrics demand it)
1. **Vertical**: resize VPS (CPU/RAM). Cheapest, minutes of downtime.
2. **Split database**: move Postgres to managed (DO Managed DB, Hetzner/Scaleway, AWS RDS, Neon, Supabase) or a second VPS: restore dump, change `DATABASE_URL`, remove `db` service. Keeps pgvector (confirm provider support).
3. **Add Redis** (profile `redis`) for shared rate limiting, sessions, pub/sub and a job queue; move `background-worker` into its own container using the same image.
4. **Horizontal API**: run N API containers on 2+ VPSes behind a provider load balancer (or Caddy/HAProxy); API must be stateless (it is: no local state, JWT auth). Run migrations from one place (CI step) instead of per node.
5. **Extract services** (ai-orchestrator, speech-service) only when they have independent scaling or failure needs. Until then they are modules in the API.
6. **Orchestration**: when 3+ nodes are needed, move to Docker Swarm/Nomad (low ops) or Kubernetes (managed). Images and env-based config port directly (Compose -> Helm/Kustomize or `kompose` as a starting point).
7. **CDN** for VRM/static assets in front of object storage (Cloudflare).

## Migrating to AWS (or another cloud)
| Current | AWS equivalent | Change needed |
|---|---|---|
| VPS + Compose | EC2 (same Compose) or ECS Fargate | none for EC2; task defs for ECS |
| Postgres container | RDS/Aurora PostgreSQL (pgvector supported) | restore dump, change `DATABASE_URL` |
| S3-compatible bucket | S3 | change `S3_ENDPOINT`/keys |
| Redis container | ElastiCache | change `REDIS_URL` |
| Caddy | ALB + ACM, or keep Caddy | optional |
| `.env` | SSM Parameter Store / Secrets Manager | injection layer only |
| GHCR | ECR (optional) | CI push target |

Procedure: (1) lower DNS TTL; (2) stand up the target; (3) `restore.sh`-style restore of the latest dump and sync buckets (`rclone sync`); (4) deploy the same image; (5) smoke test; (6) brief write freeze, final dump/restore, flip DNS; (7) keep the old VPS 1-2 weeks. AWS-specific code is not introduced without explicit approval.
