import { HttpError } from './github.js';
import { SESSION_COOKIE, open, parseCookies } from './session.js';

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'same-origin'
};

export function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...headers } });
}

export function redirect(location, cookies = []) {
  const headers = new Headers({ Location: location, ...SECURITY_HEADERS });
  cookies.forEach((cookie) => headers.append('Set-Cookie', cookie));
  return new Response(null, { status: 302, headers });
}

export function readConfig(env) {
  const missing = ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'SESSION_SECRET'].filter((key) => !env[key]);
  if (missing.length) throw new HttpError(503, `Admin is not configured. Missing: ${missing.join(', ')}.`);
  if (env.SESSION_SECRET.length < 32) throw new HttpError(503, 'SESSION_SECRET must be at least 32 characters.');
  return {
    clientId: env.GITHUB_CLIENT_ID,
    clientSecret: env.GITHUB_CLIENT_SECRET,
    secret: env.SESSION_SECRET,
    allowedLogin: (env.ADMIN_GITHUB_LOGIN || 'buraksal52').toLowerCase(),
    repo: env.GITHUB_REPO || 'buraksal52/buraklabs',
    branch: env.GITHUB_BRANCH || 'main'
  };
}

export async function requireSession(request, config) {
  const value = parseCookies(request.headers.get('Cookie'))[SESSION_COOKIE];
  const session = value ? await open(value, config.secret) : null;
  if (!session || String(session.login).toLowerCase() !== config.allowedLogin) throw new HttpError(401, 'Sign in required.');
  return session;
}

/** State-changing requests must come from our own origin and carry the custom header. */
export function assertSameOriginWrite(request) {
  const origin = request.headers.get('Origin');
  if (!origin || origin !== new URL(request.url).origin || request.headers.get('X-Admin-Request') !== '1') {
    throw new HttpError(403, 'Cross-origin or malformed write request.');
  }
}

export function toErrorResponse(error) {
  if (error instanceof HttpError) return json({ error: error.message }, error.status);
  console.error('admin api error', error?.message);
  return json({ error: 'Unexpected server error.' }, 500);
}
