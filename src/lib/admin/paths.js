// Path allowlist shared by the admin UI and the Cloudflare Functions API.
// Nothing outside these patterns can be read or written through the admin.

export const SITE_CONTENT_PATH = 'src/data/site-content.json';
export const MEDIA_DIR = 'public/media';
export const COLLECTION_NAMES = ['projects', 'research', 'writing'];
export const LOCALES = ['en', 'tr'];

const ENTRY_RE = /^src\/content\/(projects|research|writing)\/(en|tr)\/([a-z0-9]+(?:-[a-z0-9]+)*)\.mdx$/;
const MEDIA_RE = /^public\/media\/([A-Za-z0-9][A-Za-z0-9._-]{0,99})\.(png|jpe?g|webp|avif|gif)$/i;

export const MAX_MEDIA_BYTES = 4 * 1024 * 1024;
export const MAX_TEXT_BYTES = 200 * 1024;

export function entryPath(collection, locale, slug) {
  return `src/content/${collection}/${locale}/${slug}.mdx`;
}

export function isValidSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
}

/** @returns {{ collection: string, locale: string, slug: string } | null} */
export function parseEntryPath(path) {
  const match = typeof path === 'string' ? ENTRY_RE.exec(path) : null;
  return match ? { collection: match[1], locale: match[2], slug: match[3] } : null;
}

/** @returns {'entry' | 'site' | 'media' | null} */
export function classifyPath(path) {
  if (path === SITE_CONTENT_PATH) return 'site';
  if (parseEntryPath(path)) return 'entry';
  if (typeof path === 'string' && MEDIA_RE.test(path)) return 'media';
  return null;
}

export function mediaExtension(path) {
  const match = typeof path === 'string' ? MEDIA_RE.exec(path) : null;
  return match ? match[2].toLowerCase() : null;
}

/** Directories the API may list. */
export function isListableDir(dir) {
  if (dir === MEDIA_DIR) return true;
  const match = /^src\/content\/(projects|research|writing)\/(en|tr)$/.exec(dir ?? '');
  return Boolean(match);
}

/** Cheap magic-byte check so a non-image cannot be committed under an image name. SVG is intentionally not allowed. */
export function looksLikeImage(bytes, ext) {
  const startsWith = (...sig) => sig.every((byte, index) => bytes[index] === byte);
  switch (ext) {
    case 'png': return startsWith(0x89, 0x50, 0x4e, 0x47);
    case 'jpg':
    case 'jpeg': return startsWith(0xff, 0xd8, 0xff);
    case 'gif': return startsWith(0x47, 0x49, 0x46, 0x38);
    case 'webp': return startsWith(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    case 'avif': return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
    default: return false;
  }
}

export function sanitizeMediaName(name) {
  const cleaned = String(name ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[^a-z0-9]+/, '')
    .replace(/-{2,}/g, '-');
  return cleaned.slice(-100);
}
