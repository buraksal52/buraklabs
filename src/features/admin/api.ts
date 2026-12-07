export const SESSION_EXPIRED = 'admin:session-expired';

export class ApiError extends Error {
  status: number;
  details: string[];
  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export type RepoFile = { name: string; path: string; sha: string; size: number };
export type LoadedFile = { path: string; sha: string; content: string };
export type WriteResult = { sha: string; commitUrl?: string };

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const method = init.method ?? 'GET';
  let response: Response;
  try {
    response = await fetch(`/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: { ...(method !== 'GET' ? { 'X-Admin-Request': '1' } : {}), ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
      body: init.body ? JSON.stringify(init.body) : undefined
    });
  } catch {
    throw new ApiError(0, 'Network error. Check your connection.');
  }
  const type = response.headers.get('Content-Type') ?? '';
  if (!type.includes('application/json')) {
    throw new ApiError(response.status, response.status === 404
      ? 'The admin API is not running here. Use `npm run admin:dev` locally or the deployed site.'
      : `The server returned an unexpected response (${response.status}). Try again in a moment.`);
  }
  const body = await response.json();
  if (response.status === 401 && path !== 'admin/session') window.dispatchEvent(new Event(SESSION_EXPIRED));
  if (!response.ok) throw new ApiError(response.status, body.error ?? 'Request failed.', body.details ?? []);
  return body as T;
}

export const listDir = (dir: string) => api<{ files: RepoFile[] }>(`admin/list?dir=${encodeURIComponent(dir)}`).then((result) => result.files);
export const loadFile = (path: string) => api<LoadedFile>(`admin/file?path=${encodeURIComponent(path)}`);
export const saveFile = (path: string, content: string, sha?: string) => api<WriteResult>('admin/file', { method: 'PUT', body: { path, content, sha } });
export const removeFile = (path: string, sha: string) => api<{ commitUrl?: string }>('admin/file', { method: 'DELETE', body: { path, sha } });
export const uploadMedia = (path: string, data: string) => api<WriteResult>('admin/media', { method: 'PUT', body: { path, data } });
