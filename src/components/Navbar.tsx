import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ease, pillClass, PillIcon } from './ui';

const links = [
  { to: '/', label: 'Home' },
  { to: '/experience', label: 'Experience' },
  { to: '/projects', label: 'Projects' },
  { to: '/blogs', label: 'Blogs' },
];
const resume = '/resources/files/VICTOR WANYUNGU RESUME.pdf';

// Dark is the default; index.html applies the saved choice before first paint
function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme !== 'light');

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage blocked: the choice just won't persist */ }
    setDark(!dark);
  };

  // Sun and moon cross-fade with a quarter turn; transform and opacity only
  const icon = `absolute inset-0 m-auto w-[18px] h-[18px] transition-all duration-500 ${ease} motion-reduce:transition-none`;
  return (
    <button
      onClick={toggle}
      aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}
      className={`relative z-50 w-9 h-9 rounded-full ring-1 ring-ink/15 text-ink hover:ring-green-forest hover:text-green-forest transition-[color,box-shadow,transform] duration-500 ${ease} active:scale-[0.96]`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
        className={`${icon} ${dark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
      </svg>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
        className={`${icon} ${dark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`}>
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
    </button>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // While the overlay is open: lock page scroll and let Escape close it
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Overlay items: Contact joins the list because the header pill is desktop-only
  const overlayItems = [
    ...links.map(({ to, label }) => (
      <NavLink key={to} to={to} end={to === '/'} onClick={close}
        className={({ isActive }) => (isActive ? 'text-green-forest' : 'text-ink')}>
        {label}
      </NavLink>
    )),
    <a key="resume" href={resume} download onClick={close} className="text-ink">Resume</a>,
    <NavLink key="contact" to="/contact" onClick={close}
      className={({ isActive }) => (isActive ? 'text-green-forest' : 'text-ink')}>
      Contact
    </NavLink>,
  ];

  return (
    <nav className="bg-canvas" id="nav">
      <div className="w-full max-w-[1400px] mx-auto px-5 md:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" onClick={close} className="relative z-50 font-semibold text-ink text-lg tracking-tight">V.Wanyungu</Link>

          {/* Desktop links */}
          <ul className="hidden lg:flex items-center gap-8 text-[13px] font-medium mx-auto">
            {links.map(({ to, label }) => (
              <li key={to}><NavLink className="nav-underline py-2" to={to} end={to === '/'}>{label}</NavLink></li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* Desktop buttons: Resume (outlined, secondary) and Contact (filled, primary) */}
            <div className="hidden lg:flex items-center gap-2">
              <a href={resume} download className={pillClass('outline')}>
                Resume
                <PillIcon variant="outline" icon="download" />
              </a>
              <NavLink to="/contact" className={pillClass('solid')}>
                Contact
                <PillIcon />
              </NavLink>
            </div>

            {/* Hamburger: two hairlines rotate into an X (transform only) */}
            <button
              onClick={() => setOpen(!open)}
              className="relative z-50 lg:hidden w-10 h-10 -mr-2 focus:outline-none"
              aria-label="Toggle navigation"
              aria-expanded={open}
            >
              {[open ? 'rotate-45' : '-translate-y-[4px]', open ? '-rotate-45' : 'translate-y-[4px]'].map((t, i) => (
                <span
                  key={i}
                  className={`absolute left-1/2 top-1/2 -ml-3 w-6 h-[1.5px] bg-ink transition-transform duration-700 ${ease} motion-reduce:transition-none ${t}`}
                />
              ))}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile glass overlay: fades in, links rise out of a mask one after another */}
      <div
        aria-hidden={!open}
        inert={!open}
        className={`lg:hidden fixed inset-0 z-40 flex flex-col justify-center px-5 pt-16 bg-canvas/80 backdrop-blur-3xl transition-[opacity,visibility] duration-500 ${ease} motion-reduce:transition-none ${open ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
      >
        <ul className="flex flex-col gap-1 text-5xl font-semibold tracking-tighter">
          {overlayItems.map((item, i) => (
            <li key={i} className="overflow-hidden py-1">
              <div
                style={{ transitionDelay: open ? `${100 + i * 60}ms` : '0ms' }}
                className={`transition-all duration-700 ${ease} motion-reduce:transition-none ${open ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}
              >
                {item}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
