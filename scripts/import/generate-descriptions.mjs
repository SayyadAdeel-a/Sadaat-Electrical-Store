// Generates scripts/import/descriptions.json — a { "<sku>": "description" } map
// for every normalized product. Merged family parents get an extra variation
// bullet built from the reviewed variant groups. Pure/local: no Turso or
// Cloudinary writes. The live DB is updated separately by the apply script in
// .superpowers/descriptions/ (gitignored operational tooling).
//
//   node scripts/import/generate-descriptions.mjs
//
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { planMerge } from "./lib/merge-plan.mjs";
import { descriptionFor } from "./lib/descriptions.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const IMPORT_DIR = join(ROOT, "scripts", "import");
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

const normalized = readJson(join(IMPORT_DIR, "products.normalized.json"));
const rows = Array.isArray(normalized) ? normalized : (normalized.products || []);
const bySku = new Map(rows.map((r) => [String(r.sku), r]));

const groups = readJson(join(IMPORT_DIR, "variant-groups.json"));
const { parents, skipped } = planMerge(groups.families, bySku);

// parentSku -> family display name + variation labels.
const familyBySku = new Map();
for (const p of parents) {
  familyBySku.set(p.parentSku, {
    name: p.name,
    labels: (p.variants || []).map((v) => v.label),
  });
}

const out = {};
let familyRows = 0;
const problems = [];

for (const row of rows) {
  const sku = String(row.sku);
  const fam = familyBySku.get(sku);
  if (fam) familyRows++;

  const text = descriptionFor({
    name: fam ? fam.name : row.name,
    categoryRaw: row.categoryRaw,
    categorySlug: row.categorySlug,
    familyLabels: fam ? fam.labels : null,
  });

  if (!text || typeof text !== "string" || text.length < 40) {
    problems.push(`SKU ${sku}: description too short`);
  } else if (/\bundefined\b|\[object Object\]|\bnull\b/.test(text)) {
    problems.push(`SKU ${sku}: contains undefined/null/[object]`);
  }
  out[sku] = text;
}

const outPath = join(IMPORT_DIR, "descriptions.json");
writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`);

const lengths = Object.values(out).map((t) => t.length);
const min = Math.min(...lengths);
const max = Math.max(...lengths);
const withOptions = Object.values(out).filter((t) => t.includes("Available options:")).length;

console.log(`Wrote ${Object.keys(out).length} descriptions to ${outPath}`);
console.log(`  family parents with variation bullet: ${familyRows} (planMerge parents: ${parents.length}, skipped families: ${skipped.length})`);
console.log(`  descriptions containing an options line: ${withOptions}`);
console.log(`  length min/avg/max: ${min}/${Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)}/${max} chars`);
if (problems.length) {
  console.error("VALIDATION PROBLEMS:");
  for (const p of problems.slice(0, 20)) console.error("  " + p);
  process.exit(1);
}
console.log("Validation: all entries non-empty, no undefined/null/[object].");
