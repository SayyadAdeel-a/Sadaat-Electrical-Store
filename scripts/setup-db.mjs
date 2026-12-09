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
console.log('Schema applied (products, categories, users).');
