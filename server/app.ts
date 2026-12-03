import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { put } from '@vercel/blob';
import { db, ready, tables } from './db.js';

const app = new Hono().basePath('/api');
const WEEK = 7 * 24 * 3600;

const sign = (s: string) => createHmac('sha256', process.env.SESSION_SECRET!).update(s).digest('hex');
const sha = (s: string) => createHash('sha256').update(s).digest();
const isAdmin = (c: Context) => {
  const [exp, mac] = (getCookie(c, 'sid') ?? '').split('.');
  return !!mac && Number(exp) > Date.now() && timingSafeEqual(Buffer.from(mac), Buffer.from(sign(exp)));
};

// shortcut: per-instance memory, so serverless instances don't share counts; use a DB table if this ever matters
const fails = new Map<string, { n: number; until: number }>();

app.onError((e, c) => {
  console.error(e);
  return c.json({ error: 'Server error' }, 500);
});

app.use('*', async (c, next) => {
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return c.json({ error: 'ADMIN_PASSWORD and SESSION_SECRET are not set' }, 500);
  await ready();
  if (c.req.method !== 'GET' && c.req.path !== '/api/login' && !isAdmin(c)) return c.json({ error: 'Unauthorized' }, 401);
  await next();
});

app.get('/me', (c) => c.json({ admin: isAdmin(c) }));

app.post('/login', async (c) => {
  const ip = c.req.header('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  const f = fails.get(ip);
  const n = f && f.until > Date.now() ? f.n : 0;
  if (n >= 5) return c.json({ error: 'Too many attempts, try again later' }, 429);
  const { password } = await c.req.json().catch(() => ({}));
  if (typeof password !== 'string' || !timingSafeEqual(sha(password), sha(process.env.ADMIN_PASSWORD!))) {
    fails.set(ip, { n: n + 1, until: Date.now() + 15 * 60_000 });
    return c.json({ error: 'Wrong password' }, 401);
  }
  fails.delete(ip);
  const exp = String(Date.now() + WEEK * 1000);
  setCookie(c, 'sid', `${exp}.${sign(exp)}`, { httpOnly: true, sameSite: 'Strict', secure: !!process.env.VERCEL, path: '/', maxAge: WEEK });
  return c.json({ ok: true });
});

app.post('/logout', (c) => {
  deleteCookie(c, 'sid', { path: '/' });
  return c.json({ ok: true });
});

const types: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
app.post('/upload', async (c) => {
  const file = (await c.req.parseBody()).file;
  if (!(file instanceof File)) return c.json({ error: 'No file' }, 400);
  const ext = types[file.type]; // no SVG: it can carry scripts
  if (!ext) return c.json({ error: 'Use a JPG, PNG, WebP or GIF' }, 400);
  if (file.size > 4 * 1024 * 1024) return c.json({ error: 'Max 4 MB' }, 413); // Vercel's request body limit is 4.5 MB
  const name = `${randomUUID()}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`uploads/${name}`, file, { access: 'public', contentType: file.type });
      return c.json({ url: blob.url });
    } catch (e) {
      // Only reachable when signed in, so showing Blob's own message (e.g. a private store) is safe and saves a trip to the logs
      return c.json({ error: `Upload failed: ${(e as Error).message}` }, 502);
    }
  }
  if (process.env.VERCEL) return c.json({ error: 'Blob store not configured' }, 500);
  await mkdir('public/uploads', { recursive: true }); // local dev only
  await writeFile(`public/uploads/${name}`, Buffer.from(await file.arrayBuffer()));
  return c.json({ url: `/uploads/${name}` });
});

// Row from SQLite -> JSON the pages use. Empty urls are dropped so `image ?? fallback` in the pages works
const out = (name: string, row: Record<string, unknown>) => {
  const o: Record<string, unknown> = { id: row.id };
  for (const [col, kind] of Object.entries(tables[name].cols)) {
    const v = row[col];
    if (kind === 'j') o[col] = JSON.parse(String(v));
    else if (kind === 'b') o[col] = !!v;
    else if (kind === 'u') v && (o[col] = v);
    else o[col] = v;
  }
  return o;
};

// Request body -> column values, or an error message
function clean(name: string, body: Record<string, unknown>) {
  const { cols, required, enums } = tables[name];
  const vals: Record<string, string | number | null> = {};
  for (const [col, kind] of Object.entries(cols)) {
    const v = body[col];
    if (kind === 'j') vals[col] = JSON.stringify((Array.isArray(v) ? v : []).map((s) => String(s).trim().slice(0, 100)).filter(Boolean).slice(0, 50));
    else if (kind === 'b') vals[col] = v === true ? 1 : 0;
    else if (kind === 'n') vals[col] = v === '' || v == null || !Number.isFinite(Number(v)) ? null : Math.trunc(Number(v));
    else {
      const s = String(v ?? '').trim().slice(0, 5000);
      if (kind === 'u' && s && !/^(https?:\/\/|\/)/.test(s)) return `${col} must start with http(s):// or /`;
      if (required.includes(col) && !s) return `${col} is required`;
      if (enums?.[col] && !enums[col].includes(s)) return `${col} must be one of: ${enums[col].join(', ')}`;
      vals[col] = s;
    }
  }
  return vals;
}

const known = (name: string) => Object.hasOwn(tables, name);

app.get('/:name', async (c) => {
  const name = c.req.param('name');
  if (!known(name)) return c.notFound();
  // Hidden items go only to the admin page, which asks with ?all=1 (the public pages never do, even when you're signed in)
  const where = c.req.query('all') && isAdmin(c) ? '' : 'WHERE hidden = 0';
  const r = await db.execute(`SELECT * FROM ${tables[name].table} ${where} ORDER BY sort, id`);
  return c.json(r.rows.map((row) => out(name, row)));
});

app.post('/:name', async (c) => {
  const name = c.req.param('name');
  if (!known(name)) return c.notFound();
  const vals = clean(name, await c.req.json().catch(() => ({})));
  if (typeof vals === 'string') return c.json({ error: vals }, 400);
  const { table } = tables[name];
  // No order given: the new item goes to the top
  vals.sort ??= Number((await db.execute(`SELECT COALESCE(MIN(sort), 1) - 1 AS s FROM ${table}`)).rows[0].s);
  const keys = Object.keys(vals);
  const r = await db.execute({ sql: `INSERT INTO ${table} (${keys}) VALUES (${keys.map(() => '?')})`, args: keys.map((k) => vals[k]) });
  return c.json({ id: Number(r.lastInsertRowid) }, 201);
});

app.put('/:name/:id', async (c) => {
  const name = c.req.param('name');
  if (!known(name)) return c.notFound();
  const vals = clean(name, await c.req.json().catch(() => ({})));
  if (typeof vals === 'string') return c.json({ error: vals }, 400);
  if (vals.sort === null) delete vals.sort; // blank order keeps the current one
  const keys = Object.keys(vals);
  const r = await db.execute({ sql: `UPDATE ${tables[name].table} SET ${keys.map((k) => `${k} = ?`)} WHERE id = ?`, args: [...keys.map((k) => vals[k]), Number(c.req.param('id'))] });
  return r.rowsAffected ? c.json({ ok: true }) : c.notFound();
});

app.delete('/:name/:id', async (c) => {
  const name = c.req.param('name');
  if (!known(name)) return c.notFound();
  const r = await db.execute({ sql: `DELETE FROM ${tables[name].table} WHERE id = ?`, args: [Number(c.req.param('id'))] });
  return r.rowsAffected ? c.json({ ok: true }) : c.notFound();
});

export default app;
