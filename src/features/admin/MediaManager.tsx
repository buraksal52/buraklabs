import { useCallback, useEffect, useState } from 'react';
import { MAX_MEDIA_BYTES, MEDIA_DIR, sanitizeMediaName } from '../../lib/admin/paths.js';
import { ApiError, listDir, uploadMedia, type RepoFile } from './api';

const readBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
  reader.onerror = () => reject(new Error('Could not read the file.'));
  reader.readAsDataURL(file);
});

export function MediaManager() {
  const [files, setFiles] = useState<RepoFile[] | null>(null);
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => listDir(MEDIA_DIR).then(setFiles).catch((error: ApiError) => setMessage({ kind: 'error', text: error.message })), []);
  useEffect(() => { refresh(); }, [refresh]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    const name = sanitizeMediaName(file.name);
    if (file.size > MAX_MEDIA_BYTES) return setMessage({ kind: 'error', text: 'Image is larger than 4 MB.' });
    setBusy(true);
    setMessage(null);
    try {
      await uploadMedia(`${MEDIA_DIR}/${name}`, await readBase64(file));
      setMessage({ kind: 'ok', text: `Uploaded. Use /media/${name} in content.` });
      await refresh();
    } catch (error) {
      setMessage({ kind: 'error', text: (error as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-panel" aria-labelledby="media-heading">
      <div className="admin-panel-head"><h2 id="media-heading">Media</h2><code>{MEDIA_DIR}</code></div>
      <div className="admin-field">
        <label htmlFor="media-upload">Upload image (PNG, JPG, WebP, AVIF, GIF · max 4 MB)</label>
        <input id="media-upload" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={busy} onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ''; }} />
        <small>Existing files are never overwritten. Reference an upload as <code>/media/file-name.ext</code> once the site has rebuilt.</small>
      </div>
      <div aria-live="polite">{message && <p role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind === 'error' ? 'admin-error' : 'notice'}>{message.text}</p>}</div>
      {files === null ? <p role="status">Loading…</p> : files.length === 0 ? <p>No media yet.</p> : (
        <ul className="admin-list">
          {files.map((file) => <li key={file.path}><code>/media/{file.name}</code><span>{Math.max(1, Math.round(file.size / 1024))} KB</span></li>)}
        </ul>
      )}
    </section>
  );
}
