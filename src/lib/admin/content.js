// MDX frontmatter parsing, serialization and validation, shared by the editor and the API.
import { Document, Scalar, parseDocument } from 'yaml';
import { IDENTITY_KEYS, fieldsFor } from './schema.js';
import { MAX_TEXT_BYTES, SITE_CONTENT_PATH, isValidSlug, parseEntryPath } from './paths.js';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/;

export function getIn(object, dotted) {
  return dotted.split('.').reduce((value, key) => (value && typeof value === 'object' ? value[key] : undefined), object);
}

export function setIn(object, dotted, value) {
  const keys = dotted.split('.');
  let cursor = object;
  keys.slice(0, -1).forEach((key) => {
    if (!cursor[key] || typeof cursor[key] !== 'object') cursor[key] = {};
    cursor = cursor[key];
  });
  cursor[keys[keys.length - 1]] = value;
}

const isEmpty = (value) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);

/** @returns {{ data: Record<string, any>, body: string }} */
export function parseMdx(text) {
  const match = FRONTMATTER.exec(text);
  if (!match) throw new Error('File has no frontmatter block.');
  const doc = parseDocument(match[1]);
  if (doc.errors.length) throw new Error(`Frontmatter is not valid YAML: ${doc.errors[0].message}`);
  const data = doc.toJS() ?? {};
  if (typeof data !== 'object' || Array.isArray(data)) throw new Error('Frontmatter must be a mapping.');
  return { data, body: match[2].replace(/^(?:\r?\n)+/, '') };
}

// Astro/YAML 1.1 readers turn bare dates and words like "no" into non-strings; quote anything ambiguous.
const NEEDS_QUOTES = /^(?:\d{4}-\d{2}-\d{2}.*|y|n|yes|no|on|off|true|false|null|~|[-+]?[\d.]+(?:e[-+]?\d+)?)$/i;

function toNode(doc, value) {
  if (typeof value === 'string' && NEEDS_QUOTES.test(value)) {
    const scalar = new Scalar(value);
    scalar.type = 'QUOTE_DOUBLE';
    return scalar;
  }
  if (Array.isArray(value)) {
    const seq = doc.createNode(value.map((item) => toNode(doc, item)));
    seq.flow = true;
    return seq;
  }
  return doc.createNode(value);
}

/**
 * Serialize an entry. When `original` is given, untouched keys keep their formatting
 * and unknown keys survive, so commits only contain real changes.
 */
export function serializeMdx(collection, { data, body }, original) {
  let doc = new Document({});
  if (original) {
    const match = FRONTMATTER.exec(original);
    if (match) doc = parseDocument(match[1]);
  }
  const current = doc.toJS() ?? {};
  const writeKey = (dotted, value, keep) => {
    const keys = dotted.split('.');
    if (JSON.stringify(getIn(current, dotted)) === JSON.stringify(value)) return;
    if (isEmpty(value) && !keep) {
      doc.deleteIn(keys);
      return;
    }
    doc.setIn(keys, toNode(doc, value));
  };
  IDENTITY_KEYS.forEach((key) => writeKey(key, data[key], true));
  fieldsFor(collection).forEach((field) => {
    const value = getIn(data, field.name);
    writeKey(field.name, value, Boolean(field.required));
  });
  const frontmatter = doc.toString({ lineWidth: 0, flowCollectionPadding: false });
  const cleanBody = String(body ?? '').replace(/\s+$/, '');
  return `---\n${frontmatter}---\n\n${cleanBody}\n`;
}

export function emptyEntry(collection, locale, slug) {
  const data = { id: `${slug}-${locale}`, translationKey: slug, locale, slug, draft: true };
  fieldsFor(collection).forEach((field) => {
    if (field.name === 'draft') return;
    if (field.type === 'list') setIn(data, field.name, []);
    else if (field.type === 'boolean') setIn(data, field.name, false);
    else if (field.type === 'select') setIn(data, field.name, field.options[field.name === 'maturity' ? field.options.length - 1 : 0]);
    else if (field.required) setIn(data, field.name, '');
  });
  return { data, body: '' };
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** @returns {string[]} human-readable problems; empty means the entry is safe to commit. */
export function validateEntry(path, text) {
  const target = parseEntryPath(path);
  if (!target) return ['Path is not a content entry.'];
  if (new TextEncoder().encode(text).length > MAX_TEXT_BYTES) return ['File is larger than 200 KB.'];
  let parsed;
  try {
    parsed = parseMdx(text);
  } catch (error) {
    return [error.message];
  }
  const { data, body } = parsed;
  const errors = [];
  if (data.locale !== target.locale) errors.push(`locale must be "${target.locale}" for this folder.`);
  if (data.slug !== target.slug || !isValidSlug(data.slug)) errors.push(`slug must equal the file name "${target.slug}".`);
  ['id', 'translationKey'].forEach((key) => {
    if (typeof data[key] !== 'string' || !data[key]) errors.push(`${key} is required.`);
  });
  if (data.draft !== undefined && typeof data.draft !== 'boolean') errors.push('draft must be true or false.');
  const publishing = data.draft === false;
  fieldsFor(target.collection).forEach((field) => {
    const value = getIn(data, field.name);
    if (value === undefined) {
      if (field.required) errors.push(`${field.name} is required.`);
      return;
    }
    if (value === '') {
      if (field.required && publishing) errors.push(`${field.name} cannot be empty on a published entry.`);
      else if (field.type === 'url') errors.push(`${field.name} must be a URL or removed.`);
      return;
    }
    switch (field.type) {
      case 'boolean':
        if (typeof value !== 'boolean') errors.push(`${field.name} must be true or false.`);
        break;
      case 'select':
        if (!field.options.includes(value)) errors.push(`${field.name} must be one of: ${field.options.join(', ')}.`);
        break;
      case 'list':
        if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !item.trim())) errors.push(`${field.name} must be a list of non-empty text values.`);
        else if (field.itemType === 'url' && value.some((item) => !isHttpUrl(item))) errors.push(`${field.name} must contain only http(s) URLs.`);
        else if (field.required && publishing && !value.length) errors.push(`${field.name} cannot be empty on a published entry.`);
        break;
      case 'url':
        if (typeof value !== 'string' || !isHttpUrl(value)) errors.push(`${field.name} must be an http(s) URL.`);
        break;
      default:
        if (typeof value !== 'string') errors.push(`${field.name} must be text.`);
    }
  });
  if (publishing && !body.trim()) errors.push('A published entry needs body text.');
  return errors;
}

export function validateSiteContent(text) {
  if (new TextEncoder().encode(text).length > MAX_TEXT_BYTES) return ['File is larger than 200 KB.'];
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return ['site-content.json is not valid JSON.'];
  }
  const errors = [];
  const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
  ['profile', 'links', 'about'].forEach((key) => {
    if (!isObject(data?.[key])) errors.push(`"${key}" must be an object.`);
  });
  ['en', 'tr'].forEach((locale) => {
    if (!isObject(data?.about?.[locale])) errors.push(`"about.${locale}" must be an object.`);
  });
  const walk = (value, trail) => {
    if (isObject(value)) Object.entries(value).forEach(([key, child]) => walk(child, `${trail}.${key}`));
    else if (typeof value !== 'string') errors.push(`${trail} must be text.`);
  };
  if (!errors.length) walk(data, 'site-content');
  return errors;
}

export function validateText(path, text) {
  return path === SITE_CONTENT_PATH ? validateSiteContent(text) : validateEntry(path, text);
}

export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return btoa(binary);
}

export function base64ToBytes(base64) {
  const binary = atob(base64.replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export function base64ToUtf8(base64) {
  return new TextDecoder().decode(base64ToBytes(base64));
}
