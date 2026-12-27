// Detects size/colour/rating families from the normalised import data.
// Read-only: writes only variant-groups.json, and only with --write.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildFamilies, applyOverrides } from "./lib/variant-groups.mjs";

const IMPORT_DIR = dirname(fileURLToPath(import.meta.url));
const NORM_PATH = join(IMPORT_DIR, "products.normalized.json");
const MANIFEST_PATH = join(IMPORT_DIR, "cloudinary-images.json");
const OUT_PATH = join(IMPORT_DIR, "variant-groups.json");
const WRITE = process.argv.includes("--write");

// Hand-curated families the signatures cannot group on their own.
// Zerox has two 7" rows (one is the Tile disc), so its labels are written by
// hand and the rows are pulled into a single family.
const OVERRIDES = [
  {
    key: "accessories|zerox",
    baseName: "Zerox",
    categorySlug: "accessories",
    parentSku: "332",
    skus: ["332", "334", "335"],
    labels: { 332: '4"', 334: '7"', 335: '7" Tile disc' },
  },
];

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

const normalized = readJson(NORM_PATH);
const rows = Array.isArray(normalized) ? normalized : (normalized.products || []);

const manifestRaw = readJson(MANIFEST_PATH);
const manifest = manifestRaw.images && typeof manifestRaw.images === "object"
  ? manifestRaw.images
  : manifestRaw;

const detected = buildFamilies(rows, {
  // Size ladders are legitimately long (capacitors, WM belts, ring keys).
  maxMembers: 16,
  // A row that is only the product name is still a variant: "Standard".
  unlabelledLabel: "Standard",
});
const { excluded, stats } = detected;
const families = applyOverrides(detected.families, rows, OVERRIDES);
stats.families = families.length;
stats.included = families.filter((f) => f.include).length;
stats.includedRows = families
  .filter((f) => f.include)
  .reduce((n, f) => n + f.members.length, 0);

for (const family of families) {
  for (const member of family.members) {
    member.image = manifest[member.imagePath] || null;
  }
  const parent = family.members.find((m) => m.sku === family.parentSku);
  family.image = parent?.image || null;
}

const output = {
  generatedAt: new Date().toISOString(),
  source: "products.normalized.json",
  stats,
  families,
  excluded,
};

console.log("Variant detection");
console.log("  rows           :", stats.rows);
console.log("  families       :", stats.families);
console.log("  high / review  :", stats.high, "/", stats.review);
console.log("  included       :", stats.included, "families,", stats.includedRows, "rows");
console.log("  excluded       :", stats.excluded);

const included = families.filter((f) => f.include);
console.log("\nFirst included families:");
for (const family of included.slice(0, 20)) {
  const labels = family.members.map((m) => m.label).join(" | ");
  console.log(`  ${family.categorySlug}  ${family.baseName}  [${labels}]`);
}

const zerox = families.filter((f) => /zerox/i.test(f.baseName));
if (zerox.length) {
  console.log("\nZerox family:");
  for (const family of zerox) {
    console.log(" ", JSON.stringify({
      key: family.key, baseName: family.baseName, include: family.include,
      reason: family.reason, parentSku: family.parentSku,
      members: family.members.map((m) => ({ sku: m.sku, label: m.label, price: m.price })),
    }));
  }
}

if (WRITE) {
  writeFileSync(OUT_PATH, `${JSON.stringify(output, null, 2)}\n`);
  console.log(`\nWrote ${OUT_PATH}`);
} else {
  console.log("\nDry run — pass --write to save variant-groups.json");
}
