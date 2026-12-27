// Resumable Cloudinary uploader for product images.
//
// Reads scripts/import/products.normalized.json (produced by prepare_import.py),
// uploads every referenced images/*.jpg to:
//     sadaat-electrical-store/products/<file-stem>
// and records imagePath -> secure_url in:
//     scripts/import/cloudinary-images.json
//
// SAFE BY DEFAULT: with no flags it is a DRY RUN — local file checks only,
// no network, no writes. `--apply` performs the upload (requires CLOUDINARY_*
// env, normally via `node --env-file=.env`). Re-runnable: files already in the
// manifest (or already on Cloudinary with the same public_id) are skipped.
//
//   node scripts/import/upload-product-images.mjs            # plan only
//   node --env-file=.env scripts/import/upload-product-images.mjs --apply

import { v2 as cloudinary } from "cloudinary";
import {
  readFileSync, writeFileSync, existsSync, statSync, mkdirSync,
} from "node:fs";
import { join, dirname, resolve, basename, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..", "..");
const IMPORT_DIR = join(ROOT, "scripts", "import");
const NORM_PATH = join(IMPORT_DIR, "products.normalized.json");
const MANIFEST_PATH = join(IMPORT_DIR, "cloudinary-images.json");
const FOLDER = "sadaat-electrical-store/products";
const APPLY = process.argv.includes("--apply");

function loadJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch { return fallback; }
}

function atomicWriteJson(path, obj) {
  const tmp = path + ".tmp";
  writeFileSync(tmp, JSON.stringify(obj, null, 2));
  writeFileSync(path, JSON.stringify(obj, null, 2));
  try { writeFileSync(tmp, ""); } catch { /* ignore */ }
}

async function main() {
  if (!existsSync(NORM_PATH)) {
    console.error("Missing", NORM_PATH, "— run prepare_import.py first.");
    process.exit(1);
  }
  const norm = JSON.parse(readFileSync(NORM_PATH, "utf8"));
  const products = Array.isArray(norm.products) ? norm.products : [];

  const imagePaths = [...new Set(products.map((p) => p.imagePath).filter(Boolean))].sort();
  const manifest = loadJson(MANIFEST_PATH, {});

  let onDisk = 0, missing = 0, already = 0, bytes = 0;
  const missingList = [];
  for (const rel of imagePaths) {
    const local = join(ROOT, rel);
    if (!existsSync(local)) { missing++; missingList.push(rel); continue; }
    onDisk++;
    bytes += statSync(local).size;
    if (manifest[rel]) already++;
  }
  const toUpload = imagePaths.length - already - missing;

  console.log("Mode:", APPLY ? "APPLY (will upload to Cloudinary)" : "DRY RUN (no network, no writes)");
  console.log("Unique image paths:", imagePaths.length);
  console.log("  present on disk:", onDisk, `(${(bytes / 1024 / 1024).toFixed(1)} MB total)`);
  console.log("  missing on disk:", missing);
  if (missingList.length) console.log("   ", missingList.slice(0, 10).join("\n    "));
  console.log("  already in manifest:", already);
  console.log("  to upload:", toUpload);
  console.log("Cloudinary folder:", FOLDER);

  if (!APPLY) {
    console.log("\nDRY RUN complete. No upload performed.");
    console.log("After approval, run with --apply to upload (resumable).");
    return;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.error("CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET not set (use --env-file=.env). Aborting.");
    process.exit(1);
  }
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });

  // Remote public_ids already uploaded (mirrors scripts/upload-assets-to-cloudinary.mjs).
  const existing = new Set();
  try {
    let cursor;
    do {
      const res = await cloudinary.api.resources({
        type: "upload", max_results: 100, ...(cursor ? { next_cursor: cursor } : {}),
      });
      for (const r of res.resources) existing.add(r.public_id);
      cursor = res.next_cursor;
    } while (cursor);
    console.log("Cloudinary resources already in account:", existing.size);
  } catch (e) {
    console.warn("Could not list remote resources (continuing with manifest only):",
      String(e?.message || e).slice(0, 200));
  }

  mkdirSync(IMPORT_DIR, { recursive: true });
  let uploaded = 0, skipped = 0, failed = 0;
  const failures = [];

  for (let i = 0; i < imagePaths.length; i++) {
    const rel = imagePaths[i];
    if (manifest[rel]) { skipped++; continue; }
    const local = join(ROOT, rel);
    if (!existsSync(local)) { failed++; failures.push(`${rel}: file missing`); continue; }

    const stem = basename(rel, extname(rel));
    const publicId = `${FOLDER}/${stem}`;
    try {
      let url;
      if (existing.has(publicId)) {
        const info = await cloudinary.api.resource(publicId, { resource_type: "image" });
        url = info.secure_url;
      } else {
        const res = await cloudinary.uploader.upload(local, {
          folder: FOLDER,
          public_id: stem,
          resource_type: "image",
          overwrite: false,
        });
        url = res.secure_url;
        existing.add(publicId);
      }
      manifest[rel] = url;
      uploaded++;
      if (uploaded % 25 === 0) {
        atomicWriteJson(MANIFEST_PATH, manifest);
        console.log(`  ...${uploaded} uploaded (${i + 1}/${imagePaths.length})`);
      }
    } catch (e) {
      failed++;
      const msg = String(e?.message || e).slice(0, 200);
      failures.push(`${rel}: ${msg}`);
      console.error("FAIL", rel, msg);
    }
  }

  atomicWriteJson(MANIFEST_PATH, manifest);
  console.log(`\nDONE uploaded=${uploaded} skipped=${skipped} failed=${failed} manifest=${Object.keys(manifest).length}`);
  if (failures.length) {
    writeFileSync(join(IMPORT_DIR, "upload-failures.txt"), failures.join("\n"));
    console.log("Failures written to scripts/import/upload-failures.txt");
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error("Fatal:", String(e?.message || e).slice(0, 300));
  process.exit(1);
});
