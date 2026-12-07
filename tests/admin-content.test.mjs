import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { emptyEntry, parseMdx, serializeMdx, validateEntry, validateSiteContent, utf8ToBase64, base64ToUtf8 } from '../src/lib/admin/content.js';
import { classifyPath, entryPath, looksLikeImage, sanitizeMediaName } from '../src/lib/admin/paths.js';
import { COLLECTIONS } from '../src/lib/admin/schema.js';

test('path allowlist accepts only content entries, site data and safe media', () => {
  assert.equal(classifyPath('src/content/projects/en/lucidui.mdx'), 'entry');
  assert.equal(classifyPath('src/data/site-content.json'), 'site');
  assert.equal(classifyPath('public/media/portrait.png'), 'media');
  for (const bad of ['../etc/passwd', 'src/content/projects/en/../../../package.json', 'src/content/projects/en/Evil.mdx', 'src/content/other/en/a.mdx', 'src/pages/index.astro', 'public/media/x.svg', 'public/media/a/b.png', '.github/workflows/ci.yml', 'functions/api/admin/[[path]].js', 'package.json', undefined]) {
    assert.equal(classifyPath(bad), null, String(bad));
  }
});

test('every existing content file round-trips without changing its data and validates', () => {
  for (const collection of Object.keys(COLLECTIONS)) {
    for (const locale of ['en', 'tr']) {
      const dir = `src/content/${collection}/${locale}`;
      for (const name of readdirSync(dir)) {
        const text = readFileSync(`${dir}/${name}`, 'utf8');
        const parsed = parseMdx(text);
        const again = parseMdx(serializeMdx(collection, parsed, text));
        assert.deepEqual(again.data, parsed.data, `${dir}/${name}`);
        assert.deepEqual(validateEntry(`${dir}/${name}`, text), [], `${dir}/${name}`);
      }
    }
  }
});

test('serializing an untouched entry does not rewrite its frontmatter', () => {
  const text = readFileSync('src/content/writing/en/engineering-notes-linux.mdx', 'utf8');
  assert.equal(serializeMdx('writing', parseMdx(text), text), text);
});

test('new entries start as drafts, quote date-like strings and stay valid', () => {
  const entry = emptyEntry('writing', 'en', 'hello-world');
  assert.equal(entry.data.draft, true);
  entry.data.title = 'Hello';
  entry.data.publishedAt = '2026-12-07';
  entry.data.seo = { title: 'Hello — BurakLabs', description: 'A note.' };
  const text = serializeMdx('writing', entry);
  assert.match(text, /publishedAt: "2026-12-07"/);
  assert.deepEqual(validateEntry(entryPath('writing', 'en', 'hello-world'), text), []);
  assert.equal(parseMdx(text).data.publishedAt, '2026-12-07');
});

test('validation blocks wrong folders, bad urls and empty published entries', () => {
  const entry = emptyEntry('projects', 'en', 'demo');
  entry.data.seo = { title: 't', description: 'd' };
  const draft = serializeMdx('projects', entry);
  assert.deepEqual(validateEntry(entryPath('projects', 'en', 'demo'), draft), []);
  assert.ok(validateEntry(entryPath('projects', 'tr', 'demo'), draft).some((error) => error.includes('locale')));
  assert.ok(validateEntry(entryPath('projects', 'en', 'other'), draft).some((error) => error.includes('slug')));
  entry.data.draft = false;
  assert.ok(validateEntry(entryPath('projects', 'en', 'demo'), serializeMdx('projects', entry)).length >= 3);
  entry.data.repositoryUrl = 'javascript:alert(1)';
  assert.ok(validateEntry(entryPath('projects', 'en', 'demo'), serializeMdx('projects', entry)).some((error) => error.includes('repositoryUrl')));
  assert.ok(validateEntry(entryPath('projects', 'en', 'demo'), 'no frontmatter here').length > 0);
});

test('schema keys match the Zod schemas in content.config.ts', () => {
  const source = readFileSync('src/content.config.ts', 'utf8');
  const identity = new Set(['id', 'translationKey', 'locale', 'slug']);
  for (const [collection, schemaName] of [['projects', 'projectSchema'], ['research', 'researchSchema'], ['writing', 'writingSchema']]) {
    const block = source.slice(source.indexOf(`const ${schemaName}`), source.indexOf('});', source.indexOf(`const ${schemaName}`)));
    const zodKeys = [...block.matchAll(/^\s{2}(\w+):/gm)].map((match) => match[1]).filter((key) => key !== 'seo' && !identity.has(key));
    const editorKeys = COLLECTIONS[collection].fields.map((field) => field.name.split('.')[0]).filter((key) => key !== 'seo');
    assert.deepEqual([...new Set(editorKeys)].sort(), zodKeys.sort(), collection);
  }
});

test('site content validation accepts the real file and rejects bad shapes', () => {
  assert.deepEqual(validateSiteContent(readFileSync('src/data/site-content.json', 'utf8')), []);
  assert.ok(validateSiteContent('{').length);
  assert.ok(validateSiteContent('{"profile":{},"links":{},"about":{"en":{}}}').length);
  assert.ok(validateSiteContent('{"profile":{"a":1},"links":{},"about":{"en":{},"tr":{}}}').length);
});

test('media helpers reject mismatched content and normalize names', () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(looksLikeImage(png, 'png'), true);
  assert.equal(looksLikeImage(png, 'jpg'), false);
  assert.equal(looksLikeImage(new TextEncoder().encode('<svg onload=alert(1)>'), 'png'), false);
  assert.equal(sanitizeMediaName('Ömer Portre (1).PNG'), 'omer-portre-1-.png');
});

test('utf-8 base64 round trip keeps Turkish characters', () => {
  const text = 'Şişli — çalışma ğüöı İ';
  assert.equal(base64ToUtf8(utf8ToBase64(text)), text);
});
