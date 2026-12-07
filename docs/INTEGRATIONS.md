# Integration contracts

## GitHub snapshot
Only **selected public repos**. A scheduled GitHub Action (example every 6h) fetches repository metadata, validates response/allowlist, and writes last good snapshot including `repository`, `stars`, `forks`, `pushedAt`, `latestRelease`, `fetchedAt`. On failure keep previous good snapshot, flag staleness, and do not block static site. Tokens are secret in CI. Build only renders snapshot; visitor's browser does not call GitHub. A scheduled workflow that commits data or triggers build must avoid infinite CI loops; document which event actually deploys.

## Pagefind
Post-build `pagefind --site dist` creates locale-aware static search assets. Exclude nav/footer/private pages; include published project/research/writing with data attributes/semantic headings; no drafts. Lazy open search dialog with shortcut, focus management, empty/failure states, and accessibility. Test Turkish queries and English queries separately.

## Demo Registry
Union: `native: {id, componentKey}`, `embedded: {id,url,title}`, `external: {id,url}`. Build-time validated ID allows only approved components and permitted URLs. Native demos lazy load and provide non-JS preview; embedded demos require explicit user action, iframe sandbox, title/referrerpolicy and CSP allowlists; external demos use safe links. If X-Frame-Options/CSP disallows embed, offer external link. Heavy apps prefer separate origin. Never embed untrusted code with same-origin privileges.

## Theme
Root `data-theme=light|dark` with `system` preference; minimal pre-paint inline script reads safe persisted choice + `prefers-color-scheme`; React UI only for input if justified. Tokens in CSS, not hard-coded into components. Storage unavailable -> system fallback. `prefers-reduced-motion` disables continuous animation.

## Cloudflare Pages
Static output `dist`, GitHub push preview and production from main, custom domain `buraklabs.studio`, HTTPS, appropriate DNS. Node/pnpm pinned. Avoid unsupported assumption that Pages provides dynamic backend by default; use separate Workers only after a documented need.

## Admin panel (`/admin`)
Owner-only editor, see ADR-011. **Current hosting is the owner VPS: follow `docs/DEPLOY_VPS.md`.** The Cloudflare steps below are legacy and apply only if the site is ever moved back to Cloudflare Pages. One-time setup:
1. GitHub → Settings → Developer settings → OAuth Apps → New. Homepage `https://buraklabs.studio`, callback `https://buraklabs.studio/api/auth/callback` (add a second app with `http://localhost:8788/api/auth/callback` for local use).
2. Cloudflare Pages → Settings → Variables and Secrets (Production): `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (secret), `SESSION_SECRET` (secret, `openssl rand -base64 48`). Optional: `ADMIN_GITHUB_LOGIN` (default `buraksal52`), `GITHUB_REPO` (default `buraksal52/buraklabs`), `GITHUB_BRANCH` (default `main`).
3. Deploy, open `/admin`, sign in. Each save is one commit (`content(create|update|delete): <path>`); the existing Cloudflare Pages build publishes it. The OAuth scope is `repo` so commits work on a private repository; the token never reaches client JavaScript.
Local: copy `.dev.vars.example` to `.dev.vars`, then `npm run admin:dev` (builds, then serves with Functions on http://localhost:8788). `astro dev` alone has no `/api`.
Limits: no live MDX preview, no rename, no media delete/overwrite, one owner account. A published entry with a broken MDX body fails the build and keeps the previous deploy live.

## Git-backed CMS
Pages CMS is the editorial layer for owner-managed content. Its `.pages.yml` configuration maps the profile/About JSON source and the EN/TR project, research and writing collections to the existing Astro content model. The hosted editor writes commits to GitHub; Cloudflare Pages then rebuilds the static site from the push. There is no runtime CMS database, visitor-side API or client secret. The owner must connect the GitHub repository in `app.pagescms.org` before editing.

## Analytics
Cloudflare Web Analytics only if consent/legal requirements have been checked. No unnecessary personal tracking, hidden fingerprinting, or surveillance scripts.
