import test from 'node:test';
import assert from 'node:assert/strict';
import { open, parseCookies, safeEqual, seal, serializeCookie } from '../functions/_lib/session.js';
import { assertSameOriginWrite, readConfig } from '../functions/_lib/http.js';

const secret = 'x'.repeat(40);
const future = () => Math.floor(Date.now() / 1000) + 60;

test('sealed sessions round trip and hide the token', async () => {
  const sealed = await seal({ login: 'owner', token: 'gho_secret', exp: future() }, secret);
  assert.ok(!sealed.includes('gho_secret'));
  assert.equal((await open(sealed, secret)).login, 'owner');
});

test('tampered, wrong-secret and expired sessions are rejected', async () => {
  const sealed = await seal({ login: 'owner', token: 't', exp: future() }, secret);
  const tampered = `${sealed.slice(0, -2)}${sealed.endsWith('AA') ? 'BB' : 'AA'}`;
  assert.equal(await open(tampered, secret), null);
  assert.equal(await open(sealed, 'y'.repeat(40)), null);
  assert.equal(await open(await seal({ login: 'owner', token: 't', exp: 1 }, secret), secret), null);
  assert.equal(await open('not-a-session', secret), null);
});

test('cookies are HttpOnly, scoped and parsed back', () => {
  const cookie = serializeCookie('a', 'b', { maxAge: 10, path: '/api' });
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Strict/);
  assert.deepEqual(parseCookies('a=1; b=two=2'), { a: '1', b: 'two=2' });
  assert.equal(safeEqual('abc', 'abc'), true);
  assert.equal(safeEqual('abc', 'abd'), false);
});

test('writes need same origin and the admin header', () => {
  const request = (headers) => new Request('https://buraklabs.studio/api/admin/file', { method: 'PUT', headers });
  assert.doesNotThrow(() => assertSameOriginWrite(request({ Origin: 'https://buraklabs.studio', 'X-Admin-Request': '1' })));
  assert.throws(() => assertSameOriginWrite(request({ Origin: 'https://evil.example', 'X-Admin-Request': '1' })));
  assert.throws(() => assertSameOriginWrite(request({ 'X-Admin-Request': '1' })));
  assert.throws(() => assertSameOriginWrite(request({ Origin: 'https://buraklabs.studio' })));
});

test('config fails closed without secrets', () => {
  assert.throws(() => readConfig({}), /not configured/);
  assert.throws(() => readConfig({ GITHUB_CLIENT_ID: 'a', GITHUB_CLIENT_SECRET: 'b', SESSION_SECRET: 'short' }), /32 characters/);
  assert.equal(readConfig({ GITHUB_CLIENT_ID: 'a', GITHUB_CLIENT_SECRET: 'b', SESSION_SECRET: secret }).allowedLogin, 'buraksal52');
});
