import { useState } from 'react';
import { useList, type Experience } from '../lib/api';
import { Page, Reveal, ease } from '../components/ui';
import { TechIcon, stack } from '../components/TechIcon';

// One role as a column: hairline, period, big title, short summary, tech icons, expandable details
function Role({ exp, i }: { exp: Experience; i: number }) {
  const [open, setOpen] = useState(false);
  const [summary, ...more] = exp.description.split('&').map((l) => l.trim()).filter(Boolean);

  return (
    <Reveal delayMs={(i % 3) * 120} className="flex basis-full md:basis-1/2 lg:basis-1/3 shrink-0 grow-0">
      <article className="relative flex flex-1 flex-col pl-6 pr-6 md:pr-10 pb-14">
        <span className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-ink/25 to-ink/5" />

        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-green-forest">{exp.period}</p>

        <h3 className="mt-6 text-2xl md:text-3xl font-medium tracking-tight leading-[1.1]">{exp.role}</h3>
        <p className="mt-2 text-sm text-muted">{exp.company} <span className="mx-0.5">·</span> {exp.location}</p>

        <p className="mt-5 text-sm leading-relaxed text-ink/70">{summary}</p>

        {open && (
          <div className="reveal mt-4 space-y-4 text-sm leading-relaxed text-ink/70">
            {more.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}

        <ul className="mt-6 flex flex-wrap items-center gap-3">
          {exp.tags.map((t) => (
            <li key={t}>
              <TechIcon tag={t} />
            </li>
          ))}
        </ul>

        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className={`group mt-auto pt-8 flex items-center gap-2 self-start text-[11px] font-medium uppercase tracking-[0.1em] text-ink transition-colors duration-500 ${ease} hover:text-green-forest`}
        >
          {open ? 'Show less' : 'Read more'}
          <svg
            className={`h-3 w-3 transition-transform duration-500 ${ease} group-hover:translate-x-1 ${open ? '-rotate-90' : ''}`}
            fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"
          >
            <path d="M5 12h14m0 0l-6-6m6 6l-6 6" />
          </svg>
        </button>
      </article>
    </Reveal>
  );
}

export default function Experience() {
  const experiences = useList<Experience>('experiences') ?? [];
  return (
    <Page title="Experience">
      {/* Flex row that wraps: three columns on wide screens, two on tablets, one on phones */}
      <div className="flex flex-wrap pt-2 pb-6">
        {experiences.map((exp, i) => (
          <Role key={exp.id} exp={exp} i={i} />
        ))}
      </div>

      {/* Icons only, in one block divided by hairlines: the gap shows the container's line color between cells.
          24 icons divide evenly into 2, 3, 4 and 6 columns, so there are never empty cells. */}
      <section className="py-10 md:py-14">
        <div className="pt-4 md:pt-8 text-center">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-green-forest">Stack &amp; skills</h2>        </div>
        <Reveal className="mt-10 md:mt-14">
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-px overflow-hidden rounded-xl bg-green-forest/20 ring-1 ring-green-forest/20">
            {stack.map((t) => (
              <li key={t} className={`group relative flex aspect-[3/2] items-center justify-center bg-canvas transition-colors duration-500 ${ease} hover:bg-green-forest/5`}>
                <span className={`transition-transform duration-500 ${ease} group-hover:-translate-y-2`}>
                  <TechIcon tag={t} size={44} />
                </span>
                {/* Minimal label that fades in under the icon on hover */}
                <span className={`pointer-events-none absolute inset-x-2 bottom-3 translate-y-1 text-center text-[11px] font-medium tracking-wide text-muted opacity-0 transition-[opacity,transform] duration-500 ${ease} group-hover:translate-y-0 group-hover:opacity-100`}>
                  {t}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </Page>
  );
}
