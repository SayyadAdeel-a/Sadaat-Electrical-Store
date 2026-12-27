// Idempotent Turso importer for the 1294 normalized products.
//
// Default is DRY RUN (read-only): it validates the local data and, if valid
// Turso credentials are present, runs only PRAGMA/SELECT preflight checks.
// It NEVER writes unless you pass --apply.
//
//   node --env-file=.env scripts/import/import-products.mjs            # dry run
//   node --env-file=.env scripts/import/import-products.mjs --apply    # migrate + upsert
//
// Apply gates (all must pass or it aborts before any write):
//   - DB reachable with real TURSO_DATABASE_URL / TURSO_AUTH_TOKEN
//   - every row has a mapped category slug
//   - every mapped slug exists in the Turso categories table
//   - every product image has a Cloudinary URL in cloudinary-images.json
//     (upload first with upload-product-images.mjs --apply), unless
//     --allow-missing-images is given (then main_image is stored NULL).
//
// Upsert keyed by SKU: INSERT ... ON CONFLICT(sku) DO UPDATE, so re-runs update
// instead of duplicating. Adds a nullable sku column + unique index on first apply.

import { createClient } from "@libsql/client";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const IMPORT_DIR = join(ROOT, "scripts", "import");
const NORM_PATH = join(IMPORT_DIR, "products.normalized.json");
const MAP_PATH = join(IMPORT_DIR, "category-map.json");
const MANIFEST_PATH = join(IMPORT_DIR, "cloudinary-images.json");

const APPLY = process.argv.includes("--apply");
const ALLOW_MISSING_IMAGES = process.argv.includes("--allow-missing-images");

function loadJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch { return fallback; }
}

function slugifyName(name, sku) {
  const base = String(name || "")
    .toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "product"}-${sku}`;
}

function isPlaceholderUrl(url) {
  return !url || url.includes("<user>") || url.includes("sadaat-<user>");
}

function offlineValidation(products, catMap, manifest) {
  const issues = [];
  let noSlug = 0, noPrice = 0, missingImg = 0;
  const slugs = new Set();
  const batchSlugs = new Set();
  let slugDupes = 0;

  for (const p of products) {
    const entry = catMap[p.categoryRaw];
    const slug = p.categorySlug || entry?.proposedSlug || null;
    if (!slug) { noSlug++; issues.push(`unmapped category: ${p.categoryRaw} (SKU ${p.sku})`); }
    else slugs.add(slug);

    if (p.price == null || Number.isNaN(Number(p.price))) { noPrice++; issues.push(`bad price SKU ${p.sku}: ${p.price}`); }

    if (!manifest[p.imagePath]) missingImg++;

    const s = slugifyName(p.name, p.sku);
    if (batchSlugs.has(s)) slugDupes++;
    batchSlugs.add(s);
  }

  return {
    total: products.length,
    distinctSlugs: [...slugs].sort(),
    noSlug, noPrice, missingImg, slugDupes,
    issues: issues.slice(0, 25),
  };
}

async function dbPreflight(db) {
  const cols = await db.execute("PRAGMA table_info(products)");
  const hasSku = cols.rows.some((r) => r.name === "sku");

  const cats = await db.execute("SELECT id, slug, name FROM categories ORDER BY id");
  const dbSlugs = new Set(cats.rows.map((r) => r.slug));

  const countRes = await db.execute("SELECT COUNT(*) AS n FROM products");
  const productCount = Number(countRes.rows[0]?.n || 0);

  const sel = hasSku
    ? "SELECT id, name, slug, sku FROM products"
    : "SELECT id, name, slug FROM products";
  const existing = await db.execute(sel);

  return { hasSku, dbSlugs, categories: cats.rows, productCount, existing: existing.rows };
}

async function applyMigration(db) {
  const cols = await db.execute("PRAGMA table_info(products)");
  const have = new Set(cols.rows.map((r) => r.name));
  const columns = [
    ["sku", "TEXT"],
    ["variants", "TEXT NOT NULL DEFAULT '[]'"],
    ["is_variant_child", "INTEGER NOT NULL DEFAULT 0"],
    ["merged_into_sku", "TEXT"],
  ];
  for (const [name, type] of columns) {
    if (have.has(name)) continue;
    await db.execute(`ALTER TABLE products ADD COLUMN ${name} ${type}`);
    console.log(`Added products.${name} column.`);
  }
  await db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON products(sku)");
  await db.execute("CREATE INDEX IF NOT EXISTS idx_products_variant_child ON products(is_variant_child)");
  console.log("Ensured product sku + variant indexes.");
}

// Merged families are owned by merge-variants.mjs: the importer must not
// rename a parent or resurrect a hidden child.
const UPSERT_SQL = `
  INSERT INTO products (name, slug, price, stock, category, main_image, thumbnails, description, sku)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(sku) DO UPDATE SET
    name = excluded.name,
    slug = excluded.slug,
    price = excluded.price,
    stock = excluded.stock,
    category = excluded.category,
    main_image = excluded.main_image,
    updated_at = CURRENT_TIMESTAMP
  WHERE products.is_variant_child = 0 AND products.variants = '[]'
`;

async function applyUpserts(db, products, manifest, hasSku) {
  const existingSku = new Set();
  if (hasSku) {
    const rows = await db.execute("SELECT sku FROM products WHERE sku IS NOT NULL");
    for (const r of rows.rows) existingSku.add(String(r.sku));
  }

  let created = 0, updated = 0, failed = 0;
  const failures = [];

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const slug = slugifyName(p.name, p.sku);
    const mainImage = manifest[p.imagePath] || null;
    const isUpdate = hasSku && existingSku.has(String(p.sku));

    try {
      await db.execute({
        sql: UPSERT_SQL,
        args: [
          p.name,
          slug,
          Number(p.price),
          Number.isInteger(p.stock) ? p.stock : parseInt(p.stock, 10) || 0,
          p.categorySlug,
          mainImage,
          "[]",
          null,
          String(p.sku),
        ],
      });
      if (isUpdate) updated++; else { created++; existingSku.add(String(p.sku)); }
    } catch (e) {
      failed++;
      const msg = String(e?.message || e).slice(0, 200);
      failures.push(`SKU ${p.sku} (${p.name}): ${msg}`);
      if (failures.length <= 15) console.error("FAIL", p.sku, msg);
    }

    if ((i + 1) % 100 === 0) {
      console.log(`  ...${i + 1}/${products.length} (created=${created} updated=${updated} failed=${failed})`);
    }
  }

  return { created, updated, failed, failures };
}

async function main() {
  if (!existsSync(NORM_PATH)) {
    console.error("Missing", NORM_PATH, "— run prepare_import.py first.");
    process.exit(1);
  }
  const norm = JSON.parse(readFileSync(NORM_PATH, "utf8"));
  const products = Array.isArray(norm.products) ? norm.products : [];
  const catMapDoc = loadJson(MAP_PATH, { categories: {} });
  const catMap = catMapDoc.categories || {};
  const manifest = loadJson(MANIFEST_PATH, {});

  const v = offlineValidation(products, catMap, manifest);

  console.log("=== Offline validation ===");
  console.log("Products:", v.total);
  console.log("Distinct target slugs:", v.distinctSlugs.join(", ") || "(none)");
  console.log("Unmapped categories:", v.noSlug);
  console.log("Bad prices:", v.noPrice);
  console.log("Batch-internal slug dupes:", v.slugDupes);
  console.log("Rows without a Cloudinary URL in manifest:", v.missingImg,
    `(manifest has ${Object.keys(manifest).length} images)`);
  if (v.issues.length) {
    console.log("Issues:");
    for (const s of v.issues) console.log("  -", s);
  }

  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN || undefined;
  const dbConfigured = url && !isPlaceholderUrl(url);

  if (!APPLY) {
    console.log("\n=== Read-only DB preflight (DRY RUN) ===");
    if (!dbConfigured) {
      console.log("DB not configured: TURSO_DATABASE_URL is missing or still the");
      console.log("placeholder (sadaat-<user>). Put real Turso credentials in .env");
      console.log("(e.g. `vercel env pull` or from the Turso dashboard) to validate");
      console.log("category slugs against the live `categories` table.");
    } else {
      let db;
      try {
        db = createClient({ url, authToken: token });
        const pre = await dbPreflight(db);
        console.log("Connected. Existing products:", pre.productCount, "| sku column:", pre.hasSku ? "yes" : "no (will be added on apply)");
        console.log("DB categories (" + pre.dbSlugs.size + "):", [...pre.dbSlugs].join(", "));

        const missingCats = v.distinctSlugs.filter((s) => !pre.dbSlugs.has(s));
        console.log("Mapped slugs missing from DB categories:", missingCats.length ? missingCats.join(", ") : "(none)");

        if (pre.hasSku) {
          const bySku = new Set(pre.existing.filter((r) => r.sku != null).map((r) => String(r.sku)));
          const updates = products.filter((p) => bySku.has(String(p.sku))).length;
          console.log("On apply: would INSERT ~" + (products.length - updates) + ", UPDATE ~" + updates + " by SKU.");
        } else {
          const existingNames = new Set(pre.existing.map((r) => String(r.name || "").toLowerCase()));
          const nameHits = products.filter((p) => existingNames.has(p.name.toLowerCase())).length;
          console.log("sku column absent; existing rows cannot be matched by SKU yet.");
          console.log("Name matches against current DB rows:", nameHits,
            "(these would be INSERTed as new after sku migration; review for pre-existing duplicates).");
        }
      } catch (e) {
        console.log("DB preflight error (read-only, no changes):", String(e?.message || e).slice(0, 300));
      }
    }
    console.log("\nDRY RUN — no database writes and no uploads.");
    console.log("After approving the category map: upload images with");
    console.log("  node --env-file=.env scripts/import/upload-product-images.mjs --apply");
    console.log("then import with");
    console.log("  node --env-file=.env scripts/import/import-products.mjs --apply");
    return;
  }

  // ---------------- APPLY (writes) ----------------
  console.log("\n=== APPLY: migrate + upsert ===");
  if (!dbConfigured) {
    console.error("ABORT: TURSO_DATABASE_URL missing or placeholder; cannot write without real DB credentials.");
    process.exit(1);
  }
  if (v.noSlug || v.noPrice || v.slugDupes) {
    console.error("ABORT: fix unmapped categories / bad prices / slug dupes first.");
    process.exit(1);
  }

  let db;
  try {
    db = createClient({ url, authToken: token });
  } catch (e) {
    console.error("ABORT: could not create DB client:", String(e?.message || e).slice(0, 300));
    process.exit(1);
  }

  let pre;
  try {
    pre = await dbPreflight(db);
  } catch (e) {
    console.error("ABORT: DB preflight failed:", String(e?.message || e).slice(0, 300));
    process.exit(1);
  }

  const missingCats = v.distinctSlugs.filter((s) => !pre.dbSlugs.has(s));
  if (missingCats.length) {
    console.error("ABORT: these mapped category slugs do not exist in the Turso categories table:");
    console.error("  ", missingCats.join(", "));
    console.error("Add them in the admin/DB first, or remap in scripts/import/category-map.json. No writes made.");
    process.exit(1);
  }

  if (v.missingImg > 0 && !ALLOW_MISSING_IMAGES) {
    console.error(`ABORT: ${v.missingImg} product rows have no Cloudinary URL.`);
    console.error("Run upload-product-images.mjs --apply first, or re-run with --allow-missing-images");
    console.error("to store those products with NULL main_image. No writes made.");
    process.exit(1);
  }

  try {
    await applyMigration(db);
    const { created, updated, failed, failures } = await applyUpserts(db, products, manifest, pre.hasSku);
    console.log(`\nDONE created=${created} updated=${updated} failed=${failed}`);
    if (failures.length) {
      const { writeFileSync } = await import("node:fs");
      writeFileSync(join(IMPORT_DIR, "import-failures.txt"), failures.join("\n"));
      console.log("Failures written to scripts/import/import-failures.txt");
      process.exitCode = 1;
    }
  } catch (e) {
    console.error("APPLY failed:", String(e?.message || e).slice(0, 400));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("Fatal:", String(e?.message || e).slice(0, 300));
  process.exit(1);
});
