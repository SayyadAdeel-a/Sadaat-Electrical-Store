# Variant merge — one product per family, one image, selectable variations

Date: 2026-12-27
Status: design for approval
Chosen approach: **Option 1 — reversible merge** (user picked "1")

## Why

The import created one product per supplier SKU. The same physical product ends up
listed several times — e.g. the Zerox tile disc is sold as "Zerox 4\"", "Zerox 7\""
and "Zerox 7\" Tile disc", each with its own photo and its own product page. The
store should show **one product** per family, with a size/colour/rating choice, and
**one photo of the actual product**. Duplicate photos should eventually be deleted,
but nothing that is hard to undo is done until the owner has clicked through the
merged catalogue.

The import subset shows the scale: of 1294 rows, about 200 can be merged with high
confidence and another ~180 are likely families that need a human check.

## Goals

- One storefront entry per family; variations selectable on the product page.
- Each merged product keeps exactly one image (the representative photo).
- Cart, stock checks and WhatsApp order messages carry the chosen variation and its SKU.
- Reversible: duplicate rows are **hidden, not deleted**; extra Cloudinary images stay
  in storage until a separate, explicitly approved purge.
- Verified locally first (`npm run dev`) against the real merged catalogue, with no
  Turso writes until the owner approves.

## Non-goals

- No new categories. Variants inherit the parent's category (the six existing
  categories stay: switches, accessories, appliances, wiring, lighting, fans).
- No rewriting of the existing importer; the merge is a separate, additive pass.
- No hard deletion of product rows in this change.
- No image deletion in this change (purge is planned and reviewed, not executed).
- No commit / push.

## Anti-goals

- Wrong merges that hide a genuinely distinct product (e.g. two 7" Zerox discs with
  different prices, switch-gang series, generic "wire").
- Auto-merging families whose members share only a generic word.
- Silently dropping stock or price information from the storefront.

## Current state (verified)

- DB `products`: `id, slug, name, price, stock, category, main_image, thumbnails,
  description, created_at, updated_at` + `sku` added by the importer with a unique
  index. No variant model.
- `api/products.js` `toProduct()` exposes neither `sku` nor any variant data; the
  public list returns every row; `PUT` only writes supplied columns.
- Frontend maps API products into `{id, name, slug, price, stock, category,
  mainImage, thumbnails, description, createdAt}` (drops `sku`), cart lines are keyed
  by `product.id`, and both the product page and cart build WhatsApp messages from
  name + price only.
- `npm run dev` serves `src/data/preview-products.json` through the dev-only
  `localCatalogue()` plugin in `vite.config.js` — the perfect no-DB verification path.
- Read-only recon (`/tmp/variant-recon.cjs`) found:
  - **108 high-confidence families** (203 rows absorbed),
  - **66 review families** (180 rows),
  - 0 duplicate image paths — every row has its own Cloudinary image,
  - known over-merge traps: `wire`, `opal`, `ecm`, `pride g`, `smart orbit`,
    `trust megnum`, `10in1` (tokenised as "10 inches").

## Approaches considered

1. **Reversible merge (chosen).** Add `variants` JSON + `is_variant_child` +
   `merged_into_sku` to `products`; the primary row becomes the parent with one image
   and a variants array; duplicate rows are hidden from public queries. Purge is a
   later, explicit step.
   - Cheap, fits the existing JSON-text column convention, fully undoable with
     `--unmerge`, no data loss.
   - Trade-off: hidden rows and their images remain in the DB/Cloudinary until purged.
2. **Hard merge (rejected).** Delete duplicate rows and Cloudinary images immediately.
   - Smaller catalogue, but irreversible, risky before owner review, and would need
     Cloudinary cleanup credentials plus orphan auditing.
3. **Separate variant table (rejected).** A `product_variants` table with FK.
   - Cleaner relational model, but the codebase already stores structured data as
     JSON text (`thumbnails`, `page_content.data`, `ad_content.locations`), and this
     feature does not need per-variant queries. Extra joins and migration surface for
     no benefit.

## Data model

Idempotent migration (mirrors the importer's `ALTER TABLE` pattern), applied by the
merge script and added to `scripts/schema.sql` + `scripts/setup-db.mjs` for fresh
installs:

```sql
ALTER TABLE products ADD COLUMN variants TEXT NOT NULL DEFAULT '[]';
ALTER TABLE products ADD COLUMN is_variant_child INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN merged_into_sku TEXT;
CREATE INDEX IF NOT EXISTS idx_products_variant_child ON products(is_variant_child);
```

`variants` lives on the **parent** row and includes every member of the family,
including the parent's own SKU:

```json
[
  { "sku": "332", "label": "4\"",  "price": 900,  "stock": 1, "primary": false },
  { "sku": "334", "label": "7\"",  "price": 750,  "stock": 4, "primary": true  }
]
```

- The parent row keeps its own real SKU and its own price/stock. That variant is
  marked `primary` and its label/price/stock mirror the row, so the existing product
  page continues to work before any variant is selected.
- Parent `main_image` is the representative photo; parent `thumbnails` becomes `'[]'`
  for merged families so exactly one image shows.
- Children keep **all** their original columns untouched. Only
  `is_variant_child = 1` and `merged_into_sku = <parent sku>` change — that is what
  makes unmerge lossless.
- The parent's previous name/image/thumbnails are saved to
  `scripts/import/variant-merge-backup.json` before the first apply, so unmerge can
  restore them.

## Detection and review file

`scripts/import/detect-variant-groups.mjs` (hardened version of the `/tmp` recon;
read-only on the DB, writes one JSON file):

- Inputs: `scripts/import/products.normalized.json` (+ `cloudinary-images.json`
  for image URLs).
- Normalises size/rating tokens (inch, `"`, mm, cm, m, ft, gauge, yard, in, mah, ah,
  amp, w, volt, kv, kw, hz, hp, va, a), fractions, colour phrases and colour words
  (reusing the 14-colour list from `scripts/import/prepare_import.py`).
- Groups within the same `categorySlug` by strict signature first, then loose
  signature; computes a confidence and a diff reason per family.
- Writes **`scripts/import/variant-groups.json`**, editable by hand:

```json
{
  "generatedAt": "...",
  "families": [
    {
      "key": "accessories|hilti-bit",
      "baseName": "Hilti Bit",
      "categorySlug": "accessories",
      "confidence": "high",
      "include": true,
      "parentSku": "1122",
      "members": [ { "sku": "1122", "label": "6mm", "price": 350, "stock": 4 } ],
      "note": ""
    }
  ],
  "excluded": [ { "key": "accessories|wire", "reason": "generic base name" } ]
}
```

- Default `include` rules (conservative first pass):
  - **include**: high-confidence families of 2–8 members, base name at least 3
    chars, not on the generic-base ban list, no mangled token, no price/name conflict.
  - **exclude**: `wire`, `opal`, `ecm`, `pride g`, `smart orbit`, `trust megnum`,
    switch-gang series (1+1, 2+2, 10in1…), families over 8 members, and anything
    with conflicting duplicate labels.
  - The owner can flip any `include` flag in the file; the merge script obeys it and
    re-validates (every member must still exist, parent must be a member, labels
    unique within a family).

## Merge tooling

`scripts/import/merge-variants.mjs` — dry-run by default, idempotent:

- `--dry-run` (default): prints families, parent choice, labels, and what would change.
- `--apply`: runs the migration, writes the backup file (first time only), sets each
  parent's `name` (family base name), `variants`, `main_image`, `thumbnails = '[]'`,
  and marks children hidden. Every write is guarded and logged; progress printed.
- `--unmerge`: restores parent name/image/thumbnails from the backup and clears
  `is_variant_child` / `merged_into_sku` for its children. Children's own columns need
  no restore.
- `--purge`: writes `scripts/import/variant-purge-plan.json` listing the Cloudinary
  URLs and row ids that would be removed. **It does not delete anything** in this
  change; actual deletion is a separate follow-up after the owner approves the plan.

Parent choice (deterministic): prefer the member with a valid Cloudinary image and
the shortest name; tie-break lowest row id. Label generation: strip the family base
from each member name; if nothing meaningful remains, use the full member name.

## API changes (`api/products.js`)

- `toProduct()` additionally returns `sku` and parsed `variants` (array; `[]` when
  absent) — public responses.
- Public list and category counts add `WHERE is_variant_child = 0` (so hidden rows
  disappear from listings and totals; no other filter changes).
- Search also matches the `variants` JSON (`name LIKE ? OR description LIKE ? OR
  variants LIKE ?`), so "Zerox 7" still finds the "Zerox Tile Disc" family.
- Single product by `id` or `slug`: if the row is a hidden child, resolve through
  `merged_into_sku` to the parent and return the parent (old links keep working).
- Admin `?admin=true` keeps returning every row (children included) and exposes
  `isVariantChild` / `mergedInto` so the admin list can label them.
- `PUT`: preserves `variants` when not supplied (existing behaviour of only setting
  provided columns already guarantees this once the column exists); accepts
  `variants` if sent, validated as an array of `{sku,label,price,stock}`.
- `DELETE` of a parent: first restores its children to visible
  (`is_variant_child = 0`, `merged_into_sku = NULL`) so no product is orphaned by an
  admin delete. Deleting a child simply removes that one row.
- No change to POST/bulk upload in this pass.

## Storefront changes

- `src/App.jsx`: keep `sku` and `variants` in the mapped product; add a stable cart
  line key `${product.id}:${variantSku || ""}`. `handleAddToCart` stores
  `variantSku`, `variantLabel` and the variant price when a variation is passed;
  `removeFromCart` / `updateCartQuantity` operate on the line key. Existing cart
  items without a variant keep working (key falls back to the id).
- `ProductCard.jsx`: for a family, show the price range ("Rs. 750 – 900") and a
  "N variations" hint; the add button navigates to the product page instead of
  quick-adding (choosing a variant is required). Stock/out-of-stock state is computed
  across all variants (a family is only "Out of Stock" when every variant is 0).
- `ProductDetail.jsx`: a variant selector (buttons/chips labelled `4"`, `7"`, `20A`,
  colour names…). Selecting one updates price, stock, SKU and the Add-to-cart /
  WhatsApp payload. The image stays the single family image.
- WhatsApp messages:
  - product page: `*Name* — Variation: 7" (SKU 334)  Rs. 750 x 2 = Rs. 1500`.
  - cart: `Name (7") (Qty: 2) - Rs. 1500 [SKU 334]`.
- `Cart.jsx`: one line per product + variant; stock lookup uses the variant's stock;
  totals use the variant price.
- No change to routes.

## Local verification (no DB writes)

`scripts/import/build-preview.mjs` reads `products.normalized.json`,
`cloudinary-images.json` and `variant-groups.json`, applies the merge **in memory**,
and writes `src/data/preview-products.json` in API shape (parent products only, with
`variants`). `npm run dev` then shows the merged catalogue on the real code path, with
no Turso or Cloudinary change.

Verification checklist for the owner:

1. `npm run dev` → Home/AllProducts show ~200 fewer duplicate cards.
2. Open a merged family (e.g. a Hilti bit family, a capacitor family) — one image,
   variation chips, price/stock changes with the selection.
3. Add two different variations to the cart; quantities, totals and the WhatsApp
   message show the right variant and SKU.
4. Open an old child URL (a hidden slug) — it resolves to the parent.
5. Confirm excluded families (wire, switch series) still appear as separate products.

Only after this does the owner decide whether to `--apply` against Turso, and later
whether to approve the purge.

## Rollback

- Before Turso apply: delete/regenerate the preview file; nothing else changed.
- After apply: `merge-variants.mjs --unmerge --apply` restores names/images and
  unhides every child. The backup file plus untouched child columns make this exact.

## Open question for the owner (does not block the build)

- **Zerox tile disc.** The detector pairs SKU 332 ("Zerox 4\"", Rs 900) with SKU 334
  ("Zerox 7\"", Rs 750) but leaves SKU 335 ("Zerox 7\" Tile disc", Rs 1600) apart.
  Those two 7" entries with different prices cannot both be silently folded in.
  Proposed default: create the family "Zerox Tile Disc" with 4" (332, Rs 900) and 7"
  (335, Rs 1600), and keep 334 separate until the owner confirms whether 334 and 335
  are the same disc. The family ships with `include: true` only if the owner confirms.

## My calls (check these while reading)

- No new categories; variants inherit the parent's category.
- One image per family; `thumbnails` emptied for merged parents.
- Conservative auto-merge set; excluded generic/series families stay separate.
- Parent = shortest-named member with a valid Cloudinary image.
- Card quick-add for a family goes to the detail page rather than guessing a variant.
- Admin delete of a parent restores its children to visible instead of orphaning them.
- Local preview first; Turso apply only after the owner's click-through; purge only
  after an explicit second approval. No commit or push.

## Files touched

- New: `scripts/import/detect-variant-groups.mjs`, `scripts/import/merge-variants.mjs`,
  `scripts/import/build-preview.mjs`, `scripts/import/variant-groups.json` (generated),
  `scripts/import/variant-merge-backup.json` (generated on apply),
  `scripts/import/variant-purge-plan.json` (generated by `--purge`),
  `docs/superpowers/specs/2026-12-27-variant-merge-design.md`.
- Edited: `scripts/schema.sql`, `scripts/setup-db.mjs`, `api/products.js`,
  `src/App.jsx`, `src/components/ProductCard.jsx`, `src/pages/ProductDetail.jsx`,
  `src/pages/Cart.jsx`, `src/data/preview-products.json` (regenerated).
