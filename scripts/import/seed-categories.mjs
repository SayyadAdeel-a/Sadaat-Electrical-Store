// Idempotent seed for the six canonical storefront categories.
//
// The importer (import-products.mjs) deliberately ABORTS if a product category
// slug is missing from the Turso `categories` table and never auto-creates them.
// The live DB was empty (0 rows), so this inserts the store's own hardcoded
// navigation taxonomy (see src/components/Navigation.jsx):
//   lighting, switches, wiring, fans, appliances, accessories.
//
// Safe to re-run: it only INSERTs slugs that are not already present
// (slug is UNIQUE) and never updates or deletes existing categories.
// It also prints a read-only products snapshot and does not touch products.
//
//   node --env-file=.env scripts/import/seed-categories.mjs

import { createClient } from "@libsql/client";

const CANONICAL = [
  { slug: "lighting", name: "Lighting" },
  { slug: "switches", name: "Switches" },
  { slug: "wiring", name: "Wiring" },
  { slug: "fans", name: "Fans" },
  { slug: "appliances", name: "Appliances" },
  { slug: "accessories", name: "Accessories" },
];

function isPlaceholderUrl(url) {
  return !url || url.includes("<user>") || url.includes("sadaat-<user>");
}

const url = process.env.TURSO_DATABASE_URL;
const token = process.env.TURSO_AUTH_TOKEN || undefined;

if (isPlaceholderUrl(url)) {
  console.error(
    "ABORT: TURSO_DATABASE_URL is missing or still the placeholder. " +
      "Put real values in .env and run with --env-file=.env."
  );
  process.exit(1);
}

const db = createClient({ url, authToken: token });

const existing = await db.execute("SELECT slug FROM categories");
const have = new Set(existing.rows.map((r) => String(r.slug)));

let created = 0;
let already = 0;
for (const c of CANONICAL) {
  if (have.has(c.slug)) {
    already++;
    console.log("exists :", c.slug);
    continue;
  }
  await db.execute({
    sql: "INSERT INTO categories (slug, name) VALUES (?, ?)",
    args: [c.slug, c.name],
  });
  created++;
  console.log("created:", c.slug, "->", c.name);
}

const all = await db.execute("SELECT id, slug, name FROM categories ORDER BY id");
console.log(`\nCategories now: ${all.rows.length} (created=${created}, already=${already})`);
for (const r of all.rows) {
  console.log(`  ${r.id}. ${r.slug} — ${r.name}`);
}

const pc = await db.execute("SELECT COUNT(*) AS n FROM products");
console.log(`Products in table: ${pc.rows[0]?.n ?? 0} (seed does not modify products).`);
