import { useEffect, useState } from 'react';
import { validateSiteContent } from '../../lib/admin/content.js';
import { SITE_CONTENT_PATH } from '../../lib/admin/paths.js';
import { ApiError, loadFile, saveFile } from './api';

type Tree = { [key: string]: string | Tree };

const LONG_KEYS = new Set(['whoIAm', 'whoIAmDetail', 'whatIDo', 'whatIDoDetail', 'whereThisLeads']);

function setAt(tree: Tree, trail: string[], value: string): Tree {
  const [head, ...rest] = trail;
  return { ...tree, [head]: rest.length ? setAt(tree[head] as Tree, rest, value) : value };
}

function Branch({ tree, trail, onChange }: { tree: Tree; trail: string[]; onChange: (trail: string[], value: string) => void }) {
  return (
    <>
      {Object.entries(tree).map(([key, value]) => {
        const next = [...trail, key];
        const id = `site-${next.join('-')}`;
        if (typeof value === 'object') {
          return <fieldset key={key} className="admin-group"><legend>{next.join(' › ')}</legend><Branch tree={value} trail={next} onChange={onChange} /></fieldset>;
        }
        return (
          <div className="admin-field" key={key}>
            <label htmlFor={id}>{key}</label>
            {LONG_KEYS.has(key)
              ? <textarea id={id} rows={4} value={value} onChange={(event) => onChange(next, event.target.value)} />
              : <input id={id} value={value} onChange={(event) => onChange(next, event.target.value)} />}
          </div>
        );
      })}
    </>
  );
}

export function SiteEditor() {
  const [tree, setTree] = useState<Tree | null>(null);
  const [sha, setSha] = useState<string>();
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ kind: 'loading' | 'idle' | 'saving' | 'error' | 'saved'; message?: string; details?: string[]; link?: string }>({ kind: 'loading' });

  useEffect(() => {
    loadFile(SITE_CONTENT_PATH).then((file) => {
      setTree(JSON.parse(file.content));
      setSha(file.sha);
      setStatus({ kind: 'idle' });
    }).catch((error: ApiError) => setStatus({ kind: 'error', message: error.message }));
  }, []);

  const save = async () => {
    if (!tree) return;
    const content = `${JSON.stringify(tree, null, 2)}\n`;
    const problems = validateSiteContent(content);
    if (problems.length) return setStatus({ kind: 'error', message: 'Fix these before saving:', details: problems });
    setStatus({ kind: 'saving' });
    try {
      const result = await saveFile(SITE_CONTENT_PATH, content, sha);
      setSha(result.sha);
      setDirty(false);
      setStatus({ kind: 'saved', message: 'Committed to GitHub. Cloudflare will rebuild the site.', link: result.commitUrl });
    } catch (error) {
      setStatus({ kind: 'error', message: (error as ApiError).message, details: (error as ApiError).details });
    }
  };

  if (!tree) return <section className="admin-panel">{status.kind === 'error' ? <p role="alert" className="admin-error">{status.message}</p> : <p role="status">Loading…</p>}</section>;
  return (
    <section className="admin-panel" aria-labelledby="site-heading">
      <div className="admin-panel-head"><h2 id="site-heading">Profile and About</h2><code>{SITE_CONTENT_PATH}</code></div>
      <Branch tree={tree} trail={[]} onChange={(trail, value) => { setTree((current) => (current ? setAt(current, trail, value) : current)); setDirty(true); }} />
      <div aria-live="polite">
        {status.kind === 'error' && <div role="alert" className="admin-error"><p>{status.message}</p>{status.details?.length ? <ul>{status.details.map((detail) => <li key={detail}>{detail}</li>)}</ul> : null}</div>}
        {status.kind === 'saved' && <p className="notice">{status.message} {status.link && <a href={status.link} target="_blank" rel="noreferrer">View commit</a>}</p>}
      </div>
      <div className="admin-actions"><button type="button" className="admin-primary" disabled={!dirty || status.kind === 'saving'} onClick={save}>{status.kind === 'saving' ? 'Saving…' : 'Save to GitHub'}</button></div>
    </section>
  );
}
