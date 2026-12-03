// One-time import of scripts/seed.json. Run against the database in your env: npm run seed
import seed from './seed.json' with { type: 'json' };
import { db, ready, tables } from '../server/db.js';

await ready();
for (const [name, rows] of Object.entries(seed) as [string, Record<string, unknown>[]][]) {
  const { table, cols } = tables[name];
  const { rows: [{ n }] } = await db.execute(`SELECT COUNT(*) AS n FROM ${table}`);
  if (n) {
    console.log(`${table}: already has ${n} rows, skipped`);
    continue;
  }
  const keys = Object.keys(cols);
  await db.batch(
    rows.map((r) => ({
      sql: `INSERT INTO ${table} (${keys}) VALUES (${keys.map(() => '?')})`,
      args: keys.map((k) => (cols[k] === 'j' ? JSON.stringify(r[k] ?? []) : cols[k] === 'b' ? (r[k] ? 1 : 0) : ((r[k] ?? (cols[k] === 'n' ? 0 : '')) as string | number))),
    })),
  );
  console.log(`${table}: inserted ${rows.length}`);
}
