import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequest as adminRoute } from '../functions/api/admin/[[path]].js';
import { onRequest as authRoute } from '../functions/api/auth/[[path]].js';
import { SESSION_COOKIE, seal } from '../functions/_lib/session.js';
import { emptyEntry, serializeMdx, base64ToUtf8 } from '../src/lib/admin/content.js';

const env = { GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', SESSION_SECRET: 's'.repeat(40) };
const origin = 'https://buraklabs.studio';

async function call(path, { method = 'GET', body, login = 'buraksal52', signedIn = true, headers = {} } = {}) {
  const cookie = signedIn ? `${SESSION_COOKIE}=${await seal({ login, token: 'gho_test', exp: Math.floor(Date.now() / 1000) + 60 }, env.SESSION_SECRET)}` : '';
  const request = new Request(`${origin}/api/admin/${path}`, {
    method,
    headers: { Cookie: cookie, ...(method !== 'GET' ? { Origin: origin, 'X-Admin-Request': '1', 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined
  });
  const response = await adminRoute({ request, env, params: { path: path.split('?')[0].split('/') } });
  return { status: response.status, body: await response.json() };
}

function mockGithub() {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    const method = init.method ?? 'GET';
    if (method === 'GET' && String(url).includes('/contents/src/content/projects/en?')) return Response.json([{ type: 'file', name: 'a.mdx', path: 'src/content/projects/en/a.mdx', sha: 's1', size: 10 }, { type: 'dir', name: 'x', path: 'x', sha: 's', size: 0 }]);
    if (method === 'PUT') return Response.json({ content: { sha: 'newsha' }, commit: { html_url: 'https://github.com/o/r/commit/1' } });
    return Response.json({ message: 'nope' }, { status: 404 });
  };
  return calls;
}

test('requests without a valid owner session are rejected', async () => {
  mockGithub();
  assert.equal((await call('session', { signedIn: false })).status, 401);
  assert.equal((await call('session', { login: 'someone-else' })).status, 401);
  assert.equal((await call('session')).status, 200);
});

test('missing configuration fails closed', async () => {
  const response = await adminRoute({ request: new Request(`${origin}/api/admin/session`), env: {}, params: { path: ['session'] } });
  assert.equal(response.status, 503);
});

test('listing is limited to editable directories and returns files only', async () => {
  const calls = mockGithub();
  assert.equal((await call('list?dir=src%2Fpages')).status, 400);
  assert.equal((await call('list?dir=..%2F..')).status, 400);
  const ok = await call('list?dir=src%2Fcontent%2Fprojects%2Fen');
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body.files.map((file) => file.name), ['a.mdx']);
  assert.match(calls[0].init.headers.Authorization, /^Bearer gho_test$/);
});

test('writes outside the allowlist or with invalid content never reach GitHub', async () => {
  const calls = mockGithub();
  for (const path of ['package.json', 'src/content/projects/en/../../../x.mdx', 'functions/api/admin/[[path]].js', '.github/workflows/ci.yml']) {
    assert.equal((await call('file', { method: 'PUT', body: { path, content: 'x' } })).status, 400, path);
  }
  const invalid = await call('file', { method: 'PUT', body: { path: 'src/content/writing/en/a.mdx', content: 'no frontmatter' } });
  assert.equal(invalid.status, 422);
  assert.equal((await call('file', { method: 'DELETE', body: { path: 'src/data/site-content.json', sha: 'x' } })).status, 400);
  assert.equal(calls.length, 0);
});

test('a valid entry is committed with a content(create) message and the user token', async () => {
  const calls = mockGithub();
  const entry = emptyEntry('writing', 'en', 'hello');
  entry.data.seo = { title: 't', description: 'd' };
  const content = serializeMdx('writing', entry);
  const result = await call('file', { method: 'PUT', body: { path: 'src/content/writing/en/hello.mdx', content } });
  assert.equal(result.status, 200);
  assert.equal(result.body.sha, 'newsha');
  const sent = JSON.parse(calls[0].init.body);
  assert.equal(sent.message, 'content(create): src/content/writing/en/hello.mdx');
  assert.equal(sent.branch, 'main');
  assert.equal(base64ToUtf8(sent.content), content);
  assert.equal(sent.sha, undefined);
});

test('write requests from another origin or without the header are refused', async () => {
  const calls = mockGithub();
  const cookie = `${SESSION_COOKIE}=${await seal({ login: 'buraksal52', token: 't', exp: Math.floor(Date.now() / 1000) + 60 }, env.SESSION_SECRET)}`;
  const request = new Request(`${origin}/api/admin/file`, { method: 'PUT', headers: { Cookie: cookie, Origin: 'https://evil.example', 'X-Admin-Request': '1' }, body: '{}' });
  assert.equal((await adminRoute({ request, env, params: { path: ['file'] } })).status, 403);
  assert.equal(calls.length, 0);
});

test('media uploads must match their image type and stay inside public/media', async () => {
  const calls = mockGithub();
  const text = Buffer.from('<svg onload=alert(1)>').toString('base64');
  assert.equal((await call('media', { method: 'PUT', body: { path: 'public/media/a.png', data: text } })).status, 422);
  assert.equal((await call('media', { method: 'PUT', body: { path: 'public/x.png', data: text } })).status, 400);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]).toString('base64');
  assert.equal((await call('media', { method: 'PUT', body: { path: 'public/media/a.png', data: png } })).status, 200);
  assert.equal(calls.length, 1);
});

test('oauth login redirects with a state cookie, callback rejects a missing or wrong state', async () => {
  const login = await authRoute({ request: new Request(`${origin}/api/auth/login`), env, params: { path: ['login'] } });
  assert.equal(login.status, 302);
  assert.match(login.headers.get('Location'), /^https:\/\/github\.com\/login\/oauth\/authorize\?.*scope=repo/);
  assert.match(login.headers.get('Set-Cookie'), /HttpOnly/);
  const bad = await authRoute({ request: new Request(`${origin}/api/auth/callback?code=c&state=forged`), env, params: { path: ['callback'] } });
  assert.match(bad.headers.get('Location'), /error=state/);
});
