import { useState, type CSSProperties } from 'react';
import { useList, type Post } from '../lib/api';
import { Page, PillLink, Reveal, TagFilter, ease } from '../components/ui';

const glow = ['15%', '85%', '50%'];

// Some dates in the data aren't zero-padded ("2026-06-1"), so build the date from its parts instead of parsing the string
const formatDate = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

// The post's cover when there is one (the `image` field, or /resources/images/blog/<slug>.png); the gradient is the fallback
function Cover({ post, i }: { post: Post; i: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="project-art relative aspect-[16/10] overflow-hidden" style={{ '--x': glow[i % 3] } as CSSProperties}>
      {!failed && (
        <img
          src={post.image ?? `/resources/images/blog/${post.slug}.png`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${ease} group-hover:scale-105`}
        />
      )}
    </div>
  );
}

export default function Blog() {
  const all = useList<Post>('blogs');
  const posts = all ?? [];
  const [type, setType] = useState<string | null>(null); // "Tech" | "Non-tech" | null (all)
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);

  // Type and search narrow the pool; picked tags then keep every post that carries at least one of them
  const q = query.trim().toLowerCase();
  const pool = posts.filter(
    (p) => (!type || p.type === type.toLowerCase()) && (!q || `${p.title} ${p.excerpt} ${p.tags.join(' ')}`.toLowerCase().includes(q)),
  );
  const shown = picked.length ? pool.filter((p) => picked.some((t) => p.tags.includes(t))) : pool;

  // Tag order is by overall use, so the chips don't jump around while filtering; the number is how many posts in the pool carry it
  const freq = new Map<string, number>();
  posts.forEach((p) => p.tags.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1)));
  const inPool = new Map<string, number>();
  pool.forEach((p) => p.tags.forEach((t) => inPool.set(t, (inPool.get(t) ?? 0) + 1)));
  const tags = [...freq.keys()].sort((a, b) => freq.get(b)! - freq.get(a)! || a.localeCompare(b));

  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const filtering = !!(type || q || picked.length);
  const reset = () => {
    setType(null);
    setQuery('');
    setPicked([]);
  };

  const label = 'text-sm text-muted';

  return (
    <Page
      title="Blog"
      after={
        <div className="mt-10 md:mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
          <TagFilter tags={['Tech', 'Non-tech']} active={type} onChange={setType} className="" />
          <PillLink href="https://discovertech.hashnode.dev/" variant="outline">Follow on Hashnode</PillLink>
        </div>
      }
    >
      {/* Sidebar comes first in the markup so it sits above the posts on small screens; on large screens it is placed on the right */}
      <div className="grid lg:grid-cols-12 gap-y-10 lg:gap-x-10 pb-10 md:pb-14">
        <aside className="lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:self-start lg:sticky lg:top-24">
          <Reveal>
            <div>
              <p className={label}>Search</p>
              <label className={`mt-3 flex items-center gap-3 rounded-full px-4 py-2.5 ring-1 ring-ink/15 transition-shadow duration-500 ${ease} focus-within:ring-green-forest`}>
                <svg className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M16 16l4 4" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Title, topic or keyword"
                  aria-label="Search posts"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
              </label>

              <div className="mt-7 flex items-center justify-between">
                <p className={label}>Tags</p>
                {filtering && (
                  <button onClick={reset} className={`text-xs text-muted transition-colors duration-500 ${ease} hover:text-green-forest`}>
                    Clear all
                  </button>
                )}
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {tags.map((t) => {
                  const on = picked.includes(t);
                  const n = inPool.get(t) ?? 0;
                  return (
                    <li key={t}>
                      <button
                        onClick={() => toggle(t)}
                        aria-pressed={on}
                        disabled={!on && n === 0}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-[background-color,color,box-shadow,transform,opacity] duration-500 ${ease} active:scale-[0.97] disabled:opacity-35 ${
                          on ? 'bg-ink text-canvas' : 'text-ink/70 ring-1 ring-ink/15 enabled:hover:text-green-forest enabled:hover:ring-green-forest'
                        }`}
                      >
                        {t}
                        <span className={on ? 'text-canvas/60' : 'text-muted'}>{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-6 text-xs text-muted" aria-live="polite">
                {shown.length} of {posts.length} posts
              </p>
            </div>
          </Reveal>
        </aside>

        {/* Two columns: a big cover with the text panel overlapping its bottom-left corner */}
        <div className="min-w-0 lg:col-span-9 lg:col-start-1 lg:row-start-1">
          {all && shown.length === 0 ? (
            <p className="py-20 text-sm text-muted">No posts match these filters.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-14">
              {shown.map((post, i) => (
                <Reveal key={post.id} delayMs={(i % 2) * 120}>
                  <a href={post.link} target="_blank" rel="noreferrer" className="group block">
                    <Cover post={post} i={i} />
                    <div className="relative -mt-14 w-[88%] md:w-[76%] bg-canvas p-5 md:p-6">
                      <p className="text-xs capitalize text-green-forest">{post.type}</p>
                      <h3 className={`mt-3 text-xl md:text-2xl font-semibold tracking-tight leading-snug transition-colors duration-500 ${ease} group-hover:text-green-forest`}>
                        {post.title}
                      </h3>
                      <p className="mt-3 text-xs text-muted">
                        {formatDate(post.date)} <span className="mx-1">•</span> {post.readTime}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {post.tags.map((t) => (
                          <li key={t} className="rounded-full px-2.5 py-0.5 text-[11px] text-muted ring-1 ring-ink/15">{t}</li>
                        ))}
                      </ul>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
