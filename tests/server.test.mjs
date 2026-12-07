import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp, createDeployer, deployEnv, verifyGithubSignature } from '../server/server.mjs';

const dist = mkdtempSync(path.join(tmpdir(), 'bl-dist-'));
mkdirSync(path.join(dist, 'admin'));
mkdirSync(path.join(dist, '_astro'));
writeFileSync(path.join(dist, 'index.html'), '<h1>home</h1>');
writeFileSync(path.join(dist, 'admin', 'index.html'), '<h1>admin</h1>');
writeFileSync(path.join(dist, '404.html'), '<h1>nope</h1>');
writeFileSync(path.join(dist, '_astro', 'a.css'), 'a{}');
writeFileSync(path.join(path.dirname(dist), 'secret-outside.txt'), 'secret');

const env = { PUBLIC_ORIGIN: 'https://buraklabs.studio', CURRENT_LINK: dist, GITHUB_WEBHOOK_SECRET: 'whsec', GITHUB_CLIENT_ID: 'i', GITHUB_CLIENT_SECRET: 's', SESSION_SECRET: 'x'.repeat(40) };
const deploys = [];
const app = createApp({ env, deploy: async () => { deploys.push(1); } });
await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${app.address().port}`;
test.after(() => app.close());

const get = (p, init) => fetch(base + p, { redirect: 'manual', ...init });

test('serves static files with the right cache and security headers', async () => {
  assert.equal(await (await get('/')).text(), '<h1>home</h1>');
  const css = await get('/_astro/a.css');
  assert.match(css.headers.get('cache-control'), /immutable/);
  assert.match(css.headers.get('content-type'), /text\/css/);
  const admin = await get('/admin/');
  assert.equal(admin.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(admin.headers.get('x-frame-options'), 'DENY');
});

test('directory without slash redirects and unknown paths return the 404 page with status 404', async () => {
  const redirect = await get('/admin?x=1');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/admin/?x=1');
  const missing = await get('/missing');
  assert.equal(missing.status, 404);
  assert.equal(await missing.text(), '<h1>nope</h1>');
});

test('path traversal cannot escape the dist directory', async () => {
  for (const attempt of ['/../secret-outside.txt', '/%2e%2e/secret-outside.txt', '/..%2fsecret-outside.txt', '/%00']) {
    const response = await get(attempt);
    assert.notEqual(await response.text(), 'secret', attempt);
  }
});

test('only GET and HEAD are allowed on static routes', async () => {
  assert.equal((await get('/', { method: 'POST' })).status, 405);
});

test('API routes reach the handlers; auth login redirects with the public origin', async () => {
  const login = await get('/api/auth/login');
  assert.equal(login.status, 302);
  assert.match(login.headers.get('location'), /redirect_uri=https%3A%2F%2Fburaklabs\.studio%2Fapi%2Fauth%2Fcallback/);
  assert.match(login.headers.get('set-cookie'), /bl_admin_oauth_state=.*Secure/);
  assert.equal((await get('/api/admin/session')).status, 401);
  assert.equal((await get('/api/nothing')).status, 404);
});

test('admin writes from a foreign origin are refused', async () => {
  const response = await get('/api/admin/file', { method: 'PUT', headers: { origin: 'https://evil.example', 'x-admin-request': '1', 'content-type': 'application/json' }, body: '{}' });
  assert.equal(response.status, 401);
});

test('webhook requires a valid signature and only queues pushes to main', async () => {
  const body = JSON.stringify({ ref: 'refs/heads/main' });
  const sign = (payload, secret = 'whsec') => `sha256=${createHmac('sha256', secret).update(payload).digest('hex')}`;
  const post = (payload, headers) => get('/api/hooks/github', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: payload });
  assert.equal((await post(body, { 'x-github-event': 'push' })).status, 401);
  assert.equal((await post(body, { 'x-github-event': 'push', 'x-hub-signature-256': sign(body, 'wrong') })).status, 401);
  assert.equal((await post(body, { 'x-github-event': 'ping', 'x-hub-signature-256': sign(body) })).status, 200);
  const other = JSON.stringify({ ref: 'refs/heads/dev' });
  assert.equal((await post(other, { 'x-github-event': 'push', 'x-hub-signature-256': sign(other) })).status, 200);
  assert.equal(deploys.length, 0);
  assert.equal((await post(body, { 'x-github-event': 'push', 'x-hub-signature-256': sign(body) })).status, 202);
  assert.equal(deploys.length, 1);
});

test('signature verification rejects malformed headers', () => {
  assert.equal(verifyGithubSignature('s', 'x', undefined), false);
  assert.equal(verifyGithubSignature('s', 'x', 'sha1=abc'), false);
  assert.equal(verifyGithubSignature('s', 'x', 'sha256=zz'), false);
  assert.equal(verifyGithubSignature('', 'x', 'sha256=00'), false);
});

test('deployer runs one build at a time, coalesces extra pushes and restarts on code 75', async () => {
  let active = 0;
  let maxActive = 0;
  let runs = 0;
  let restarted = 0;
  const deploy = createDeployer({
    run: async () => {
      runs += 1;
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 20));
      active -= 1;
      return runs === 2 ? 75 : 0;
    },
    onRestart: () => { restarted += 1; }
  });
  await Promise.all([deploy(), deploy(), deploy(), deploy()]);
  assert.equal(maxActive, 1);
  assert.equal(runs, 2);
  assert.equal(restarted, 1);
});

test('the build process never receives OAuth, session or webhook secrets', () => {
  const env = deployEnv({ PATH: '/usr/bin', HOME: '/home/x', REPO_DIR: '/r', SESSION_SECRET: 's', GITHUB_CLIENT_SECRET: 'c', GITHUB_WEBHOOK_SECRET: 'w', GITHUB_CLIENT_ID: 'i' });
  assert.deepEqual(Object.keys(env).sort(), ['HOME', 'PATH', 'REPO_DIR']);
});
