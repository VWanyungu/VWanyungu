import { createClient } from '@libsql/client';

// Turso in production, a plain SQLite file (local.db) when TURSO_DATABASE_URL is unset
export const db = createClient({
  url: process.env.TURSO_DATABASE_URL ?? 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// t text, u url (http(s):// or /path), j JSON array of strings, b boolean, n integer
export type Kind = 't' | 'u' | 'j' | 'b' | 'n';
// `enums`: columns limited to a fixed list; the first value is the default for existing rows
type Def = { table: string; required: string[]; cols: Record<string, Kind>; enums?: Record<string, string[]> };

// The only source of table and column names that reach SQL
export const tables: Record<string, Def> = {
  experiences: {
    table: 'experiences',
    required: ['company', 'role'],
    cols: { company: 't', role: 't', period: 't', location: 't', description: 't', tags: 'j', hidden: 'b', sort: 'n' },
  },
  projects: {
    table: 'projects',
    required: ['slug', 'title'],
    cols: { slug: 't', title: 't', featured: 'b', status: 't', year: 't', tags: 'j', tagline: 't', description: 't', stack: 'j', link: 'u', image: 'u', hidden: 'b', sort: 'n' },
  },
  blogs: {
    table: 'blog_posts',
    required: ['slug', 'title'],
    cols: { slug: 't', title: 't', type: 't', excerpt: 't', date: 't', tags: 'j', readTime: 't', link: 'u', image: 'u', hidden: 'b', sort: 'n' },
    enums: { type: ['tech', 'non-tech'] },
  },
};

const sqlType = { t: "TEXT NOT NULL DEFAULT ''", u: "TEXT NOT NULL DEFAULT ''", j: "TEXT NOT NULL DEFAULT '[]'", b: 'INTEGER NOT NULL DEFAULT 0', n: 'INTEGER NOT NULL DEFAULT 0' };

const colSql = (t: Def, c: string) => (t.enums?.[c] ? `TEXT NOT NULL DEFAULT '${t.enums[c][0]}'` : sqlType[t.cols[c]]);

let init: Promise<unknown> | undefined;
export const ready = () =>
  (init ??= (async () => {
    await db.batch(
      Object.values(tables).map(
        (t) => `CREATE TABLE IF NOT EXISTS ${t.table} (id INTEGER PRIMARY KEY AUTOINCREMENT, ${Object.keys(t.cols).map((c) => `${c} ${colSql(t, c)}`).join(', ')})`,
      ),
    );
    // Tables created by an earlier version miss columns added since: add them
    for (const t of Object.values(tables)) {
      const have = new Set((await db.execute(`PRAGMA table_info(${t.table})`)).rows.map((r) => r.name));
      for (const c of Object.keys(t.cols)) if (!have.has(c)) await db.execute(`ALTER TABLE ${t.table} ADD COLUMN ${c} ${colSql(t, c)}`);
    }
  })());
