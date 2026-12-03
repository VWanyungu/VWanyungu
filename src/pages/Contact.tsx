import { useState, type ChangeEvent, type FormEvent } from 'react';
import { meta } from '../lib/data';
import { Hairline, Page, PillIcon, Reveal, ease, pillClass } from '../components/ui';

const socials = [
  { label: 'GitHub', href: meta.github },
  { label: 'LinkedIn', href: meta.linkedin },
  { label: 'Twitter', href: meta.twitter },
];

// One hairline per field and no container around the form
const field = `w-full rounded-2xl bg-transparent px-4 py-3 text-base text-ink placeholder:text-muted/60 outline-none ring-1 ring-ink/15 focus:ring-green-forest transition-shadow duration-500 ${ease}`;
const label = 'block mb-2 text-sm text-muted';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      alert('Fill all information required');
      return;
    }
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <Page intro="Have a project in mind?" title="Let’s talk">
      <Hairline />
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 pt-10 md:pt-14">
        <Reveal className="lg:col-span-4">
          <p className={label}>Email</p>
          <a
            href={`mailto:${meta.email}`}
            className={`text-xl md:text-2xl font-semibold tracking-tight break-all transition-colors duration-500 ${ease} hover:text-green-forest`}
          >
            {meta.email}
          </a>

          <p className={`${label} mt-10`}>Elsewhere</p>
          <ul>
            {socials.map((s, i) => (
              <li key={s.label}>
                {i > 0 && <Hairline />}
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`block py-3 text-lg font-medium transition-colors duration-500 ${ease} hover:text-green-forest`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="lg:col-span-8" delayMs={120}>
          <div>
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={label} htmlFor="name">Name</label>
                <input id="name" type="text" className={field} value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className={label} htmlFor="email">Email address</label>
                <input id="email" type="email" className={field} value={form.email} onChange={handleChange} required />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="message">Message</label>
                <textarea id="message" rows={6} className={field} value={form.message} onChange={handleChange} required />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" className={`${pillClass('solid')} w-full justify-between`}>
                  Send message
                  <PillIcon />
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </Page>
  );
}
