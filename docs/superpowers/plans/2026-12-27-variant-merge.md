# Variant Merge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Collapse size/colour/rating variants into one parent product with one image, a server-side `variants` list, and a storefront selector — reversibly (children hidden, never deleted).

**Architecture:** A pure grouping module detects families from `products.normalized.json`; a reviewed `variant-groups.json` drives an idempotent merge script that writes a `variants` JSON column plus `is_variant_child` / `merged_into_sku` markers on the Turso `products` table. The public API hides children and exposes variants; the React storefront selects a variant on the product page and keys cart lines by product + variant SKU. `npm run dev` verifies the merged catalogue through a regenerated `preview-products.json`, before any Turso write.

**Tech Stack:** Node 26 ESM, `@libsql/client`, Vite 7 + React 19, plain CSS/Tailwind classes already in the repo, `node --test` for pure logic.

**Spec:** `docs/superpowers/specs/2026-12-27-variant-merge-design.md`

## Global Constraints

- **Do not git commit or git push** — the owner commits explicitly only. Ignore the skill's usual commit steps.
- **No hard deletion** of product rows, and no Cloudinary deletion, in this plan. `--purge` only writes a plan file.
- **No Turso writes** until the owner has clicked through the local preview and said so. All scripts default to dry-run.
- **Never print secrets.** `.env` holds real Turso/Cloudinary keys; read only variable names from `.env.example`.
- Exactly **one image per merged family** (`thumbnails = '[]'`).
- **No new categories**; variants inherit the parent's category.
- Existing product pages, cart and WhatsApp flows must keep working unchanged for products with no variants.
- Conservative default: only high-confidence families are `include: true`; generic bases (`wire`, `opal`, `ecm`, `pride g`, `smart orbit`, `trust megnum`), switch-gang series (`1+1`, `2+2`, `10in1`), families > 8 members, and duplicate-label families ship `include: false`.
- Zerox family ships `include: false` pending the owner's answer about the two 7" discs.

## Review Focus

- Legacy cart lines saved before this change (no `variantSku`) must still render, update quantity, remove, and total correctly.
- A hidden child's old URL (`/product/<child-slug>`) must resolve to the parent, not 404.
- Malformed or missing `variants` JSON must never crash a page (fallback to `[]`).
- A family whose primary variant is out of stock but another variant is in stock must not show "Out of Stock" on the card or disable the product page.
- WhatsApp messages for plain (non-variant) products must stay byte-for-byte the same shape as today.

---

### Task 1: Grouping core module + tests

**Files:**
- Create: `scripts/import/lib/variant-groups.mjs`
- Create: `scripts/import/lib/variant-groups.test.mjs`

**Interfaces:**
- Produces:
  - `export const COLOR_WORDS: string[]` (14 names: black, white, red, blue, green, yellow, grey, gray, silver, gold, brown, pink, purple, orange)
  - `export function normalizeName(name: string): string`
  - `export function strictSignature(name: string): string`
  - `export function looseSignature(name: string): string`
  - `export function deriveLabel(baseName: string, memberName: string): string`
  - `export function buildFamilies(rows: object[], opts?: {banList?: string[], maxMembers?: number}): {families: Family[], excluded: {key: string, reason: string}[], stats: object}`
  - `Family = {key, baseName, categorySlug, confidence: 'high'|'review', include: boolean, parentSku: string|null, reason: string, members: {sku: string, label: string, price: number, stock: number, imagePath: string}[]}`

- [ ] **Step 1: Write the failing tests** in `scripts/import/lib/variant-groups.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeName, strictSignature, looseSignature, deriveLabel, buildFamilies,
} from "./variant-groups.mjs";

const row = (sku, name, categorySlug = "accessories", price = 100, stock = 1) =>
  ({ sku, name, categorySlug, price, stock, imagePath: `images/${sku}.jpg` });

test("size and rating tokens are normalised out of the strict signature", () => {
  assert.equal(strictSignature('Zerox 7"'), strictSignature("Zerox 4"));
  assert.equal(strictSignature("Hilti Bit 6mm"), strictSignature("Hilti Bit 10 mm"));
  assert.equal(strictSignature("Opal Breaker 20A"), strictSignature("Opal Breaker 32 amp"));
});

test("colour words are removed from signatures", () => {
  assert.equal(strictSignature("Wire Red"), strictSignature("Wire Blue"));
  assert.equal(strictSignature("Fan White"), strictSignature("Fan Black"));
});

test("bare numbers separate strict signatures but not loose ones", () => {
  assert.notEqual(strictSignature("Cable Tie 4"), strictSignature("Cable Tie 6"));
  assert.equal(looseSignature("Cable Tie 4"), looseSignature("Cable Tie 6"));
});

test("colours are not mistaken for sizes", () => {
  assert.equal(looseSignature("Pipe 5/8"), looseSignature("Pipe 1/2"));
  assert.equal(normalizeName("  10in1  Switch "), "10in1 switch");
});

test("labels are the part of the name that differs from the family base", () => {
  assert.equal(deriveLabel("Hilti Bit", "Hilti Bit 6mm"), "6mm");
  assert.equal(deriveLabel("Zerox Tile Disc", 'Zerox 7" Tile disc'), '7"');
  assert.equal(deriveLabel("Hilti Bit", "Hilti Bit"), "Hilti Bit");
});

test("high-confidence families merge, banned generic bases do not", () => {
  const rows = [
    row(1, "Hilti Bit 6mm"), row(2, "Hilti Bit 10mm"), row(3, "Hilti Bit 14mm"),
    row(4, "Wire Red"), row(5, "Wire Blue"),
  ];
  const { families, excluded } = buildFamilies(rows, { banList: ["wire"] });
  const hilti = families.find((f) => f.baseName.toLowerCase() === "hilti bit");
  assert.equal(hilti.include, true);
  assert.equal(hilti.confidence, "high");
  assert.equal(hilti.members.length, 3);
  assert.equal(excluded.some((e) => e.key.includes("wire")), true);
  assert.equal(families.some((f) => f.baseName.toLowerCase() === "wire"), false);
});

test("duplicate labels and oversized families are excluded", () => {
  const dup = [row(11, 'Zerox 7"'), row(12, 'Zerox 7"')];
  const dupFamily = buildFamilies(dup).families.find((f) => f.baseName === "Zerox");
  assert.equal(dupFamily.include, false);
  assert.match(dupFamily.reason, /duplicate label/i);

  const many = Array.from({ length: 9 }, (_, i) => row(100 + i, `Bolt ${i}mm`));
  const big = buildFamilies(many).families.find((f) => f.baseName === "Bolt");
  assert.equal(big.include, false);
});

test("parent is the shortest-named member, ties broken by lowest numeric sku", () => {
  const rows = [row(30, "Clips Taiwan 100 pcs"), row(20, "Clips Taiwan")];
  const fam = buildFamilies(rows).families.find((f) => f.baseName === "Clips Taiwan");
  assert.equal(fam.parentSku, "20");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test scripts/import/lib/variant-groups.test.mjs`
Expected: FAIL — `Cannot find module './variant-groups.mjs'`.

- [ ] **Step 3: Implement `scripts/import/lib/variant-groups.mjs`**

Rules:
- `normalizeName`: lowercase, replace `"`/`″` with ` in `, `\` with space, `/` inside fractions like `5/8` becomes ` 58 ` is wrong — instead strip fractions first (`\d+\s*\/\s*\d+` → ` `). Replace non-alphanumeric with space, collapse whitespace.
- Size/rating removal (strict): `/\[\s*\d*...` not needed — remove tokens `\b\d+(\.\d+)?\s*(inch|inches|in|mm|cm|m|ft|feet|gauge|yard|yards|mah|ah|amp|amps|a|w|watt|watts|volt|volts|v|kv|kw|hz|hp|va)\b` and a standalone `in`. Remove colour words/phrases with word boundaries. Remove filler words `tile|disc` only when comparing? No — keep `tile disc` (it is a real product distinction). Keep all other words.
- Bare numbers: `\b\d+(\.\d+)?\b` removed for looseSignature, kept for strictSignature.
- `baseName`: derive from the most common signature group's shortest member? Simpler: family base = the member name with variant tokens stripped, then title-cased? For output, use the shortest member's name with its trailing variant token removed; fallback to shortest member name. Implement `deriveBaseName(members)`.
- Group by `categorySlug + "|" + looseSignature`. Confidence `high` when all members share identical `strictSignature`; otherwise `review`.
- `include` = confidence high AND 2 ≤ members ≤ maxMembers (8) AND no duplicate labels AND base not in banList (normalized).
- `deriveLabel(base, member)`: tokenise both, drop tokens that appear in base, join remainder with spaces; restore `"` for `in` tokens? Simpler: if normalized member minus normalized base is non-empty, return original member name with the matched base prefix removed (case-insensitive substring); else return member name. For `Zerox 7" Tile disc` with base `Zerox Tile Disc`, prefix removal fails → fallback: replace each base token in member with "" → `7"` (plus keep punctuation). Implement token-diff and join with space; if result empty, return member name.
- `parentSku`: shortest member `name.length`, tie lowest `Number(sku)`.
- `excluded`: banned-base families with reason `generic base name`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test scripts/import/lib/variant-groups.test.mjs`
Expected: all tests PASS.

---

### Task 2: Detector script → `variant-groups.json`

**Files:**
- Create: `scripts/import/detect-variant-groups.mjs`
- Generate: `scripts/import/variant-groups.json`
- Modify: `package.json` (add script only)

**Interfaces:**
- Consumes: `buildFamilies`, `Family` from Task 1; `scripts/import/products.normalized.json`; `scripts/import/cloudinary-images.json`.
- Produces: `variant-groups.json` shape `{generatedAt, source, families: Family[], excluded: {key, reason}[], stats: {rows, families, high, review, included, includedRows}}`.

- [ ] **Step 1: Write `scripts/import/detect-variant-groups.mjs`**

Behaviour:
- Read both JSON files (`cloudinary-images.json` may be an object; tolerate `{images:{}}`).
- Call `buildFamilies(rows, { banList: ["wire", "opal", "ecm", "pride g", "smart orbit", "trust megnum", "10in1"] })`.
- For every family, attach `image` = manifest URL for the parent member's `imagePath` and also for each member (add `image` to member objects).
- Sort families by `include` desc, then member count desc, then key.
- Write `variant-groups.json` only when `--write` is passed; otherwise print the summary and the first 20 included families.
- Always print: rows, families, high/review counts, included family count, included row count, excluded count.
- Add `"variants:detect": "node scripts/import/detect-variant-groups.mjs --write"` to `package.json` scripts.

- [ ] **Step 2: Run it**

Run: `npm run variants:detect`
Expected: file written; printed totals in the same order of magnitude as the recon (≈170 families, ≈380 candidate rows; exact numbers may differ).

- [ ] **Step 3: Sanity-check the generated file**

Run:
```bash
node -e "const g=require('./scripts/import/variant-groups.json'); const inc=g.families.filter(f=>f.include); console.log('included',inc.length,'rows',inc.reduce((n,f)=>n+f.members.length,0)); console.log(g.families.filter(f=>/zerox/i.test(f.baseName)));"
```
Expected: `zerox` family exists with `include: false` and a duplicate-label/review note; no family whose base is exactly `wire` is included.

- [ ] **Step 4: Check labels on 10 included families by eye**

Run:
```bash
node -e "const g=require('./scripts/import/variant-groups.json'); console.log(g.families.filter(f=>f.include).slice(0,10).map(f=>[f.baseName, f.parentSku, f.members.map(m=>m.label).join(' | ')]))"
```
Expected: every member label is short and unique (e.g. `6mm | 10mm | 14mm`). If a family's labels are junk, add its base to the ban list in a follow-up edit and re-run.

---

### Task 3: Schema + merge script (dry-run default)

**Files:**
- Modify: `scripts/schema.sql` (products DDL)
- Modify: `scripts/setup-db.mjs` (migration for existing DBs)
- Create: `scripts/import/lib/merge-plan.mjs`
- Create: `scripts/import/lib/merge-plan.test.mjs`
- Create: `scripts/import/merge-variants.mjs`
- Modify: `package.json` (add script only)

**Interfaces:**
- `merge-plan.mjs` produces:
  - `export function validateFamily(family, bySku: Map<string, object>): {ok: boolean, errors: string[]}`
  - `export function planMerge(families: Family[], bySku: Map<string, object>): {parents: PlannedParent[], skipped: {key: string, reason: string}[]}`
  - `PlannedParent = {parentSku: string, name: string, imagePath: string, price: number, stock: number, variants: {sku: string, label: string, price: number, stock: number, primary: boolean}[], childSkus: string[]}`
- `merge-variants.mjs` consumes Task 2's file + Task 3 lib + `api/_lib/db.js`.

- [ ] **Step 1: Write `merge-plan.test.mjs`**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { validateFamily, planMerge } from "./merge-plan.mjs";

const bySku = new Map([
  ["1", { sku: "1", name: "Hilti Bit 6mm", price: 300, stock: 4, imagePath: "a.jpg" }],
  ["2", { sku: "2", name: "Hilti Bit 10mm", price: 350, stock: 2, imagePath: "b.jpg" }],
]);

const family = {
  key: "accessories|hilti bit", baseName: "Hilti Bit", categorySlug: "accessories",
  confidence: "high", include: true, parentSku: "1", reason: "",
  members: [
    { sku: "1", label: "6mm" }, { sku: "2", label: "10mm" },
  ],
};

test("a valid family plans one parent with all variants", () => {
  const { parents, skipped } = planMerge([family], bySku);
  assert.equal(skipped.length, 0);
  assert.equal(parents.length, 1);
  assert.equal(parents[0].parentSku, "1");
  assert.equal(parents[0].childSkus.join(","), "2");
  assert.deepEqual(parents[0].variants.map((v) => v.sku), ["1", "2"]);
  assert.equal(parents[0].variants.find((v) => v.primary).sku, "1");
});

test("missing member or parent is rejected", () => {
  assert.equal(validateFamily({ ...family, parentSku: "9" }, bySku).ok, false);
  const missing = { ...family, members: [{ sku: "1", label: "6mm" }, { sku: "404", label: "x" }] };
  assert.equal(validateFamily(missing, bySku).ok, false);
});

test("duplicate labels and single-member families are rejected", () => {
  assert.equal(validateFamily({ ...family, members: [{ sku: "1", label: "x" }, { sku: "2", label: "x" }] }, bySku).ok, false);
  assert.equal(validateFamily({ ...family, members: [{ sku: "1", label: "6mm" }] }, bySku).ok, false);
});

test("include:false families are skipped, never merged", () => {
  const { parents, skipped } = planMerge([{ ...family, include: false }], bySku);
  assert.equal(parents.length, 0);
  assert.match(skipped[0].reason, /include/i);
});

test("a sku can appear in only one planned parent", () => {
  const second = { ...family, key: "accessories|hilti bit 2", parentSku: "2" };
  const { parents } = planMerge([family, second], bySku);
  assert.equal(parents.length, 1);
});
```

- [ ] **Step 2: Run to verify it fails** — `node --test scripts/import/lib/merge-plan.test.mjs` → module-not-found.

- [ ] **Step 3: Implement `merge-plan.mjs`** with the validation rules the tests pin. Parent name = `family.baseName`; image = parent row's `imagePath`; price/stock = parent row's; variants ordered with the primary first, then member order.

- [ ] **Step 4: Run tests** — all pass.

- [ ] **Step 5: Update `scripts/schema.sql`** — in the `products` table add:

```sql
  sku TEXT,
  variants TEXT NOT NULL DEFAULT '[]',
  is_variant_child INTEGER NOT NULL DEFAULT 0,
  merged_into_sku TEXT,
```
and after the existing product indexes:
```sql
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_variant_child ON products(is_variant_child);
```

- [ ] **Step 6: Update `scripts/setup-db.mjs`** — after the existing statements, run an idempotent migration: `PRAGMA table_info(products)`, and `ALTER TABLE products ADD COLUMN ...` for each of `sku`, `variants`, `is_variant_child`, `merged_into_sku` when absent; then create the two indexes with `IF NOT EXISTS` (reuse the pattern already in `scripts/import/import-products.mjs`).

- [ ] **Step 7: Write `scripts/import/merge-variants.mjs`**

Flags: `--apply`, `--unmerge`, `--purge` (all off by default). Behaviour:
- Read `variant-groups.json`; build `bySku` from `products.normalized.json`; read `cloudinary-images.json` for image URLs.
- `planMerge` → print per-family parent, label list, and skipped reasons; then print totals. **Exit after printing when `--apply` is absent.**
- `--apply`: connect via `getDb()`; verify every parent/child sku exists (`SELECT id, sku, name FROM products`); read
  `scripts/import/variant-merge-backup.json` (create `{generatedAt, entries: []}`), and for each planned parent append an entry
  `{parentSku, savedAt, parent: {name, main_image, thumbnails, variants, is_variant_child, merged_into_sku}, children: [{sku, is_variant_child, merged_into_sku}]}`
  **only if no entry for that parentSku already exists**.
- Update parent: `name = baseName, variants = JSON.stringify(variants), main_image = <cloudinary URL>, thumbnails = '[]', updated_at = CURRENT_TIMESTAMP`. Update each child: `is_variant_child = 1, merged_into_sku = parentSku`. Use one transaction if the client supports `batch`, otherwise sequential statements; log every write and failures.
- `--unmerge --apply`: for each backup entry, restore the parent's saved fields and set every child `is_variant_child = 0, merged_into_sku = NULL`; mark the entry `unmergedAt`.
- `--purge`: write `scripts/import/variant-purge-plan.json` `{generatedAt, items: [{sku, name, cloudinaryUrl, parentSku}]}` from hidden children; **never deletes**.
- Add package scripts:
  `"variants:merge": "node --env-file=.env scripts/import/merge-variants.mjs"`,
  `"variants:unmerge": "node --env-file=.env scripts/import/merge-variants.mjs --unmerge --apply"`.

- [ ] **Step 8: Run the dry-run (offline, no DB)**

Run: `node scripts/import/merge-variants.mjs`
Expected: a printed plan, no writes, no connection attempt; totals shown; Zerox listed as skipped (include:false).

---

### Task 4: API — expose variants, hide children, resolve old links

**Files:**
- Modify: `api/products.js`
- Create: `api/_lib/products.test.mjs` (pure-function tests only)

**Interfaces:**
- Consumes: DB columns from Task 3.
- Produces (API JSON): product objects gain `sku` and `variants: Variant[]`; `Variant = {sku, label, price, stock, primary?}`. Admin rows gain `isVariantChild: boolean`, `mergedInto: string|null`.

- [ ] **Step 1: Write failing tests** in `api/_lib/products.test.mjs`

```js
import test from "node:test";
import assert from "node:assert/strict";
import { parseVariants, toProduct } from "../products.js";

test("variants parse safely", () => {
  assert.deepEqual(parseVariants("[]"), []);
  assert.deepEqual(parseVariants("nope"), []);
  assert.deepEqual(parseVariants(undefined), []);
  assert.equal(parseVariants('[{"sku":"1","label":"6mm"}]').length, 1);
});

test("toProduct exposes sku and variants", () => {
  const p = toProduct({ id: 7, name: "Hilti", slug: "hilti-1", price: 300, stock: 1,
    category: "accessories", main_image: null, thumbnails: "[]",
    variants: '[{"sku":"1","label":"6mm","price":300,"stock":1,"primary":true}]', sku: "1" });
  assert.equal(p.sku, "1");
  assert.equal(p.variants[0].label, "6mm");
  assert.equal(p._id, "7");
});
```

- [ ] **Step 2: Run → fail** (`parseVariants`/`toProduct` not exported).

- [ ] **Step 3: Implement in `api/products.js`**
  - `export function parseVariants(raw)` next to `parseThumbnails`.
  - `export function toProduct(row)`; add `sku: row.sku || undefined` and `variants: parseVariants(row.variants)`.
  - Public list query: add `is_variant_child = 0` to the WHERE clause (keep the existing search/category logic). Search adds `variants LIKE ?`.
  - Single-product branch: after fetching, if `row.is_variant_child` and `row.merged_into_sku`, re-query `WHERE sku = ?` and use that parent row.
  - Admin list: include `isVariantChild: Boolean(row.is_variant_child)`, `mergedInto: row.merged_into_sku || null` in the admin mapping (or reuse `toProduct` plus these fields).
  - `PUT`: accept `data.variants` (array) → `JSON.stringify`; when absent, leave untouched.
  - `DELETE` product: before deleting a parent, run `UPDATE products SET is_variant_child = 0, merged_into_sku = NULL WHERE merged_into_sku = ?` with the row's sku (look the row up first).
- Verify the `SELECT *` list/count queries still return the expected shape.

- [ ] **Step 4: Run tests** — `node --test api/_lib/products.test.mjs` → pass.

- [ ] **Step 5: Lint** — `npm run lint` → no new errors in touched files.

---

### Task 5: Storefront — variant selector, cart lines, WhatsApp

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/ProductCard.jsx`
- Modify: `src/pages/ProductDetail.jsx`
- Modify: `src/pages/Cart.jsx`

**Interfaces:**
- Consumes: API `sku` + `variants` from Task 4.
- Produces: cart item shape `{id, name, slug, price, stock, category, mainImage, thumbnails, description, quantity, variantSku?, variantLabel?}`; cart line key helper `lineKey(item) => \`${item.id}:${item.variantSku || ""}\``.

- [ ] **Step 1: `src/App.jsx`**
  - Mapping adds `sku: p.sku`, `variants: Array.isArray(p.variants) ? p.variants : []`.
  - `handleAddToCart(product, quantity = 1, variant = null)`: effective price/stock/sku/label come from `variant` when given; line key `product.id + ":" + (variant?.sku || "")`; stock check against the variant's stock.
  - `removeFromCart(lineKey)` and `updateCartQuantity(lineKey, qty)` compare `lineKey(item)`. Export `lineKey` from a new small module `src/lib/cartLines.js` (used by Cart too) so App and Cart agree.
  - When adding an existing line, keep its stored price/label (do not overwrite).

- [ ] **Step 2: `src/lib/cartLines.js`**

```js
export function lineKey(item) { return `${item.id}:${item.variantSku || ""}`; }
export function itemUnitPrice(item) { return Number(item.price) || 0; }
export function itemStock(item, products) {
  const product = products.find((p) => p.id === item.id);
  if (item.variantSku) {
    const v = (product?.variants || []).find((x) => x.sku === item.variantSku);
    if (v) return Number(v.stock || 0);
  }
  return Number(product?.stock || 0);
}
```

- [ ] **Step 3: `ProductCard.jsx`**
  - `const variants = product.variants || []` and `const isFamily = variants.length > 1`.
  - `familyStock = isFamily ? sum(v.stock) : product.stock`; use it for `getStockTag`/`isOutOfStock`.
  - Price: `isFamily ? priceLabel(min) + " – " + priceLabel(max)` (reuse `priceLabel`; strip its "Rs. " prefix on the second value).
  - Add button: when `isFamily`, use `useNavigate()` and navigate to `/product/${product.slug}` instead of `onAddToCart`; label/title "Choose options". Keep `onAddToCart(product)` for plain products.
  - Show a small `{variants.length} variations` line.

- [ ] **Step 4: `ProductDetail.jsx`**
  - `const variants = product.variants || []`; state `selectedSku` defaulting to the primary variant's sku (or `null`).
  - `const activeVariant = variants.find(v => v.sku === selectedSku) || null`; `activePrice = activeVariant?.price ?? product.price`; `activeStock = activeVariant?.stock ?? product.stock`; `activeSku = activeVariant?.sku ?? product.sku`.
  - Render a chip row above Quantity when `variants.length > 1`; each chip shows `label` and is disabled when its stock is 0; selection resets `quantity` to 1 when it exceeds stock.
  - Price/stock/low-stock badges and JSON-LD use `activePrice`/`activeStock`.
  - Add to cart: `handleAddToCart(product, quantity, activeVariant ? {sku, label} : null)`.
  - `handleWhatsAppOrder` message: for a variant add a line `Variation: ${activeVariant.label} (SKU ${activeVariant.sku})` and use `activePrice`; for plain products the message stays exactly as today.
  - Keep the single main image; no per-variant image.

- [ ] **Step 5: `Cart.jsx`**
  - Import `lineKey`, `itemUnitPrice`, `itemStock`.
  - `total` uses `itemUnitPrice(item) * qty`.
  - Each row keyed by `lineKey(item)`; remove/quantity callbacks pass the key.
  - Show `item.variantLabel` under the name when present (`Variation: 7"`).
  - Stock badges use `itemStock(item, products)`.
  - Checkout message: `Name (Variation) (Qty: n) - Rs. total [SKU x]`; plain items keep today's exact `Name (Qty: n) - Rs. total` line.

- [ ] **Step 6: Build check** — `npm run build` → success (no syntax/JSX errors).

---

### Task 6: Local preview builder + owner verification

**Files:**
- Create: `scripts/import/build-preview.mjs`
- Generate: `src/data/preview-products.json` (overwrite; keep a copy at `src/data/preview-products.orig.json` first)
- Modify: `package.json` (add script only)

**Interfaces:**
- Consumes: `products.normalized.json`, `cloudinary-images.json`, `variant-groups.json`, `planMerge`.
- Produces: `preview-products.json` — array of API-shaped objects: `{_id, id, name, slug, price, stock, category, sku, variants, mainImage, thumbnails: [], description, createdAt}`. Slug = `slugifyName(name, sku)` same rule as the importer (`<slug(name)>-<sku>`); children omitted; unmerged products pass through unchanged.

- [ ] **Step 1: Write `build-preview.mjs`** — apply `planMerge` in memory; for each product (merged parents + non-members) emit the API shape; copy `mainImage` from the Cloudinary manifest; sort parents by family position then the rest by sku. Add `"variants:preview": "node scripts/import/build-preview.mjs"` to `package.json`.

- [ ] **Step 2: Generate and count**

Run: `npm run variants:preview`
Expected: writes the file; prints `products: <N>` with N ≈ rows − merged children (between ~900 and ~1150). Verify the Zerox family is absent from the file or present unmerged per the groups flags.

- [ ] **Step 3: Start the dev server**

Run: `npm run dev` (background) and open the printed URL.
Expected: catalogue loads from the preview file (no API errors), merged families show one card each.

- [ ] **Step 4: Walk the owner checklist from the spec** — merged card → one image + chips; two variants into the cart → correct lines/total; old child URL → parent; excluded families still separate. Record results for the owner.

- [ ] **Step 5: Stop and hand over** — report the preview path, the included-family count, the Zerox question, and explicitly state that **nothing has been written to Turso or Cloudinary** and **nothing is committed**.

---

## Self-Review Notes

- Spec coverage: data model → Task 3; detection/review file → Tasks 1–2; merge tooling → Task 3; API → Task 4; storefront/WhatsApp → Task 5; local verification → Task 6; rollback → Task 3 (`--unmerge`); purge staging → Task 3 (`--purge`).
- Deliberately dropped from the spec's wording: per-variant images (owner asked for one image) and any new category.
- Numeric estimates in Task 2 come from the read-only recon and may shift slightly once the detector is hardened.
