import type { CSSProperties } from 'react';
import { meta } from '../lib/data';

// Stagger delay is read by .reveal in index.css
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export default function Home() {
  return (
    <main className="bg-canvas min-h-[calc(100dvh-4rem)] flex flex-col px-5 md:px-8 pb-16">
      <div className="max-w-[1400px] w-full mx-auto flex-1 flex flex-col">
        {/* Intro row */}
        <section
          style={delay(0)}
          className="reveal grid grid-cols-2 md:grid-cols-3 gap-y-3 items-start pt-6 md:pt-10 text-sm md:text-lg font-extrabold tracking-tight text-ink leading-tight"
        >
          <p className="text-lg md:text-2xl col-span-2 md:col-span-1">Hey there, I'm</p>
          <p className="md:text-center">
            Available for<br />Freelance Project
          </p>
          <p className="text-right">
            Based in <span className="whitespace-nowrap">Nairobi, Kenya</span><br />
            <span className="whitespace-nowrap">Working Worldwide</span>
          </p>
        </section>

        {/* Name: stacked on phones, one line from md up */}
        <h1
          style={delay(120)}
          className="reveal text-center font-semibold tracking-tighter text-ink text-[18.5vw] leading-[0.9] md:leading-none md:text-[clamp(4rem,12vw,11rem)] mt-8 md:mt-12"
        >
          <span className="block md:inline">{meta.firstName}</span>{' '}
          <span className="block md:inline">{meta.lastName}</span>
        </h1>

        {/* About: editorial split under a hairline, centered in the space below the name */}
        <section id="about" style={delay(260)} className="reveal flex-1 flex flex-col justify-center py-12 md:py-16">
          <div className="h-px w-full bg-gradient-to-r from-ink/30 via-ink/10 to-transparent" />
          <div className="grid md:grid-cols-12 gap-6 md:gap-8 pt-8 md:pt-12">
            <h2 className="md:col-span-3 self-start md:mt-3 font-mono-dm text-xs uppercase tracking-[0.2em] text-muted">
              About me
            </h2>
            <div className="md:col-span-9">
              <p className="text-pretty text-2xl md:text-4xl leading-[1.15] tracking-tight text-ink">
                A full-stack developer and problem-solver who builds reliable digital products. With 4 years
                of experience, I specialize in backend architecture, API design and TypeScript applications,
                pairing solid engineering with a strong eye for the product experience.
              </p>
              <p className="mt-8 text-sm text-muted">
                {meta.role} <span className="mx-1">·</span> {meta.focus}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
