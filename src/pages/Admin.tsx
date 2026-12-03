import { useEffect, useState, type FormEvent } from 'react';
import { ease } from '../components/ui';
import { tagOptions } from '../components/TechIcon';

type Kind = 'text' | 'area' | 'list' | 'bool' | 'number' | 'image' | 'select';
type Field = [key: string, label: string, kind?: Kind, hint?: string, options?: string[]];
type Row = Record<string, unknown>;
type Draft = Record<string, string | boolean>;

const order: Field = ['sort', 'Order', 'number', 'Lower shows first. Leave blank to put a new item on top.'];
const hidden: Field = ['hidden', 'Hidden', 'bool', 'Hidden items stay here but are not shown on the site.'];
const sections: Record<string, { label: string; title: string; sub: string; fields: Field[] }> = {
  experiences: {
    label: 'Experience', title: 'role', sub: 'company',
    fields: [
      ['company', 'Company'], ['role', 'Role'], ['period', 'Period', 'text', 'e.g. 2024 — Present'], ['location', 'Location'],
      ['description', 'Description', 'area', 'Separate bullet points with &. The first one is the summary.'],
      ['tags', 'Tech tags', 'list', 'Click to add or remove. Names in this list get an icon; anything else you type shows as plain text.', tagOptions], hidden, order,
    ],
  },
  projects: {
    label: 'Projects', title: 'title', sub: 'year',
    fields: [
      ['title', 'Title'], ['slug', 'Slug', 'text', 'Default cover is /resources/images/<slug>.png when no image is set'], ['tagline', 'Tagline'],
      ['description', 'Description', 'area'], ['status', 'Status', 'text', 'e.g. Live'], ['year', 'Year'], ['featured', 'Featured', 'bool'],
      ['tags', 'Tags', 'list', 'Comma separated'], ['stack', 'Stack', 'list', 'Comma separated'], ['link', 'Link'], ['image', 'Cover image', 'image'], hidden, order,
    ],
  },
  blogs: {
    label: 'Blog', title: 'title', sub: 'date',
    fields: [
      ['title', 'Title'], ['slug', 'Slug'], ['type', 'Type', 'select', 'Shown in green above the title. Use tags for topics.', ['tech', 'non-tech']],
      ['excerpt', 'Excerpt', 'area'], ['date', 'Date', 'text', 'YYYY-MM-DD'],
      ['readTime', 'Read time', 'text', 'e.g. 4 min read'], ['tags', 'Tags', 'list', 'Comma separated'], ['link', 'Link'], ['image', 'Cover image', 'image'], hidden, order,
    ],
  },
};

async function call(path: string, method = 'GET', body?: unknown) {
  const form = body instanceof FormData;
  const r = await fetch(`/api/${path}`, { method, headers: body && !form ? { 'content-type': 'application/json' } : undefined, body: body ? (form ? body : JSON.stringify(body)) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? r.statusText);
  return d;
}

const input = 'w-full rounded-xl bg-card px-4 py-2.5 text-sm text-ink outline-none ring-1 ring-ink/15 transition-shadow focus:ring-green-forest';
const solid = `rounded-full bg-ink px-5 py-2 text-[13px] font-medium text-canvas transition-colors duration-500 ${ease} hover:bg-green-forest`;
const ghost = `rounded-full px-5 py-2 text-[13px] font-medium text-ink ring-1 ring-ink/15 transition-colors duration-500 ${ease} hover:text-green-forest hover:ring-green-forest`;

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await call('login', 'POST', { password: pw });
      onDone();
    } catch (x) {
      setErr((x as Error).message);
    }
  };
  return (
    <form onSubmit={submit} className="mt-10 max-w-sm space-y-4">
      <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" aria-label="Password" className={input} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <button className={solid}>Sign in</button>
    </form>
  );
}

function Panel({ name, onExpired }: { name: string; onExpired: () => void }) {
  const s = sections[name];
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null); // null = form closed
  const [id, setId] = useState<number | null>(null); // null = a new item
  const [err, setErr] = useState('');

  const load = () => call(`${name}?all=1`).then(setRows); // all=1: include hidden items
  useEffect(() => { load().catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn: () => Promise<unknown>) => {
    setErr('');
    try {
      await fn();
    } catch (e) {
      const m = (e as Error).message;
      if (m === 'Unauthorized') onExpired();
      else setErr(m);
    }
  };

  const open = (row?: Row) => {
    setId(row ? (row.id as number) : null);
    setErr('');
    setDraft(Object.fromEntries(s.fields.map(([k, , kind, , opts]) => [k, kind === 'bool' ? !!row?.[k] : kind === 'list' ? ((row?.[k] as string[]) ?? []).join(', ') : String(row?.[k] ?? opts?.[0] ?? '')])));
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const body = Object.fromEntries(s.fields.map(([k, , kind]) => [k, kind === 'list' ? String(draft![k]).split(',') : draft![k]]));
    run(async () => {
      await call(id ? `${name}/${id}` : name, id ? 'PUT' : 'POST', body);
      setDraft(null);
      await load();
    });
  };

  const remove = (row: Row) =>
    confirm(`Delete "${row[s.title]}"? This cannot be undone.`) &&
    run(async () => {
      await call(`${name}/${row.id}`, 'DELETE');
      await load();
    });

  const toggleHidden = (row: Row) =>
    run(async () => {
      await call(`${name}/${row.id}`, 'PUT', { ...row, hidden: !row.hidden });
      await load();
    });

  const upload = (key: string, file?: File) =>
    file &&
    run(async () => {
      const fd = new FormData();
      fd.append('file', file);
      const { url } = await call('upload', 'POST', fd);
      setDraft((d) => ({ ...d!, [key]: url }));
    });

  const set = (k: string, v: string | boolean) => setDraft((d) => ({ ...d!, [k]: v }));

  // List fields are edited as comma-separated text; the suggestion chips add or remove one name in it (case-insensitive)
  const tagsOf = (v: string) => v.split(',').map((t) => t.trim()).filter(Boolean);
  const hasTag = (v: string, tag: string) => tagsOf(v).some((t) => t.toLowerCase() === tag.toLowerCase());
  const toggleTag = (k: string, tag: string) =>
    setDraft((d) => {
      const cur = tagsOf(d![k] as string);
      return { ...d!, [k]: (hasTag(d![k] as string, tag) ? cur.filter((t) => t.toLowerCase() !== tag.toLowerCase()) : [...cur, tag]).join(', ') };
    });

  if (draft)
    return (
      <form onSubmit={save} className="mt-8 space-y-5">
        {s.fields.map(([k, label, kind = 'text', hint, opts]) => (
          <label key={k} className="block">
            <span className="text-xs uppercase tracking-[0.15em] text-muted">{label}</span>
            {kind === 'select' ? (
              <select value={draft[k] as string} onChange={(e) => set(k, e.target.value)} className={`${input} mt-2`}>
                {opts!.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : kind === 'area' ? (
              <textarea rows={6} value={draft[k] as string} onChange={(e) => set(k, e.target.value)} className={`${input} mt-2`} />
            ) : kind === 'bool' ? (
              <input type="checkbox" checked={draft[k] as boolean} onChange={(e) => set(k, e.target.checked)} className="ml-3 align-middle" />
            ) : kind === 'image' ? (
              <div className="mt-2 space-y-3">
                <input value={draft[k] as string} onChange={(e) => set(k, e.target.value)} placeholder="https://… or upload below" className={input} />
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => upload(k, e.target.files?.[0])} className="block text-sm text-muted" />
                {draft[k] && <img src={draft[k] as string} alt="" className="h-28 rounded-xl object-cover" />}
              </div>
            ) : (
              <input type={kind === 'number' ? 'number' : 'text'} value={draft[k] as string} onChange={(e) => set(k, e.target.value)} className={`${input} mt-2`} />
            )}
            {kind === 'list' && opts && (
              <span className="mt-3 flex flex-wrap gap-2">
                {opts.map((o) => {
                  const on = hasTag(draft[k] as string, o);
                  return (
                    <button
                      type="button"
                      key={o}
                      onClick={() => toggleTag(k, o)}
                      aria-pressed={on}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color,box-shadow,transform] duration-500 ${ease} active:scale-[0.97] ${
                        on ? 'bg-ink text-canvas' : 'text-ink/70 ring-1 ring-ink/15 hover:text-green-forest hover:ring-green-forest'
                      }`}
                    >
                      {o}
                    </button>
                  );
                })}
              </span>
            )}
            {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
          </label>
        ))}
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex gap-3">
          <button className={solid}>Save</button>
          <button type="button" onClick={() => setDraft(null)} className={ghost}>Cancel</button>
        </div>
      </form>
    );

  return (
    <div className="mt-8">
      <button onClick={() => open()} className={solid}>Add new</button>
      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
      <ul className="mt-6">
        {rows.map((row) => (
          <li key={row.id as number} className="flex items-center justify-between gap-4 border-b border-ink/10 py-4">
            <div className={`min-w-0 ${row.hidden ? 'opacity-50' : ''}`}>
              <p className="truncate font-medium">{String(row[s.title])}</p>
              <p className="truncate text-xs text-muted">{String(row[s.sub] ?? '')}{row.hidden ? ' · Hidden' : ''}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => toggleHidden(row)} className={ghost}>{row.hidden ? 'Show' : 'Hide'}</button>
              <button onClick={() => open(row)} className={ghost}>Edit</button>
              <button onClick={() => remove(row)} className={ghost}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState('experiences');

  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.append(m);
    call('me').then((d) => setAuthed(d.admin)).catch(() => setAuthed(false));
    return () => m.remove();
  }, []);

  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-canvas px-5 pb-24 md:px-8">
      <div className="mx-auto max-w-3xl pt-10">
        <h1 className="text-4xl font-semibold tracking-tighter">Admin</h1>
        {authed === false && <Login onDone={() => setAuthed(true)} />}
        {authed && (
          <>
            <nav className="mt-8 flex items-center gap-6">
              {Object.entries(sections).map(([k, v]) => (
                <button key={k} onClick={() => setTab(k)} aria-pressed={tab === k} className={`pb-1 text-sm font-medium ${tab === k ? 'border-b border-ink text-ink' : 'text-muted hover:text-ink'}`}>
                  {v.label}
                </button>
              ))}
              <button onClick={() => call('logout', 'POST').finally(() => setAuthed(false))} className="ml-auto text-sm text-muted hover:text-ink">Sign out</button>
            </nav>
            <Panel key={tab} name={tab} onExpired={() => setAuthed(false)} />
          </>
        )}
      </div>
    </main>
  );
}
