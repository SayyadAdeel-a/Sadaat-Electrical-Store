// One-time migration: MongoDB (Atlas) -> Turso (libSQL), plus schema setup.
//
// Usage:
//   node --env-file=.env scripts/migrate-from-mongo.mjs --schema-only   # create tables only
//   node --env-file=.env scripts/migrate-from-mongo.mjs                 # schema + import from MongoDB
//   node --env-file=.env scripts/migrate-from-mongo.mjs --from-live     # schema + import products/categories from the live site API (no Mongo needed; users stay empty -> use scripts/create-admin.mjs)
//
// Required env (in .env):
//   TURSO_DATABASE_URL=libsql://sadaat-<user>.aws-ap-southeast-2.turso.io
//   TURSO_AUTH_TOKEN=<token from Turso dashboard -> Create Token>
//   MONGODB_URI=<Atlas connection string>          (only for the data import)
// Optional (only if Mongo has no users yet):
//   ADMIN_EMAIL=...  ADMIN_PASSWORD=...
//
// Slugs are preserved, so existing product URLs keep working.
// Passwords are copied as-is (bcrypt hashes), so admin logins keep working.
// NOTE: this script CLEARS the Turso tables before importing.

import { createClient } from '@libsql/client';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';

const schemaOnly = process.argv.includes('--schema-only');

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function fmtDate(value) {
  const d = value ? new Date(value) : new Date();
  if (isNaN(d.getTime())) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

function uniqueSlug(base, used) {
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = base + '-' + n;
    n++;
  }
  used.add(slug);
  return slug;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url) throw new Error('TURSO_DATABASE_URL is not set (add it to .env)');

  const db = createClient({ url, authToken: authToken || undefined });

  const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  await db.executeMultiple(schema);
  console.log('Schema applied.');

  if (schemaOnly) {
    console.log('Done (--schema-only).');
    return;
  }

  const fromLive = process.argv.includes('--from-live');
  let products, categories, users;
  let mongoConnected = false;

  if (fromLive) {
    const base = (process.env.LIVE_API_URL || 'https://sadaat-electrical-store.vercel.app/api').replace(/\/$/, '');
    const catRes = await fetch(`${base}/products?categories=true`);
    if (!catRes.ok) throw new Error('Live categories fetch failed: HTTP ' + catRes.status);
    categories = await catRes.json();

    products = [];
    let page = 1;
    let totalPages = 1;
    while (page <= totalPages) {
      const res = await fetch(`${base}/products?limit=50&page=${page}`);
      if (!res.ok) throw new Error('Live products fetch failed: HTTP ' + res.status);
      const data = await res.json();
      products.push(...(data.products || []));
      totalPages = data.totalPages || 1;
      page++;
    }
    users = [];
    console.log(`Live site: ${products.length} products, ${categories.length} categories`);
  } else {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error('MONGODB_URI is not set (needed to import existing data). Add your Atlas connection string to .env, or use --from-live, or run with --schema-only.');
    }

    await mongoose.connect(mongoUri);
    mongoConnected = true;
    const mongo = mongoose.connection.db;

    [products, categories, users] = await Promise.all([
      mongo.collection('products').find({}).sort({ createdAt: 1 }).toArray(),
      mongo.collection('categories').find({}).sort({ createdAt: 1 }).toArray(),
      mongo.collection('users').find({}).toArray(),
    ]);
    console.log(`Mongo: ${products.length} products, ${categories.length} categories, ${users.length} users`);
  }

  await db.executeMultiple(`
    DELETE FROM products;
    DELETE FROM categories;
    DELETE FROM users;
  `);

  // Categories
  const usedCatSlugs = new Set();
  const catStmts = categories.map((c) => ({
    sql: 'INSERT INTO categories (slug, name, icon, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    args: [
      uniqueSlug(c.slug || slugify(c.name || 'category'), usedCatSlugs),
      c.name,
      c.icon || null,
      fmtDate(c.createdAt),
      fmtDate(c.updatedAt || c.createdAt),
    ],
  }));
  if (catStmts.length) await db.batch(catStmts, 'write');
  console.log(`Imported ${catStmts.length} categories`);

  // Products
  const usedSlugs = new Set();
  const productStmts = products.map((p, i) => {
    const base = p.slug || slugify(p.name || 'product');
    const slug = uniqueSlug(p.slug ? base : base + '-' + Date.now().toString(36) + '-' + i, usedSlugs);
    return {
      sql: 'INSERT INTO products (slug, name, price, category, main_image, thumbnails, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: [
        slug,
        p.name,
        Number(p.price) || 0,
        p.category || 'uncategorized',
        p.mainImage || null,
        JSON.stringify(Array.isArray(p.thumbnails) ? p.thumbnails : []),
        p.description || null,
        fmtDate(p.createdAt),
        fmtDate(p.updatedAt || p.createdAt),
      ],
    };
  });
  if (productStmts.length) await db.batch(productStmts, 'write');
  console.log(`Imported ${productStmts.length} products`);

  // Users (bcrypt password hashes copied verbatim)
  const usedEmails = new Set();
  const userStmts = [];
  for (const u of users) {
    const email = String(u.email || '').toLowerCase().trim();
    if (!email || usedEmails.has(email)) continue;
    usedEmails.add(email);
    userStmts.push({
      sql: 'INSERT INTO users (email, password, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      args: [email, u.password, u.role || 'admin', fmtDate(u.createdAt), fmtDate(u.updatedAt || u.createdAt)],
    });
  }
  if (userStmts.length) await db.batch(userStmts, 'write');
  console.log(`Imported ${userStmts.length} users`);

  // Fresh install fallback: create an admin when Mongo had none
  if (userStmts.length === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
    await db.execute({
      sql: 'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      args: [process.env.ADMIN_EMAIL.toLowerCase().trim(), hash, 'admin'],
    });
    console.log(`Created admin user: ${process.env.ADMIN_EMAIL}`);
  }

  if (mongoConnected) await mongoose.disconnect();
  console.log('Migration complete.');
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
