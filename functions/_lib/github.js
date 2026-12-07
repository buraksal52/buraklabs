// Minimal GitHub Contents API client. Every call runs with the signed-in owner's own token.
import { base64ToUtf8 } from '../../src/lib/admin/content.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/');

export function githubClient({ token, repo, branch }) {
  async function call(path, init = {}) {
    const response = await fetch(`https://api.github.com${path}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'buraklabs-admin',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers
      }
    });
    if (response.ok) return response.json();
    if (response.status === 404) throw new HttpError(404, 'Not found in the repository.');
    if (response.status === 401) throw new HttpError(401, 'GitHub rejected the session token. Sign in again.');
    if (response.status === 403) throw new HttpError(403, 'GitHub denied access (permissions or rate limit).');
    if (response.status === 409 || response.status === 422) throw new HttpError(409, 'The file changed on GitHub or already exists. Reload it and try again.');
    throw new HttpError(502, `GitHub request failed (${response.status}).`);
  }

  const contentsUrl = (path) => `/repos/${repo}/contents/${encodePath(path)}`;

  return {
    async listDir(dir) {
      try {
        const items = await call(`${contentsUrl(dir)}?ref=${encodeURIComponent(branch)}`);
        return items.filter((item) => item.type === 'file').map(({ name, path, sha, size }) => ({ name, path, sha, size }));
      } catch (error) {
        if (error.status === 404) return [];
        throw error;
      }
    },
    async getFile(path) {
      const file = await call(`${contentsUrl(path)}?ref=${encodeURIComponent(branch)}`);
      if (Array.isArray(file) || file.type !== 'file') throw new HttpError(404, 'Not a file.');
      if (file.encoding !== 'base64' || typeof file.content !== 'string') throw new HttpError(413, 'File is too large to edit here.');
      return { path: file.path, sha: file.sha, content: base64ToUtf8(file.content) };
    },
    async putFile({ path, contentBase64, sha, message }) {
      const result = await call(contentsUrl(path), { method: 'PUT', body: JSON.stringify({ message, content: contentBase64, branch, ...(sha ? { sha } : {}) }) });
      return { sha: result.content.sha, commitUrl: result.commit?.html_url };
    },
    async deleteFile({ path, sha, message }) {
      const result = await call(contentsUrl(path), { method: 'DELETE', body: JSON.stringify({ message, sha, branch }) });
      return { commitUrl: result.commit?.html_url };
    }
  };
}
