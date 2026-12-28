#!/usr/bin/env node
// Read-only sitemap generator for Sadaat Electrical Store.
//
// Reads visible product slugs from Turso (SELECT only) and writes
// public/sitemap.xml with absolute URLs. Static and category listing URLs are
// the known storefront routes; product lastmod comes from products.updated_at.
//
// Run from the repo root with env loaded:
//   node --env-file=.env scripts/seo/generate-sitemap.mjs
//
// This script never writes to the database and never commits or deploys.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getDb } from "../../api/_lib/db.js";

const SITE_URL = "https://sadaat-electrical-store.vercel.app";

const STATIC_PATHS = [
  "/",
  "/products",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
];

const CATEGORY_SLUGS = [
  "lighting",
  "switches",
  "wiring",
  "fans",
  "appliances",
  "accessories",
];

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "..", "..", "public", "sitemap.xml");

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIso(value) {
  if (!value) return null;
  let s = String(value).trim();
  // Turso CURRENT_TIMESTAMP is "YYYY-MM-DD HH:MM:SS" in UTC.
  if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/.test(s)) {
    if (s.includes(" ")) {
      s = s.replace(" ", "T") + "Z";
    } else if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
      s = `${s}Z`;
    }
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function urlEntry(loc, lastmod) {
  const lines = ["  <url>", `    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  lines.push("  </url>");
  return lines.join("\n");
}

async function main() {
  const db = getDb();

  const productResult = await db.execute({
    sql: `SELECT slug, updated_at
          FROM products
          WHERE is_variant_child = 0
            AND slug IS NOT NULL
            AND slug <> ''
          ORDER BY id ASC`,
    args: [],
  });

  const productEntries = [];
  for (const row of productResult.rows) {
    const slug = row.slug == null ? "" : String(row.slug);
    if (!slug) continue;
    productEntries.push({
      loc: `${SITE_URL}/product/${encodeURIComponent(slug)}`,
      lastmod: toIso(row.updated_at),
    });
  }

  const entries = [];

  for (const path of STATIC_PATHS) {
    entries.push({ loc: `${SITE_URL}${path}`, lastmod: null });
  }

  for (const slug of CATEGORY_SLUGS) {
    entries.push({
      loc: `${SITE_URL}/products?category=${encodeURIComponent(slug)}`,
      lastmod: null,
    });
  }

  entries.push(...productEntries);

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((entry) => urlEntry(entry.loc, entry.lastmod)),
    "</urlset>",
    "",
  ].join("\n");

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, xml, "utf8");

  console.log(`sitemap written: ${outPath}`);
  console.log(`static URLs: ${STATIC_PATHS.length}`);
  console.log(`category URLs: ${CATEGORY_SLUGS.length}`);
  console.log(`product URLs: ${productEntries.length}`);
  console.log(`total URLs: ${entries.length}`);
}

main().catch((err) => {
  console.error("sitemap generation failed:", err && err.message ? err.message : err);
  process.exitCode = 1;
});
