// Create (or reset password for) the single admin user in Turso.
//
// Usage (put credentials in .env first — never pass passwords as CLI args):
//   ADMIN_EMAIL=you@example.com
//   ADMIN_PASSWORD=your-password
//   node --env-file=.env scripts/create-admin.mjs
//   # or: npm run db:admin

import { createClient } from '@libsql/client';
import bcrypt from 'bcryptjs';

const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || '';

if (!process.env.TURSO_DATABASE_URL) throw new Error('TURSO_DATABASE_URL is not set (add it to .env)');
if (!email || !password || password.length < 6) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (6+ chars) in .env first.');
}

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

const hash = bcrypt.hashSync(password, 10);
const existing = await db.execute({
  sql: 'SELECT id FROM users WHERE email = ?',
  args: [email],
});

if (existing.rows.length) {
  await db.execute({
    sql: "UPDATE users SET password = ?, role = 'admin', updated_at = CURRENT_TIMESTAMP WHERE email = ?",
    args: [hash, email],
  });
  console.log(`Admin password reset for: ${email}`);
} else {
  await db.execute({
    sql: 'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    args: [email, hash, 'admin'],
  });
  console.log(`Admin user created: ${email}`);
}
