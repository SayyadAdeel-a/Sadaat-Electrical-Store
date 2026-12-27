// Merge reviewed variant families into one parent product.
//
//   node scripts/import/merge-variants.mjs                # dry run (default)
//   node --env-file=.env scripts/import/merge-variants.mjs --apply
//   node --env-file=.env scripts/import/merge-variants.mjs --unmerge --apply
//   node scripts/import/merge-variants.mjs --purge        # writes a plan, deletes nothing
//
// Reversible: children keep every column and are only hidden with
// is_variant_child = 1 / merged_into_sku. The parent's previous fields are
// saved to variant-merge-backup.json before the first apply.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { planMerge } from "./lib/merge-plan.mjs";

const IMPORT_DIR = dirname(fileURLToPath(import.meta.url));
const NORM_PATH = join(IMPORT_DIR, "products.normalized.json");
const MANIFEST_PATH = join(IMPORT_DIR, "cloudinary-images.json");
const GROUPS_PATH = join(IMPORT_DIR, "variant-groups.json");
const BACKUP_PATH = process.env.VARIANT_MERGE_BACKUP || join(IMPORT_DIR, "variant-merge-backup.json");
const PURGE_PATH = join(IMPORT_DIR, "variant-purge-plan.json");

const APPLY = process.argv.includes("--apply");
const UNMERGE = process.argv.includes("--unmerge");
const PURGE = process.argv.includes("--purge");

const CLOUDINARY_URL = /^https:\/\/res\.cloudinary\.com\//;

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function readIfExists(path, fallback) {
  if (!existsSync(path)) return fallback;
  return readJson(path);
}

// The merge columns are created by scripts/setup-db.mjs. Fail with the fix
// instead of a bare "no such column" halfway through a run.
async function assertVariantColumns(db) {
  const cols = await db.execute('PRAGMA table_info(products)');
  const have = new Set(cols.rows.map((row) => row.name));
  const missing = ['variants', 'is_variant_child', 'merged_into_sku'].filter((name) => !have.has(name));
  if (missing.length) {
    throw new Error(`products is missing ${missing.join(', ')} — run "npm run db:setup" first`);
  }
}

const normalized = readJson(NORM_PATH);
const rows = Array.isArray(normalized) ? normalized : (normalized.products || []);
const bySku = new Map(rows.map((row) => [String(row.sku), row]));

const manifestRaw = readJson(MANIFEST_PATH);
const manifest = manifestRaw.images && typeof manifestRaw.images === "object"
  ? manifestRaw.images
  : manifestRaw;

function cloudinaryFor(imagePath) {
  const url = manifest[imagePath];
  return typeof url === "string" && CLOUDINARY_URL.test(url) ? url : null;
}

if (PURGE) {
  const groups = readJson(GROUPS_PATH);
  const { parents } = planMerge(groups.families, bySku);
  const items = [];
  for (const parent of parents) {
    for (const sku of parent.childSkus) {
      const row = bySku.get(sku);
      items.push({
        sku,
        name: row?.name || "",
        cloudinaryUrl: cloudinaryFor(row?.imagePath),
        parentSku: parent.parentSku,
        parentName: parent.name,
      });
    }
  }
  writeFileSync(PURGE_PATH, `${JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2)}\n`);
  console.log(`Purge plan written: ${PURGE_PATH} (${items.length} hidden children). Nothing was deleted.`);
  process.exit(0);
}

if (UNMERGE) {
  if (!APPLY) {
    console.log("Unmerge is a write. Re-run with --unmerge --apply.");
    process.exit(0);
  }
  const { getDb } = await import("../../api/_lib/db.js");
  const db = getDb();
  await assertVariantColumns(db);
  const backup = readIfExists(BACKUP_PATH, { generatedAt: null, entries: [] });
  let restored = 0;

  for (const entry of backup.entries) {
    if (entry.unmergedAt) continue;
    const { parent, children, parentSku } = entry;
    await db.execute({
      sql: `UPDATE products SET name = ?, main_image = ?, thumbnails = ?, variants = ?,
              is_variant_child = ?, merged_into_sku = ?, updated_at = CURRENT_TIMESTAMP
            WHERE sku = ?`,
      args: [
        parent.name, parent.main_image, parent.thumbnails, parent.variants,
        parent.is_variant_child ?? 0, parent.merged_into_sku ?? null, parentSku,
      ],
    });
    for (const child of children) {
      await db.execute({
        sql: `UPDATE products SET is_variant_child = 0, merged_into_sku = NULL,
                updated_at = CURRENT_TIMESTAMP WHERE sku = ?`,
        args: [child.sku],
      });
    }
    entry.unmergedAt = new Date().toISOString();
    restored += 1;
    console.log(`Restored ${parentSku} (${children.length} children unhidden).`);
  }

  backup.generatedAt = backup.generatedAt || new Date().toISOString();
  writeFileSync(BACKUP_PATH, `${JSON.stringify(backup, null, 2)}\n`);
  console.log(`Unmerged ${restored} families.`);
  process.exit(0);
}

const groups = readJson(GROUPS_PATH);
const { parents, skipped } = planMerge(groups.families, bySku);

// Resolve every parent image up front; a family without a Cloudinary image is
// never merged (the API drops non-Cloudinary images).
const ready = [];
const notReady = [];
for (const parent of parents) {
  const image = cloudinaryFor(parent.imagePath);
  if (!image) notReady.push({ key: parent.parentSku, reason: "parent image is not on Cloudinary" });
  else ready.push({ ...parent, image });
}

const childCount = ready.reduce((n, p) => n + p.childSkus.length, 0);
console.log("Variant merge plan");
console.log("  groups file    :", GROUPS_PATH);
console.log("  families plan  :", ready.length, "parents,", childCount, "children hidden");
console.log("  not ready      :", notReady.length);
console.log("  skipped        :", skipped.length);

for (const parent of ready.slice(0, 10)) {
  const labels = parent.variants.map((v) => `${v.label}${v.primary ? "*" : ""}`).join(" | ");
  console.log(`  ${parent.parentSku}  ${parent.name}  [${labels}]`);
}
if (skipped.length) {
  console.log("\nSkipped families:");
  for (const item of skipped.slice(0, 15)) console.log(`  ${item.key}: ${item.reason}`);
}
if (notReady.length) {
  console.log("\nNot ready:");
  for (const item of notReady.slice(0, 15)) console.log(`  ${item.key}: ${item.reason}`);
}

if (!APPLY) {
  console.log("\nDry run — pass --apply to write these changes.");
  process.exit(0);
}

if (!process.env.TURSO_DATABASE_URL) {
  throw new Error("TURSO_DATABASE_URL is not set (run with node --env-file=.env)");
}

const { getDb } = await import("../../api/_lib/db.js");
const db = getDb();
await assertVariantColumns(db);

const dbRows = await db.execute(
  "SELECT id, sku, name, main_image, thumbnails, variants, is_variant_child, merged_into_sku FROM products",
);
const dbBySku = new Map(dbRows.rows.map((row) => [String(row.sku), row]));

const backup = readIfExists(BACKUP_PATH, { generatedAt: new Date().toISOString(), entries: [] });
const backedUp = new Set(backup.entries.map((entry) => entry.parentSku));
const stamp = new Date().toISOString();

let applied = 0;
let failed = 0;

for (const parent of ready) {
  const skus = [parent.parentSku, ...parent.childSkus];
  const missing = skus.filter((sku) => !dbBySku.has(sku));
  if (missing.length) {
    console.log(`SKIP ${parent.parentSku}: missing in database: ${missing.join(", ")}`);
    failed += 1;
    continue;
  }

  try {
    if (!backedUp.has(parent.parentSku)) {
      const row = dbBySku.get(parent.parentSku);
      backup.entries.push({
        parentSku: parent.parentSku,
        savedAt: stamp,
        parent: {
          name: row.name,
          main_image: row.main_image,
          thumbnails: row.thumbnails,
          variants: row.variants,
          is_variant_child: row.is_variant_child,
          merged_into_sku: row.merged_into_sku,
        },
        children: parent.childSkus.map((sku) => ({ sku })),
      });
      writeFileSync(BACKUP_PATH, `${JSON.stringify(backup, null, 2)}\n`);
      backedUp.add(parent.parentSku);
    }

    await db.execute({
      sql: `UPDATE products SET name = ?, variants = ?, main_image = ?, thumbnails = '[]',
              updated_at = CURRENT_TIMESTAMP WHERE sku = ?`,
      args: [parent.name, JSON.stringify(parent.variants), parent.image, parent.parentSku],
    });

    for (const childSku of parent.childSkus) {
      await db.execute({
        sql: `UPDATE products SET is_variant_child = 1, merged_into_sku = ?,
                updated_at = CURRENT_TIMESTAMP WHERE sku = ?`,
        args: [parent.parentSku, childSku],
      });
    }

    applied += 1;
    console.log(`MERGED ${parent.parentSku} ${parent.name} (+${parent.childSkus.length} hidden)`);
  } catch (err) {
    failed += 1;
    console.log(`FAILED ${parent.parentSku}: ${err.message}`);
  }
}

console.log(`\nApplied ${applied} families, ${failed} failures. Backup: ${BACKUP_PATH}`);
