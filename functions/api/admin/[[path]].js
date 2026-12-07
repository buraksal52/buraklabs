// Authenticated content API. Reads and commits only allowlisted repository paths.
import { MAX_MEDIA_BYTES, classifyPath, isListableDir, looksLikeImage, mediaExtension } from '../../../src/lib/admin/paths.js';
import { base64ToBytes, utf8ToBase64, validateText } from '../../../src/lib/admin/content.js';
import { HttpError, githubClient } from '../../_lib/github.js';
import { assertSameOriginWrite, json, readConfig, requireSession, toErrorResponse } from '../../_lib/http.js';

async function readJson(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new HttpError(400, 'Expected a JSON body.');
  return body;
}

const messageFor = (verb, path) => `content(${verb}): ${path}`;

export async function onRequest({ request, env, params }) {
  try {
    const config = readConfig(env);
    const session = await requireSession(request, config);
    const route = [].concat(params.path ?? []).join('/');
    const url = new URL(request.url);
    const github = githubClient({ token: session.token, repo: config.repo, branch: config.branch });
    if (request.method !== 'GET') assertSameOriginWrite(request);

    if (route === 'session' && request.method === 'GET') return json({ login: session.login, repo: config.repo, branch: config.branch });

    if (route === 'list' && request.method === 'GET') {
      const dir = url.searchParams.get('dir');
      if (!isListableDir(dir)) throw new HttpError(400, 'Directory is not editable.');
      return json({ files: await github.listDir(dir) });
    }

    if (route === 'file') {
      if (request.method === 'GET') {
        const path = url.searchParams.get('path');
        const kind = classifyPath(path);
        if (kind !== 'entry' && kind !== 'site') throw new HttpError(400, 'Path is not editable.');
        return json(await github.getFile(path));
      }
      if (request.method === 'PUT') {
        const { path, content, sha } = await readJson(request);
        const kind = classifyPath(path);
        if (kind !== 'entry' && kind !== 'site') throw new HttpError(400, 'Path is not editable.');
        if (typeof content !== 'string') throw new HttpError(400, 'content must be text.');
        const errors = validateText(path, content);
        if (errors.length) return json({ error: 'Validation failed.', details: errors }, 422);
        return json(await github.putFile({ path, contentBase64: utf8ToBase64(content), sha, message: messageFor(sha ? 'update' : 'create', path) }));
      }
      if (request.method === 'DELETE') {
        const { path, sha } = await readJson(request);
        if (classifyPath(path) !== 'entry') throw new HttpError(400, 'Only content entries can be deleted.');
        if (typeof sha !== 'string' || !sha) throw new HttpError(400, 'sha is required.');
        return json(await github.deleteFile({ path, sha, message: messageFor('delete', path) }));
      }
    }

    if (route === 'media' && request.method === 'PUT') {
      const { path, data } = await readJson(request);
      if (classifyPath(path) !== 'media' || typeof data !== 'string') throw new HttpError(400, 'Invalid media upload.');
      if (data.length > Math.ceil((MAX_MEDIA_BYTES * 4) / 3) + 8) throw new HttpError(413, 'Image is larger than 4 MB.');
      let bytes;
      try {
        bytes = base64ToBytes(data);
      } catch {
        throw new HttpError(400, 'Image data is not valid base64.');
      }
      if (bytes.length > MAX_MEDIA_BYTES) throw new HttpError(413, 'Image is larger than 4 MB.');
      if (!looksLikeImage(bytes, mediaExtension(path))) throw new HttpError(422, 'File content does not match its image extension.');
      // No sha: GitHub refuses to overwrite an existing file, so uploads can never replace media silently.
      return json(await github.putFile({ path, contentBase64: data.replace(/\s/g, ''), message: messageFor('create', path) }));
    }

    throw new HttpError(404, 'Unknown admin route.');
  } catch (error) {
    return toErrorResponse(error);
  }
}
