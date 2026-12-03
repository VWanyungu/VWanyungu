import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { meta, projects } from '../lib/data';
import { Hairline, Page, PillLink, Reveal, TagFilter, ease } from '../components/ui';

const allTags = Array.from(new Set(projects.flatMap((p) => p.tags)));
// `image` is optional: set it on a project to override the default /resources/images/<slug>.png
type Project = (typeof projects)[number] & { image?: string };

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
        <p className="mt-3 text-[13px] leading-snug text-ink/70 line-clamp-4">{p.description}</p>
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
          <span className="font-mono-dm text-xs uppercase tracking-[0.15em] text-muted">
            {p.year} <span className="mx-0.5">·</span> {p.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const filtered = activeTag ? projects.filter((p) => p.tags.includes(activeTag)) : projects;

  const track = useRef<HTMLUListElement>(null);
  const [pos, setPos] = useState({ index: 0, canPrev: false, canNext: false });

  const step = () => ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + GAP;

  const update = () => {
    const el = track.current;
    if (!el) return;
    setPos({
      index: Math.round(el.scrollLeft / step()),
      canPrev: el.scrollLeft > 4,
      canNext: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  };

  // A new filter starts the carousel from the first card
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    update();
  }, [activeTag]);

  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * step(), behavior: 'smooth' });
  // The last card can't reach the left edge, so at the end of the track the last dash takes over
  const activeDash = pos.canPrev && !pos.canNext ? filtered.length - 1 : pos.index;

  return (
    <Page intro="Selected" title="Projects">
      <Hairline />
      <section className="grid lg:grid-cols-12 gap-y-8 lg:gap-x-8 pt-8 md:pt-12 pb-10">
        {/* Left: filter on top, caption at the bottom (stacked in the same cell on large screens) */}
        <div className="lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:self-start">
          <PillLink href={meta.github} variant="outline">GitHub</PillLink>
          <TagFilter tags={allTags} active={activeTag} onChange={setActiveTag} className="mt-8 lg:flex-col lg:items-start lg:gap-y-3" />
        </div>

        {/* Right: snap-scrolling cards that peek off the edge, then arrows and progress */}
        <Reveal className="lg:col-span-9 lg:col-start-4 lg:row-start-1 min-w-0">
          {filtered.length === 0 ? (
            <p className="py-20 font-mono-dm text-sm text-muted">No projects match this filter.</p>
          ) : (
            <ul
              ref={track}
              onScroll={update}
              className="no-scrollbar flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory -mx-5 px-5 scroll-px-5 md:-mx-8 md:px-8 md:scroll-px-8 lg:mx-0 lg:px-0 lg:scroll-px-0 lg:-mr-8 lg:pr-8"
            >
              {filtered.map((p, i) => (
                <li key={p.slug} className="snap-start shrink-0 w-[85vw] sm:w-[420px] h-[500px]">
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

            {/* Progress: the active dash is full length and dark (scaleX, not width) */}
            <div className="flex items-center gap-2" aria-hidden="true">
              {filtered.map((p, i) => (
                <span
                  key={p.slug}
                  className={`block w-10 h-px origin-right transition-[transform,background-color] duration-500 ${ease} ${i === activeDash ? 'bg-ink scale-x-100' : 'bg-ink/30 scale-x-50'}`}
                />
              ))}
            </div>
          </div>
        </Reveal>

        <p className="lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:self-end max-w-[16rem] text-sm leading-snug text-muted">
          Design, build and ship. Full-stack products from database to interface.
        </p>
      </section>
    </Page>
  );
}
