// Apply the Turso (libSQL) schema. Safe to run anytime (IF NOT EXISTS).
// Usage: node --env-file=.env scripts/setup-db.mjs   (or: npm run db:setup)

import { createClient } from '@libsql/client';
import fs from 'node:fs';

const url = process.env.TURSO_DATABASE_URL;
if (!url) throw new Error('TURSO_DATABASE_URL is not set (add it to .env)');

const db = createClient({
  url,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
await db.executeMultiple(schema);
// Upgrade databases created before the stock column existed.
const cols = await db.execute('PRAGMA table_info(products)');
if (!cols.rows.some((r) => r.name === 'stock')) {
  await db.execute('ALTER TABLE products ADD COLUMN stock INTEGER NOT NULL DEFAULT 0');
  console.log('Added stock column to products.');
}

console.log('Schema applied (products, categories, users).');
