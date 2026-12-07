// GitHub OAuth sign-in for the single allowed owner account.
import { HttpError } from '../../_lib/github.js';
import { assertSameOriginWrite, json, readConfig, redirect, toErrorResponse } from '../../_lib/http.js';
import { SESSION_COOKIE, SESSION_SECONDS, STATE_COOKIE, parseCookies, randomToken, safeEqual, seal, serializeCookie } from '../../_lib/session.js';

async function login(request, config) {
  const url = new URL(request.url);
  const state = randomToken();
  const target = new URL('https://github.com/login/oauth/authorize');
  target.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: `${url.origin}/api/auth/callback`,
    scope: 'repo',
    state,
    allow_signup: 'false'
  }).toString();
  const secure = url.protocol === 'https:';
  return redirect(target.toString(), [serializeCookie(STATE_COOKIE, state, { maxAge: 600, path: '/api/auth', sameSite: 'Lax', secure })]);
}

async function callback(request, config) {
  const url = new URL(request.url);
  const secure = url.protocol === 'https:';
  const clearState = serializeCookie(STATE_COOKIE, '', { maxAge: 0, path: '/api/auth', sameSite: 'Lax', secure });
  const expected = parseCookies(request.headers.get('Cookie'))[STATE_COOKIE];
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  if (!expected || !state || !code || !safeEqual(expected, state)) return redirect('/admin?error=state', [clearState]);

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'buraklabs-admin' },
    body: JSON.stringify({ client_id: config.clientId, client_secret: config.clientSecret, code, redirect_uri: `${url.origin}/api/auth/callback` })
  });
  const tokenBody = await tokenResponse.json().catch(() => ({}));
  if (!tokenBody.access_token) return redirect('/admin?error=token', [clearState]);

  const userResponse = await fetch('https://api.github.com/user', {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${tokenBody.access_token}`, 'User-Agent': 'buraklabs-admin' }
  });
  const user = userResponse.ok ? await userResponse.json() : null;
  if (!user?.login || user.login.toLowerCase() !== config.allowedLogin) return redirect('/admin?error=forbidden', [clearState]);

  const sealed = await seal({ login: user.login, token: tokenBody.access_token, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }, config.secret);
  return redirect('/admin', [serializeCookie(SESSION_COOKIE, sealed, { maxAge: SESSION_SECONDS, path: '/api', secure }), clearState]);
}

export async function onRequest({ request, env, params }) {
  try {
    const config = readConfig(env);
    const action = [].concat(params.path ?? []).join('/');
    if (action === 'login' && request.method === 'GET') return await login(request, config);
    if (action === 'callback' && request.method === 'GET') return await callback(request, config);
    if (action === 'logout' && request.method === 'POST') {
      assertSameOriginWrite(request);
      const secure = new URL(request.url).protocol === 'https:';
      return json({ ok: true }, 200, { 'Set-Cookie': serializeCookie(SESSION_COOKIE, '', { maxAge: 0, path: '/api', secure }) });
    }
    throw new HttpError(404, 'Unknown auth route.');
  } catch (error) {
    return toErrorResponse(error);
  }
}
