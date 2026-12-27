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

// On a database that already has a products table, add the columns it is
// missing BEFORE running schema.sql: schema.sql indexes new columns, and an
// old table without them would fail there before the upgrades ran.
const productsTable = await db.execute(
  "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'products'",
);
if (productsTable.rows.length) {
  const cols = await db.execute('PRAGMA table_info(products)');
  const have = new Set(cols.rows.map((r) => r.name));
  const upgrades = [
    ['stock', 'INTEGER NOT NULL DEFAULT 0'],
    ['sku', 'TEXT'],
    ['variants', "TEXT NOT NULL DEFAULT '[]'"],
    ['is_variant_child', 'INTEGER NOT NULL DEFAULT 0'],
    ['merged_into_sku', 'TEXT'],
  ];
  for (const [name, type] of upgrades) {
    if (have.has(name)) continue;
    await db.execute(`ALTER TABLE products ADD COLUMN ${name} ${type}`);
    console.log(`Added ${name} column to products.`);
  }
}

await db.executeMultiple(schema);
await db.execute('CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON products (sku)');
await db.execute('CREATE INDEX IF NOT EXISTS idx_products_variant_child ON products (is_variant_child)');

console.log('Schema applied (products, categories, users).');
