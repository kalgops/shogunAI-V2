# Hostinger VPS deployment guide

Hostinger KVM VPS is the cheapest option here; there is no managed S3 or firewall-as-code, so use an external bucket (Backblaze B2 / Cloudflare R2) for backups.

1. **Order VPS** (billable, needs your approval): KVM 2 (2 vCPU / 8 GB, typically ~$7-10/mo on a 12-24 month term; check renewal price, which is higher than the intro price). Choose the **Ubuntu 24.04 (plain OS, no panel)** template and set an SSH key. Do **not** pick the Docker/CyberPanel templates unless wanted; the plain OS template is the most portable.
2. **Firewall**: hPanel > VPS > Security > Firewall: allow 22, 80, 443 (TCP) and 443 (UDP). Enable Hostinger weekly backups if included.
3. **DNS**: point an A record for `api.yourdomain` to the VPS IP (hPanel DNS or your registrar).
4. **Provision**: `ssh root@IP`, run `infrastructure/scripts/provision.sh` (copy with scp, review, run). Confirm `ssh deploy@IP` works. If port 80 is taken by a preinstalled web server, remove it (`systemctl disable --now apache2 nginx`).
5. **App, bucket, GitHub, start, verify**: identical to steps 5-10 of `digitalocean.md`. Backup endpoint example for B2: `https://s3.us-west-004.backblazeb2.com`.
6. **Caveats**: shared-resource KVM, so watch CPU steal; monthly restore test is more important because snapshots live on the same provider.
