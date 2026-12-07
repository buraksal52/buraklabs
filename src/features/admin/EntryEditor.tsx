import { useEffect, useMemo, useState } from 'react';
import { emptyEntry, getIn, parseMdx, serializeMdx, setIn, validateEntry } from '../../lib/admin/content.js';
import { entryPath, isValidSlug } from '../../lib/admin/paths.js';
import { COLLECTIONS, fieldsFor } from '../../lib/admin/schema.js';
import { ApiError, loadFile, removeFile, saveFile } from './api';
import { Field } from './fields';

type Props = {
  collection: string;
  locale: string;
  slug: string | null;
  onClose: (changed: boolean) => void;
  onDirtyChange?: (dirty: boolean) => void;
};

type Entry = { data: Record<string, any>; body: string };

export function EntryEditor({ collection, locale, slug, onClose, onDirtyChange }: Props) {
  const isNew = slug === null;
  const [newSlug, setNewSlug] = useState('');
  const [entry, setEntry] = useState<Entry | null>(null);
  const [original, setOriginal] = useState<string | undefined>();
  const [sha, setSha] = useState<string | undefined>();
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ kind: 'idle' | 'loading' | 'saving' | 'error' | 'saved'; message?: string; details?: string[]; link?: string }>({ kind: isNew ? 'idle' : 'loading' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentSlug = isNew ? newSlug : slug;
  const path = currentSlug ? entryPath(collection, locale, currentSlug) : '';

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    loadFile(entryPath(collection, locale, slug)).then((file) => {
      if (cancelled) return;
      try {
        setEntry(parseMdx(file.content));
        setOriginal(file.content);
        setSha(file.sha);
        setStatus({ kind: 'idle' });
      } catch (error) {
        setStatus({ kind: 'error', message: (error as Error).message });
      }
    }).catch((error: ApiError) => !cancelled && setStatus({ kind: 'error', message: error.message }));
    return () => { cancelled = true; };
  }, [collection, locale, slug, isNew]);

  useEffect(() => {
    onDirtyChange?.(dirty);
    return () => onDirtyChange?.(false);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const startNew = () => {
    if (!isValidSlug(newSlug)) {
      setStatus({ kind: 'error', message: 'Slug must be lowercase letters, numbers and single hyphens.' });
      return;
    }
    setEntry(emptyEntry(collection, locale, newSlug));
    setDirty(true);
    setStatus({ kind: 'idle' });
  };

  const update = (mutate: (draft: Entry) => void) => {
    setEntry((current) => {
      if (!current) return current;
      const next: Entry = { data: structuredClone(current.data), body: current.body };
      mutate(next);
      return next;
    });
    setDirty(true);
    setStatus((current) => (current.kind === 'saved' ? { kind: 'idle' } : current));
  };

  const serialized = useMemo(() => (entry ? serializeMdx(collection, entry, original) : ''), [entry, collection, original]);

  const save = async () => {
    if (!entry || !path) return;
    const problems = validateEntry(path, serialized);
    if (problems.length) {
      setStatus({ kind: 'error', message: 'Fix these before saving:', details: problems });
      return;
    }
    setStatus({ kind: 'saving' });
    try {
      const result = await saveFile(path, serialized, sha);
      setSha(result.sha);
      setOriginal(serialized);
      setDirty(false);
      setStatus({ kind: 'saved', message: 'Committed to GitHub. Cloudflare will rebuild the site.', link: result.commitUrl });
    } catch (error) {
      const failure = error as ApiError;
      setStatus({ kind: 'error', message: failure.message, details: failure.details });
    }
  };

  const remove = async () => {
    if (!sha || !path) return;
    setStatus({ kind: 'saving' });
    try {
      await removeFile(path, sha);
      setDirty(false);
      onClose(true);
    } catch (error) {
      setStatus({ kind: 'error', message: (error as ApiError).message });
    }
  };

  const close = () => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    onClose(false);
  };

  const title = COLLECTIONS[collection as keyof typeof COLLECTIONS].label;

  if (isNew && !entry) {
    return (
      <section className="admin-panel" aria-labelledby="new-heading">
        <h2 id="new-heading">New {title.toLowerCase()} entry ({locale.toUpperCase()})</h2>
        <div className="admin-field">
          <label htmlFor="new-slug">Slug (becomes the URL and file name)</label>
          <input id="new-slug" value={newSlug} onChange={(event) => setNewSlug(event.target.value.toLowerCase())} placeholder="my-new-entry" autoFocus />
          <small>Use the same slug in EN and TR so the two languages link together.</small>
        </div>
        {status.kind === 'error' && <p role="alert" className="admin-error">{status.message}</p>}
        <div className="admin-actions"><button type="button" className="admin-primary" onClick={startNew}>Create draft</button><button type="button" onClick={() => onClose(false)}>Cancel</button></div>
      </section>
    );
  }

  if (!entry) {
    return (
      <section className="admin-panel">
        {status.kind === 'error' ? <p role="alert" className="admin-error">{status.message}</p> : <p role="status">Loading…</p>}
        <div className="admin-actions"><button type="button" onClick={() => onClose(false)}>Back</button></div>
      </section>
    );
  }

  const busy = status.kind === 'saving';
  return (
    <section className="admin-panel" aria-labelledby="entry-heading">
      <div className="admin-panel-head">
        <h2 id="entry-heading">{entry.data.title || currentSlug}</h2>
        <code>{path}</code>
      </div>
      <fieldset className="admin-identity" disabled>
        <legend>Identity (fixed once created)</legend>
        <p>id <code>{entry.data.id}</code> · locale <code>{entry.data.locale}</code> · slug <code>{entry.data.slug}</code></p>
      </fieldset>
      <div className="admin-field">
        <label htmlFor="translation-key">Translation key</label>
        <input id="translation-key" value={entry.data.translationKey ?? ''} onChange={(event) => update((draft) => { draft.data.translationKey = event.target.value; })} />
        <small>Must match the other language's entry.</small>
      </div>
      {fieldsFor(collection).map((field) => (
        <Field key={field.name} field={field} value={getIn(entry.data, field.name)} disabled={busy} onChange={(value) => update((draft) => setIn(draft.data, field.name, value))} />
      ))}
      {entry.data.draft === false && <p className="notice">Published entries go live on the next build. Publish only claims you can back with evidence.</p>}
      <div className="admin-field">
        <label htmlFor="entry-body">Body (MDX)</label>
        <textarea id="entry-body" className="admin-body" rows={18} value={entry.body} disabled={busy} spellCheck onChange={(event) => update((draft) => { draft.body = event.target.value; })} />
        <small>Markdown plus MDX components. A broken MDX body fails the site build, so keep drafts as drafts until they build.</small>
      </div>
      <div aria-live="polite">
        {status.kind === 'error' && <div role="alert" className="admin-error"><p>{status.message}</p>{status.details?.length ? <ul>{status.details.map((detail) => <li key={detail}>{detail}</li>)}</ul> : null}</div>}
        {status.kind === 'saved' && <p className="notice">{status.message} {status.link && <a href={status.link} target="_blank" rel="noreferrer">View commit</a>}</p>}
      </div>
      <div className="admin-actions">
        <button type="button" className="admin-primary" disabled={busy || !dirty} onClick={save}>{busy ? 'Saving…' : isNew && !sha ? 'Create entry' : 'Save to GitHub'}</button>
        <button type="button" onClick={close}>Close</button>
        {sha && (confirmDelete
          ? <><button type="button" className="admin-danger" disabled={busy} onClick={remove}>Yes, delete permanently</button><button type="button" onClick={() => setConfirmDelete(false)}>Keep</button></>
          : <button type="button" className="admin-danger" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete</button>)}
      </div>
    </section>
  );
}
