import { createClient } from '@libsql/client';

// Turso in production, a plain SQLite file (local.db) when TURSO_DATABASE_URL is unset
export const db = createClient({
  url: process.env.TURSO_DATABASE_URL ?? 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// t text, u url (http(s):// or /path), j JSON array of strings, b boolean, n integer
export type Kind = 't' | 'u' | 'j' | 'b' | 'n';
type Def = { table: string; required: string[]; cols: Record<string, Kind> };

// The only source of table and column names that reach SQL
export const tables: Record<string, Def> = {
  experiences: {
    table: 'experiences',
    required: ['company', 'role'],
    cols: { company: 't', role: 't', period: 't', location: 't', description: 't', tags: 'j', sort: 'n' },
  },
  projects: {
    table: 'projects',
    required: ['slug', 'title'],
    cols: { slug: 't', title: 't', featured: 'b', status: 't', year: 't', tags: 'j', tagline: 't', description: 't', stack: 'j', link: 'u', image: 'u', sort: 'n' },
  },
  blogs: {
    table: 'blog_posts',
    required: ['slug', 'title'],
    cols: { slug: 't', title: 't', excerpt: 't', date: 't', tags: 'j', readTime: 't', link: 'u', image: 'u', sort: 'n' },
  },
};

const sqlType = { t: "TEXT NOT NULL DEFAULT ''", u: "TEXT NOT NULL DEFAULT ''", j: "TEXT NOT NULL DEFAULT '[]'", b: 'INTEGER NOT NULL DEFAULT 0', n: 'INTEGER NOT NULL DEFAULT 0' };

let init: Promise<unknown> | undefined;
export const ready = () =>
  (init ??= db.batch(
    Object.values(tables).map(
      (t) => `CREATE TABLE IF NOT EXISTS ${t.table} (id INTEGER PRIMARY KEY AUTOINCREMENT, ${Object.entries(t.cols).map(([c, k]) => `${c} ${sqlType[k]}`).join(', ')})`,
    ),
  ));
