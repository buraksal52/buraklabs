# Self-hosted deploy (VPS)

Runtime: one Node process (`server/server.mjs`) behind Caddy. It serves the built static site from `/srv/buraklabs/current`, runs the admin API (`/api/auth/*`, `/api/admin/*`) and rebuilds the site when GitHub sends a push webhook. Admin saves commit to GitHub, GitHub calls the webhook, the VPS pulls, builds and switches the release atomically; a failed build leaves the previous release live.

Assumes Debian/Ubuntu, root access, Node 24 (`.nvmrc`), DNS `A`/`AAAA` for `buraklabs.studio` and `www` pointing at the VPS.

## 1. One-time server setup
```bash
# Node 24 + git + Caddy (see https://nodejs.org and https://caddyserver.com/docs/install)
useradd --system --create-home --shell /bin/bash buraklabs
mkdir -p /srv/buraklabs && chown buraklabs: /srv/buraklabs
sudo -u buraklabs git clone https://github.com/buraksal52/buraklabs.git /srv/buraklabs/repo
```
Private repository: add a read-only deploy key to the repo (Settings → Deploy keys) and clone over SSH instead.

## 2. Secrets
```bash
cp /srv/buraklabs/repo/deploy/buraklabs.env.example /etc/buraklabs.env
chmod 600 /etc/buraklabs.env && chown root:root /etc/buraklabs.env   # only systemd (root) reads it; the build user must not
```
Fill it in. Generate `SESSION_SECRET` with `openssl rand -base64 48` and `GITHUB_WEBHOOK_SECRET` with `openssl rand -hex 32`.

## 3. GitHub
- OAuth App (https://github.com/settings/applications/new): Homepage `https://buraklabs.studio`, callback `https://buraklabs.studio/api/auth/callback`. Put the Client ID/secret in `/etc/buraklabs.env`.
- Webhook (repo → Settings → Webhooks → Add): Payload URL `https://buraklabs.studio/api/hooks/github`, content type `application/json`, secret = `GITHUB_WEBHOOK_SECRET`, event "Just the push event".

## 4. First build and start
```bash
sudo -u buraklabs env REPO_DIR=/srv/buraklabs/repo RELEASES_DIR=/srv/buraklabs/releases CURRENT_LINK=/srv/buraklabs/current /srv/buraklabs/repo/deploy/deploy.sh
cp /srv/buraklabs/repo/deploy/buraklabs.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now buraklabs
cp /srv/buraklabs/repo/deploy/Caddyfile /etc/caddy/Caddyfile && systemctl reload caddy
```
Caddy obtains HTTPS certificates automatically once DNS points at the server and ports 80/443 are open.

## 5. Checks
- `curl -I https://buraklabs.studio/` → 200; `https://buraklabs.studio/admin/` → sign-in page.
- GitHub webhook page → Recent Deliveries → the `ping` should be 200.
- `journalctl -u buraklabs -f` shows build output after each push.

## Notes
- The service restarts itself (exit 75, systemd `Restart=always`) only when `server/`, `functions/`, `src/lib/admin`, `deploy/` or the lockfile changed.
- Roll back: `ln -sfn /srv/buraklabs/releases/<older> /srv/buraklabs/current` (the last 5 releases are kept).
- `functions/` and `public/_headers` are still valid for Cloudflare Pages but unused here.

## Variant: server already runs Coolify (Traefik on 80/443)
Do not install Caddy; it would collide with Traefik. Instead:
- `/etc/buraklabs.env`: `HOST=10.0.1.1` (the Coolify docker network gateway, not reachable from the internet) and `PORT=8790`.
- `ufw allow proto tcp from 10.0.1.0/24 to 10.0.1.1 port 8790` so only the Traefik container can reach it.
- Put `deploy/traefik.yaml` at `/data/coolify/proxy/dynamic/buraklabs.yaml` **after** DNS points at the server; Traefik watches the directory, requests the Let's Encrypt certificate and starts routing. Remove the file to take the site off Traefik.
- Node is installed from the official tarball in `/usr/local/lib/nodejs` and linked into `/usr/local/bin` and `/usr/bin/node`.
