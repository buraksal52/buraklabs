// Encrypted session cookie. The GitHub token lives only inside this AES-GCM sealed value,
// so it is never readable by client JavaScript (HttpOnly) or by anyone without SESSION_SECRET.

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const SESSION_COOKIE = 'bl_admin_session';
export const STATE_COOKIE = 'bl_admin_oauth_state';
export const SESSION_SECONDS = 8 * 60 * 60;

const toBase64Url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));

async function deriveKey(secret) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(secret));
  return crypto.subtle.importKey('raw', digest, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function seal(payload, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await deriveKey(secret), encoder.encode(JSON.stringify(payload))));
  const joined = new Uint8Array(iv.length + cipher.length);
  joined.set(iv);
  joined.set(cipher, iv.length);
  return toBase64Url(joined);
}

/** Returns the payload, or null when the value is tampered, malformed or expired. */
export async function open(value, secret) {
  try {
    const bytes = fromBase64Url(value);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, await deriveKey(secret), bytes.slice(12));
    const payload = JSON.parse(decoder.decode(plain));
    if (typeof payload.exp !== 'number' || payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(header) {
  const cookies = {};
  String(header ?? '').split(';').forEach((part) => {
    const index = part.indexOf('=');
    if (index > 0) cookies[part.slice(0, index).trim()] = part.slice(index + 1).trim();
  });
  return cookies;
}

export function serializeCookie(name, value, { maxAge, path = '/', sameSite = 'Strict', secure = true } = {}) {
  return [`${name}=${value}`, `Path=${path}`, 'HttpOnly', `SameSite=${sameSite}`, secure ? 'Secure' : '', maxAge === undefined ? '' : `Max-Age=${maxAge}`].filter(Boolean).join('; ');
}

export function randomToken() {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(24)));
}

export function safeEqual(a, b) {
  const left = encoder.encode(String(a));
  const right = encoder.encode(String(b));
  let diff = left.length ^ right.length;
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) diff |= (left[index] ?? 0) ^ (right[index] ?? 0);
  return diff === 0;
}
