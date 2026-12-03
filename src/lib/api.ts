import { useEffect, useState } from 'react';

type Base = { id: number; sort: number };
export type Experience = Base & { company: string; role: string; period: string; location: string; description: string; tags: string[] };
// `image` is optional: when absent the pages fall back to /resources/images/<slug>.png
export type Project = Base & { slug: string; title: string; featured: boolean; status: string; year: string; tags: string[]; tagline: string; description: string; stack: string[]; link: string; image?: string };
export type Post = Base & { slug: string; title: string; type: 'tech' | 'non-tech'; excerpt: string; date: string; tags: string[]; readTime: string; link: string; image?: string };

const cache = new Map<string, unknown[]>();

/** Rows of /api/<name>, or null until the first response arrives (a failed request leaves it null). */
export function useList<T>(name: 'experiences' | 'projects' | 'blogs'): T[] | null {
  const [rows, setRows] = useState<T[] | null>((cache.get(name) as T[]) ?? null);
  useEffect(() => {
    fetch(`/api/${name}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        cache.set(name, d);
        setRows(d);
      })
      .catch(() => {});
  }, [name]);
  return rows;
}
