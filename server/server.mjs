// Self-hosted runtime: serves the built static site, runs the admin API handlers
// (the same Web-standard handlers used under functions/), and rebuilds on GitHub push webhooks.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { onRequest as authRoute } from '../functions/api/auth/[[path]].js';
import { onRequest as adminRoute } from '../functions/api/admin/[[path]].js';

const MAX_API_BODY = 8 * 1024 * 1024;
const MAX_HOOK_BODY = 1024 * 1024;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.pf_meta': 'application/octet-stream', '.pf_index': 'application/octet-stream', '.pf_fragment': 'application/octet-stream', '.pagefind': 'application/octet-stream', '.wasm': 'application/wasm'
};

export function verifyGithubSignature(secret, rawBody, header) {
  if (!secret || typeof header !== 'string' || !header.startsWith('sha256=')) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const given = Buffer.from(header.slice(7), 'hex');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Runs deploys one at a time; pushes that arrive mid-build are coalesced into one follow-up build. */
export function createDeployer({ run, onRestart }) {
  let running = false;
  let pending = false;
  return async function deploy() {
    if (running) {
      pending = true;
      return;
    }
    running = true;
    try {
      do {
        pending = false;
        const code = await run();
        if (code === 75) onRestart();
      } while (pending);
    } finally {
      running = false;
    }
  };
}

// npm install/build run third-party code; keep OAuth, session and webhook secrets out of its environment.
const DEPLOY_ENV_KEYS = ['PATH', 'HOME', 'LANG', 'REPO_DIR', 'RELEASES_DIR', 'CURRENT_LINK', 'GITHUB_BRANCH'];
export const deployEnv = (env) => Object.fromEntries(DEPLOY_ENV_KEYS.filter((key) => env[key] !== undefined).map((key) => [key, env[key]]));

function scriptDeployRun(env) {
  return () => new Promise((resolve) => {
    const child = spawn('bash', [path.resolve(import.meta.dirname, '../deploy/deploy.sh')], { env: deployEnv(env), stdio: 'inherit' });
    child.on('error', (error) => { console.error('deploy failed to start:', error.message); resolve(1); });
    child.on('close', (code) => { console.log(`deploy finished with code ${code}`); resolve(code ?? 1); });
  });
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Body too large'), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function toRequest(req, origin) {
  const url = new URL(req.url, origin);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  return new Request(url, { method: req.method, headers, body: hasBody ? await readBody(req, MAX_API_BODY) : undefined });
}

async function sendResponse(res, response, head = false) {
  const headers = {};
  response.headers.forEach((value, key) => { if (key !== 'set-cookie') headers[key] = value; });
  const cookies = response.headers.getSetCookie();
  if (cookies.length) headers['set-cookie'] = cookies;
  res.writeHead(response.status, headers);
  res.end(head ? undefined : Buffer.from(await response.arrayBuffer()));
}

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

function securityHeaders(pathname) {
  const headers = { 'X-Content-Type-Options': 'nosniff' };
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    Object.assign(headers, { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' });
  }
  return headers;
}

async function sendFile(req, res, file, status, pathname) {
  const info = await stat(file);
  const ext = path.extname(file).toLowerCase();
  const cache = pathname.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'public, max-age=0, must-revalidate' : 'public, max-age=3600';
  res.writeHead(status, { 'Content-Type': MIME[ext] ?? 'application/octet-stream', 'Content-Length': info.size, 'Cache-Control': cache, ...securityHeaders(pathname) });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

async function serveStatic(req, res, url, distDir) {
  let relative;
  try {
    relative = decodeURIComponent(url.pathname);
  } catch {
    return sendJson(res, 400, { error: 'Bad request.' });
  }
  if (relative.includes('\0')) return sendJson(res, 400, { error: 'Bad request.' });
  let root;
  try {
    root = await realpath(distDir);
  } catch {
    return sendJson(res, 503, { error: 'Site is not built yet.' });
  }
  const target = path.join(root, path.normalize(relative));
  const inside = target === root || target.startsWith(root + path.sep);
  const info = inside ? await stat(target).catch(() => null) : null;
  if (info?.isDirectory()) {
    if (!url.pathname.endsWith('/')) {
      res.writeHead(308, { Location: `${url.pathname}/${url.search}` });
      return res.end();
    }
    const index = path.join(target, 'index.html');
    if (await stat(index).catch(() => null)) return sendFile(req, res, index, 200, url.pathname);
  } else if (info?.isFile()) {
    return sendFile(req, res, target, 200, url.pathname);
  }
  const notFound = path.join(root, '404.html');
  if (await stat(notFound).catch(() => null)) return sendFile(req, res, notFound, 404, url.pathname);
  return sendJson(res, 404, { error: 'Not found.' });
}

async function handleWebhook(req, res, env, deploy) {
  if (!env.GITHUB_WEBHOOK_SECRET) return sendJson(res, 503, { error: 'Webhook is not configured.' });
  const raw = await readBody(req, MAX_HOOK_BODY);
  if (!verifyGithubSignature(env.GITHUB_WEBHOOK_SECRET, raw, req.headers['x-hub-signature-256'])) return sendJson(res, 401, { error: 'Bad signature.' });
  const event = req.headers['x-github-event'];
  if (event === 'ping') return sendJson(res, 200, { ok: true });
  let payload = {};
  try { payload = JSON.parse(raw.toString('utf8')); } catch { /* ignored: treated as non-matching */ }
  if (event === 'push' && payload.ref === `refs/heads/${env.GITHUB_BRANCH || 'main'}`) {
    deploy().catch((error) => console.error('deploy error:', error));
    return sendJson(res, 202, { queued: true });
  }
  return sendJson(res, 200, { ignored: true });
}

export function createApp({ env = process.env, deploy, exit = () => process.exit(0) } = {}) {
  const origin = new URL(env.PUBLIC_ORIGIN || 'http://localhost:8787');
  const distDir = env.CURRENT_LINK || path.resolve(import.meta.dirname, '../dist');
  const runDeploy = deploy ?? createDeployer({ run: scriptDeployRun(env), onRestart: exit });

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, origin);
      const { pathname } = url;
      if (pathname === '/api/hooks/github' && req.method === 'POST') return await handleWebhook(req, res, env, runDeploy);
      const route = /^\/api\/(auth|admin)\/(.*)$/.exec(pathname);
      if (route) {
        const handler = route[1] === 'auth' ? authRoute : adminRoute;
        const response = await handler({ request: await toRequest(req, origin), env, params: { path: route[2].split('/').filter(Boolean) } });
        return await sendResponse(res, response, req.method === 'HEAD');
      }
      if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Unknown API route.' });
      if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed.' });
      return await serveStatic(req, res, url, distDir);
    } catch (error) {
      if (!res.headersSent) sendJson(res, error.status ?? 500, { error: error.status === 413 ? 'Request too large.' : 'Unexpected server error.' });
      else res.destroy();
      if (!error.status) console.error('request error:', error?.message);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787);
  createApp().listen(port, process.env.HOST || '127.0.0.1', () => console.log(`buraklabs listening on ${process.env.HOST || '127.0.0.1'}:${port}`));
}
