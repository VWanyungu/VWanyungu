import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { meta } from '../lib/data';
import { useList, type Project } from '../lib/api';
import { FilterPanel, Page, PillLink, Reveal, ease } from '../components/ui';

const GAP = 16; // px, matches gap-4 on the track
const glow = ['15%', '85%', '50%'];

const arrow = (d: string) => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d={d} />
  </svg>
);

// Shows the project's snapshot when the image file exists; the gradient underneath is the fallback
function Cover({ p, i }: { p: Project; i: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="project-art relative h-56 rounded-2xl overflow-hidden" style={{ '--x': glow[i % 3] } as CSSProperties}>
      {!failed && (
        <img
          src={p.image ?? `/resources/images/${p.slug}.png`}
          alt={`${p.title} snapshot`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      )}
    </div>
  );
}

function Card({ p, i }: { p: Project; i: number }) {
  return (
    <div className="h-full rounded-[2rem] bg-card p-5 flex flex-col">
      <Cover p={p} i={i} />

      <div className="mt-auto pt-6">
        <h3 className="text-2xl font-medium leading-tight tracking-tight">{p.title}</h3>
        <p className="mt-3 text-[13px] leading-snug text-ink/70 line-clamp-3">{p.description}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <li key={t} className="rounded-full px-2.5 py-0.5 text-[11px] text-muted ring-1 ring-ink/15">{t}</li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between">
          <a
            href={p.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${p.title}`}
            className={`w-10 h-10 rounded-full ring-1 ring-ink/15 flex items-center justify-center transition-[color,box-shadow,transform] duration-500 ${ease} hover:ring-green-forest hover:text-green-forest active:scale-[0.96]`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </a>
          <span className="text-xs text-muted">
            {p.year} <span className="mx-0.5">·</span> <span className="inline-block first-letter:uppercase">{p.status}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const all = useList<Project>('projects');
  const projects = all ?? [];
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);

  // Same rules as the Blog page: search narrows the pool, then a project must carry at least one picked tag
  const q = query.trim().toLowerCase();
  const pool = projects.filter((p) => !q || `${p.title} ${p.tagline} ${p.description} ${p.tags.join(' ')} ${p.stack.join(' ')}`.toLowerCase().includes(q));
  const filtered = picked.length ? pool.filter((p) => picked.some((t) => p.tags.includes(t))) : pool;
  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));
  const reset = () => {
    setQuery('');
    setPicked([]);
  };

  const track = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ canPrev: false, canNext: false });

  const step = () => ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + GAP;

  const update = () => {
    const el = track.current;
    if (!el) return;
    setPos({
      canPrev: el.scrollLeft > 4,
      canNext: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  // A new filter starts the carousel from the first card
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    update();
  }, [query, picked, all]);

  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * step(), behavior: 'smooth' });

  return (
    <Page
      title="Projects"
      after={
        <div className="mt-10 md:mt-12 flex justify-end">
          <PillLink href={meta.github} variant="outline">GitHub</PillLink>
        </div>
      }
    >
      {/* Same placement as the Blog page: the panel comes first in the markup (above the cards on small screens) and sits on the right from lg up */}
      <section className="grid lg:grid-cols-12 gap-y-10 lg:gap-x-10 pb-10">
        <FilterPanel
          items={projects}
          pool={pool}
          noun="projects"
          placeholder="Title, tag or technology"
          query={query}
          onQuery={setQuery}
          picked={picked}
          onToggle={toggle}
          filtering={!!(q || picked.length)}
          onReset={reset}
          shown={filtered.length}
        />

        {/* Snap-scrolling cards, then arrows and progress */}
        <Reveal className="lg:col-span-9 lg:col-start-1 lg:row-start-1 min-w-0">
          {all && filtered.length === 0 ? (
            <p className="py-20 text-sm text-muted">No projects match these filters.</p>
          ) : (
            <ul
              ref={track}
              onScroll={update}
              className="no-scrollbar flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory -mx-5 px-5 scroll-px-5 md:-mx-8 md:px-8 md:scroll-px-8 lg:mx-0 lg:px-0 lg:scroll-px-0"
            >
              {filtered.map((p, i) => (
                <li key={p.id} className="snap-start shrink-0 w-[85vw] sm:w-[420px] h-[520px]">
                  <Card p={p} i={i} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => go(-1)}
                disabled={!pos.canPrev}
                aria-label="Previous project"
                className={`transition-colors duration-500 ${ease} text-ink disabled:text-muted/40 enabled:hover:text-green-forest`}
              >
                {arrow('M19 12H5m0 0l6-6m-6 6l6 6')}
              </button>
              <button
                onClick={() => go(1)}
                disabled={!pos.canNext}
                aria-label="Next project"
                className={`transition-colors duration-500 ${ease} text-ink disabled:text-muted/40 enabled:hover:text-green-forest`}
              >
                {arrow('M5 12h14m0 0l-6-6m6 6l-6 6')}
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </Page>
  );
}
