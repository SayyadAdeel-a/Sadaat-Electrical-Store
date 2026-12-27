// Builds src/data/preview-products.json for `npm run dev`, applying the merge
// in memory. No Turso or Cloudinary writes.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { planMerge } from "./lib/merge-plan.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const IMPORT_DIR = join(ROOT, "scripts", "import");
const OUT_PATH = join(ROOT, "src", "data", "preview-products.json");
const ORIG_PATH = join(ROOT, "src", "data", "preview-products.orig.json");

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function slugifyName(name, sku) {
  const base = String(name || "").toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "").replace(/[\s-]+/g, "-").replace(/^-+|-+$/g, "");
  return `${base || "product"}-${sku}`;
}

const normalized = readJson(join(IMPORT_DIR, "products.normalized.json"));
const rows = Array.isArray(normalized) ? normalized : (normalized.products || []);
const bySku = new Map(rows.map((row) => [String(row.sku), row]));

const manifestRaw = readJson(join(IMPORT_DIR, "cloudinary-images.json"));
const manifest = manifestRaw.images && typeof manifestRaw.images === "object"
  ? manifestRaw.images
  : manifestRaw;

const descriptions = readJson(join(IMPORT_DIR, "descriptions.json"));

const groups = readJson(join(IMPORT_DIR, "variant-groups.json"));
const { parents } = planMerge(groups.families, bySku);
const parentBySku = new Map(parents.map((p) => [p.parentSku, p]));
const childToParent = new Map();
for (const parent of parents) {
  for (const sku of parent.childSkus) childToParent.set(sku, parent.parentSku);
}

const stamp = (index) => new Date(Date.UTC(2026, 0, 1) - index * 60000).toISOString();

const products = [];
rows.forEach((row, index) => {
  const sku = String(row.sku);
  const parent = parentBySku.get(sku);
  const parentSku = childToParent.get(sku);
  const image = manifest[row.imagePath] || null;
  const base = {
    _id: `p${sku}`,
    id: `p${sku}`,
    name: row.name,
    slug: slugifyName(row.name, sku),
    price: Number(row.price) || 0,
    stock: Number(row.stock) || 0,
    category: row.categorySlug,
    sku,
    mainImage: image || undefined,
    thumbnails: [],
    description: descriptions[sku] || "",
    createdAt: stamp(index),
  };

  if (parent) {
    products.push({ ...base, name: parent.name, variants: parent.variants });
  } else if (parentSku) {
    products.push({
      ...base,
      variants: [],
      isVariantChild: true,
      mergedInto: parentSku,
    });
  } else {
    products.push({ ...base, variants: [] });
  }
});

if (!existsSync(ORIG_PATH)) {
  copyFileSync(OUT_PATH, ORIG_PATH);
  console.log(`Saved the previous sample to ${ORIG_PATH}`);
}

writeFileSync(OUT_PATH, `${JSON.stringify(products, null, 2)}\n`);

const listed = products.filter((p) => !p.isVariantChild);
const families = products.filter((p) => p.variants.length > 1);
console.log(`Preview written: ${OUT_PATH}`);
console.log(`  rows in file   : ${products.length}`);
console.log(`  visible products: ${listed.length} (${families.length} families, ${products.length - listed.length} hidden children)`);
