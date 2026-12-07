import { useCallback, useEffect, useState } from 'react';
import './admin.css';
import { LOCALES } from '../../lib/admin/paths.js';
import { COLLECTIONS } from '../../lib/admin/schema.js';
import { parseMdx } from '../../lib/admin/content.js';
import { ApiError, SESSION_EXPIRED, api, listDir, loadFile } from './api';
import { EntryEditor } from './EntryEditor';
import { MediaManager } from './MediaManager';
import { SiteEditor } from './SiteEditor';

type Session = { login: string; repo: string; branch: string };
type Section = { kind: 'collection'; collection: string } | { kind: 'site' } | { kind: 'media' };
type Row = { slug: string; title: string; draft: boolean };

const LOGIN_ERRORS: Record<string, string> = {
  state: 'Sign-in was interrupted. Please try again.',
  token: 'GitHub did not return a token. Please try again.',
  forbidden: 'This GitHub account is not allowed to use the admin.'
};

function CollectionList({ collection, onOpen }: { collection: string; onOpen: (locale: string, slug: string | null) => void }) {
  const [locale, setLocale] = useState<string>('en');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRows(null);
    setError(null);
    listDir(`src/content/${collection}/${locale}`).then(async (files) => {
      const loaded = await Promise.all(files.filter((file) => file.name.endsWith('.mdx')).map(async (file) => {
        const slug = file.name.replace(/\.mdx$/, '');
        try {
          const { data } = parseMdx((await loadFile(file.path)).content);
          return { slug, title: String(data.title || slug), draft: data.draft !== false };
        } catch {
          return { slug, title: `${slug} (unreadable)`, draft: true };
        }
      }));
      if (!cancelled) setRows(loaded);
    }).catch((failure: ApiError) => !cancelled && setError(failure.message));
    return () => { cancelled = true; };
  }, [collection, locale]);

  return (
    <section className="admin-panel" aria-labelledby="list-heading">
      <div className="admin-panel-head">
        <h2 id="list-heading">{COLLECTIONS[collection as keyof typeof COLLECTIONS].label}</h2>
        <div role="group" aria-label="Language" className="admin-segment">
          {LOCALES.map((item) => <button key={item} type="button" aria-pressed={locale === item} onClick={() => setLocale(item)}>{item.toUpperCase()}</button>)}
        </div>
      </div>
      <div className="admin-actions"><button type="button" className="admin-primary" onClick={() => onOpen(locale, null)}>New entry</button></div>
      {error && <p role="alert" className="admin-error">{error}</p>}
      {!error && rows === null && <p role="status">Loading…</p>}
      {rows?.length === 0 && <p>No {locale.toUpperCase()} entries yet.</p>}
      {rows && rows.length > 0 && (
        <ul className="admin-list">
          {rows.map((row) => (
            <li key={row.slug}>
              <button type="button" className="admin-row" onClick={() => onOpen(locale, row.slug)}>
                <strong>{row.title}</strong>
                <span className={row.draft ? 'status' : 'status admin-live'}>{row.draft ? 'draft' : 'published'}</span>
                <code>{row.slug}</code>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [problem, setProblem] = useState<string | null>(null);
  const [section, setSection] = useState<Section>({ kind: 'collection', collection: 'projects' });
  const [editing, setEditing] = useState<{ locale: string; slug: string | null } | null>(null);
  const [listVersion, setListVersion] = useState(0);
  const [unsaved, setUnsaved] = useState(false);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get('error');
    if (error) setProblem(LOGIN_ERRORS[error] ?? 'Sign-in failed.');
    api<Session>('admin/session').then(setSession).catch((failure: ApiError) => {
      setSession(null);
      if (failure.status !== 401) setProblem(failure.message);
    });
  }, []);

  useEffect(() => {
    const expired = () => {
      setSession(null);
      setEditing(null);
      setProblem('Your session expired. Sign in again; unsaved text in an open editor was not saved.');
    };
    window.addEventListener(SESSION_EXPIRED, expired);
    return () => window.removeEventListener(SESSION_EXPIRED, expired);
  }, []);

  const signOut = useCallback(async () => {
    await api('auth/logout', { method: 'POST' }).catch(() => undefined);
    setSession(null);
  }, []);

  if (session === undefined) return <p role="status">Checking session…</p>;
  if (session === null) {
    return (
      <section className="admin-panel admin-login" aria-labelledby="login-heading">
        <h2 id="login-heading">Sign in</h2>
        <p>Only the site owner's GitHub account can edit content.</p>
        {problem && <p role="alert" className="admin-error">{problem}</p>}
        <a className="button-link" href="/api/auth/login">Continue with GitHub</a>
      </section>
    );
  }

  const confirmLeave = () => !unsaved || window.confirm('Discard unsaved changes?');
  const choose = (next: Section) => {
    if (!confirmLeave()) return;
    setSection(next);
    setEditing(null);
  };
  return (
    <div className="admin-layout">
      <nav aria-label="Admin sections" className="admin-nav">
        {Object.entries(COLLECTIONS).map(([key, value]) => (
          <button key={key} type="button" aria-current={section.kind === 'collection' && section.collection === key ? 'page' : undefined} onClick={() => choose({ kind: 'collection', collection: key })}>{value.label}</button>
        ))}
        <button type="button" aria-current={section.kind === 'site' ? 'page' : undefined} onClick={() => choose({ kind: 'site' })}>Profile and About</button>
        <button type="button" aria-current={section.kind === 'media' ? 'page' : undefined} onClick={() => choose({ kind: 'media' })}>Media</button>
        <p className="admin-who">{session.login}<br /><small>{session.repo}@{session.branch}</small></p>
        <button type="button" onClick={() => confirmLeave() && signOut()}>Sign out</button>
      </nav>
      <div className="admin-main">
        {section.kind === 'site' && <SiteEditor />}
        {section.kind === 'media' && <MediaManager />}
        {section.kind === 'collection' && (editing
          ? <EntryEditor key={`${section.collection}-${editing.locale}-${editing.slug}`} collection={section.collection} locale={editing.locale} slug={editing.slug} onDirtyChange={setUnsaved} onClose={(changed) => { setEditing(null); if (changed) setListVersion((value) => value + 1); }} />
          : <CollectionList key={`${section.collection}-${listVersion}`} collection={section.collection} onOpen={(locale, slug) => setEditing({ locale, slug })} />)}
      </div>
    </div>
  );
}
