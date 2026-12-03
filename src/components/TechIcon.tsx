// Colored brand icons from the open-source devicon set (pinned version).
// `mono` icons are near-black silhouettes and turn white on the dark theme (.icon-mono in index.css);
// `invert` is for black icons with white details (Next.js), which need a plain invert (.icon-invert).
// `kind: 'wide'` = a wordmark shown at icon height.
const dev = (n: string, style = 'original') =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${n}/${n}-${style}.svg`;

// `tile` is for logos with an opaque white background: they sit on a white rounded tile so the logo stays unmodified on the dark theme.
// `ratio` (width / height) reserves a wide logo's space before the lazy-loaded image arrives, so the row doesn't jump.
type Icon = { src: string; mono?: boolean; invert?: boolean; kind?: 'wide'; tile?: boolean; ratio?: number };

const node: Icon = { src: dev('nodejs') };

const techIcons: Record<string, Icon> = {
  react: { src: dev('react') },
  typescript: { src: dev('typescript') },
  javascript: { src: dev('javascript') },
  html: { src: dev('html5') },
  css: { src: dev('css3') },
  php: { src: dev('php') },
  node,
  'node.js': node,
  express: { src: dev('express'), mono: true },
  'next.js': { src: dev('nextjs'), invert: true },
  tailwind: { src: dev('tailwindcss') },
  django: { src: dev('django', 'plain'), mono: true },
  postgresql: { src: dev('postgresql') },
  mysql: { src: dev('mysql') },
  supabase: { src: dev('supabase') },
  'knex.js': { src: dev('knexjs') },
  docker: { src: dev('docker') },
  gitlab: { src: dev('gitlab') },
  github: { src: dev('github'), mono: true },
  vercel: { src: dev('vercel'), mono: true },
  replit: { src: dev('replit') },
  mocha: { src: dev('mocha') },
  // Transparent Drive icon from Wikimedia Commons (marked public domain); the local PNG has a white background
  'google drive api': { src: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg' },
  // CHT is built by Medic (Medic Mobile): their logo is the GitHub org avatar, a black winged phone.
  cht: { src: 'https://avatars.githubusercontent.com/u/474424?s=96&v=4', mono: true },
  // HL7 FHIR logo (flame + wordmark), as published on rhapsody.health. HL7 owns the mark and asks for its permission before use
  // (https://brandguide.hl7.org/?p=287); the PNG is 1233x732 with an opaque white background.
  fhir: { src: '/resources/images/tech/fhir.png', kind: 'wide', tile: true, ratio: 1233 / 732 },
  // M-Pesa logo from Wikimedia Commons (marked public domain)
  'm-pesa daraja': { src: 'https://upload.wikimedia.org/wikipedia/commons/1/15/M-PESA_LOGO-01.svg', kind: 'wide' },
};

/** Everything worked with, in display order (keys of techIcons, any casing). */
export const stack = [
  'TypeScript', 'JavaScript', 'HTML', 'CSS', 'PHP', 'React',
  'Next.js', 'Node.js', 'Express', 'Tailwind', 'Django', 'PostgreSQL',
  'MySQL', 'Supabase', 'Knex.js', 'Docker', 'GitLab', 'GitHub',
  'Vercel', 'Replit', 'Mocha', 'Google Drive API', 'M-Pesa Daraja', 'CHT',
];

/** Tags the admin offers: everything in the grid above, plus icons kept out of `stack`
 *  so the grid stays at 24 and fills every row. */
export const tagOptions = [...stack, 'FHIR'];

/** Icon only; the technology's name is the hover title. Unknown tags fall back to a small text mark. */
export function TechIcon({ tag, size = 28 }: { tag: string; size?: number }) {
  const icon = techIcons[tag.toLowerCase()];

  if (!icon) {
    return (
      <span title={tag} aria-label={tag} className="flex items-center rounded-md px-2 text-[10px] font-medium tracking-wide text-ink ring-1 ring-ink/20" style={{ height: size }}>
        {tag}
      </span>
    );
  }

  return (
    <img
      src={icon.src}
      alt={tag}
      title={tag}
      loading="lazy"
      className={`object-contain ${icon.mono ? 'icon-mono' : ''} ${icon.invert ? 'icon-invert' : ''} ${icon.tile ? 'rounded-md bg-white p-0.5' : ''}`}
      style={{ height: size, width: icon.ratio ? Math.round(size * icon.ratio) : icon.kind === 'wide' ? 'auto' : size }}
    />
  );
}
