import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export const ease = 'ease-[cubic-bezier(0.32,0.72,0,1)]';

// Staggered load-in delay, read by .reveal in index.css
export const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** True once the element has scrolled into view (fires once). */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown] as const;
}

/** Heavy fade-up with the blur resolving as it enters the viewport. */
export function Reveal({ children, className = '', delayMs = 0 }: { children: ReactNode; className?: string; delayMs?: number }) {
  const [ref, shown] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform,filter] duration-[900ms] ${ease} motion-reduce:transition-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0 motion-reduce:!blur-0 ${shown ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-10 blur-md'} ${className}`}
    >
      {children}
    </div>
  );
}

export const Hairline = () => <div className="h-px w-full bg-gradient-to-r from-ink/30 via-ink/10 to-transparent" />;

/** Page shell: small intro line, huge title, optional extra (filters), then the sections. */
export function Page({ intro, title, after, children }: { intro?: string; title: string; after?: ReactNode; children: ReactNode }) {
  return (
    <main className="bg-canvas min-h-[calc(100dvh-4rem)] px-5 md:px-8 pb-24">
      <div className="max-w-[1400px] mx-auto">
        <header className="pt-6 md:pt-10 pb-8 md:pb-12">
          {intro && <p style={delay(0)} className="reveal text-lg md:text-2xl font-extrabold tracking-tight text-ink">{intro}</p>}
          <h1 style={delay(120)} className={`reveal font-semibold tracking-tighter text-ink leading-[0.9] text-[12vw] md:text-[clamp(3rem,9vw,9rem)] ${intro ? 'mt-6 md:mt-10' : ''}`}>
            {title}
          </h1>
          {after && <div style={delay(240)} className="reveal">{after}</div>}
        </header>
        {children}
      </div>
    </main>
  );
}

/** Hairline, then a label on the left and content on the right (same split as the home About). */
export function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="py-10 md:py-14">
      <Hairline />
      <div className="grid md:grid-cols-12 gap-6 md:gap-8 pt-8 md:pt-12">
        <h2 className="md:col-span-3 self-start md:mt-3 text-sm text-muted">{label}</h2>
        <div className="md:col-span-9">{children}</div>
      </div>
    </section>
  );
}

/** Double-bezel: a machined outer tray holding an inner core with concentric radii (.bezel-core in index.css). */
export function Bezel({ children, className = '', inner = 'p-6 md:p-10' }: { children: ReactNode; className?: string; inner?: string }) {
  return (
    <div className={`p-1.5 rounded-[2rem] bg-ink/5 ring-1 ring-ink/5 ${className}`}>
      <div className={`bezel-core h-full rounded-[calc(2rem-0.375rem)] bg-card ${inner}`}>
        {children}
      </div>
    </div>
  );
}

/** Text-only filter: the active choice gets an underline that draws in. */
export function TagFilter({ tags, active, onChange, className = 'mt-10 md:mt-12' }: { tags: string[]; active: string | null; onChange: (t: string | null) => void; className?: string }) {
  const item = (label: string, value: string | null) => {
    const on = active === value;
    return (
      <button
        key={label}
        onClick={() => onChange(on ? null : value)}
        aria-pressed={on}
        className={`relative pb-1 text-sm font-medium transition-colors duration-500 ${ease} after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:bg-ink after:origin-left after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.32,0.72,0,1)] ${on ? 'text-ink after:scale-x-100' : 'text-muted hover:text-ink after:scale-x-0'}`}
      >
        {label}
      </button>
    );
  };
  return (
    <div className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {item('All', null)}
      {tags.map((t) => item(t, t))}
    </div>
  );
}

// Button-in-button pills (Resume / Contact in the nav, CTAs on pages).
// Solid = ink fill with canvas-colored text, so it inverts correctly in both themes.
export const pillClass = (variant: 'solid' | 'outline' = 'solid') =>
  `group inline-flex items-center gap-3 text-[13px] font-medium rounded-full pl-5 pr-1.5 py-1.5 transition-all duration-500 ${ease} active:scale-[0.98] ${variant === 'solid' ? 'bg-ink text-canvas hover:bg-green-forest' : 'text-ink ring-1 ring-ink/15 hover:ring-green-forest hover:text-green-forest'}`;

const icons = { arrow: 'M7 17L17 7M8 7h9v9', download: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14' };

export function PillIcon({ variant = 'solid', icon = 'arrow' }: { variant?: 'solid' | 'outline'; icon?: keyof typeof icons }) {
  return (
    <span className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-500 ${ease} group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105 ${variant === 'solid' ? 'bg-canvas/15' : 'bg-ink/5'}`}>
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d={icons[icon]} />
      </svg>
    </span>
  );
}

export function PillLink({ href, children, variant = 'solid', icon = 'arrow' }: { href: string; children: ReactNode; variant?: 'solid' | 'outline'; icon?: keyof typeof icons }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={pillClass(variant)}>
      {children}
      <PillIcon variant={variant} icon={icon} />
    </a>
  );
}

type Tagged = { tags: string[] };

/** Right-hand panel shared by Blog and Projects: a search box plus multi-select tag chips, each showing how many current results carry it.
 *  `items` is everything; `pool` is what still matches the search and any other filter, before the picked tags are applied. */
export function FilterPanel({ items, pool, noun, placeholder, query, onQuery, picked, onToggle, filtering, onReset, shown }: {
  items: Tagged[];
  pool: Tagged[];
  noun: string;
  placeholder: string;
  query: string;
  onQuery: (q: string) => void;
  picked: string[];
  onToggle: (tag: string) => void;
  filtering: boolean;
  onReset: () => void;
  shown: number;
}) {
  // Chip order follows overall use, so the chips don't jump around while filtering
  const freq = new Map<string, number>();
  items.forEach((p) => p.tags.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1)));
  const inPool = new Map<string, number>();
  pool.forEach((p) => p.tags.forEach((t) => inPool.set(t, (inPool.get(t) ?? 0) + 1)));
  const tags = [...freq.keys()].sort((a, b) => freq.get(b)! - freq.get(a)! || a.localeCompare(b));
  const label = 'text-sm text-muted';

  return (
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
              onChange={(e) => onQuery(e.target.value)}
              placeholder={placeholder}
              aria-label={`Search ${noun}`}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            />
          </label>

          <div className="mt-7 flex items-center justify-between">
            <p className={label}>Tags</p>
            {filtering && (
              <button onClick={onReset} className={`text-xs text-muted transition-colors duration-500 ${ease} hover:text-green-forest`}>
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
                    onClick={() => onToggle(t)}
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
            {shown} of {items.length} {noun}
          </p>
        </div>
      </Reveal>
    </aside>
  );
}
