// Upload every public website image to Cloudinary in clean folders:
//   sadaat-electrical-store/logo/      logo + favicon files
//   sadaat-electrical-store/shop/      shop photos
//   sadaat-electrical-store/site/      marketing / section photos (public/images)
//   sadaat-electrical-store/ads/       popup posters (public/ad)
// Safe to re-run: a file that is already on Cloudinary is skipped (same public_id).
// Writes the URL map to scripts/cloudinary-assets.json for the code migration.
import { v2 as cloudinary } from "cloudinary";
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ROOT = "sadaat-electrical-store";
const PUBLIC = join(process.cwd(), "public");

const plan = [
  { from: "sadaat-mark-clean.webp", folder: "logo", name: "mark-clean" },
  { from: "sadaat-wordmark.webp", folder: "logo", name: "wordmark" },
  { from: "sadaat-mark.webp", folder: "logo", name: "mark" },
  { from: "sadaat-logo.webp", folder: "logo", name: "logo" },
  { from: "sadaat-logo-full.webp", folder: "logo", name: "logo-full" },
  { from: "sadaat_favicon_master.png", folder: "logo", name: "favicon-master" },
  { from: "sadaat-favicon-white-bg.png", folder: "logo", name: "favicon-white-bg" },
  { from: "sadaat-electric-store-logo.png", folder: "logo", name: "electric-store-logo" },
  { from: "SADAAT.png", folder: "logo", name: "sadaat" },
  { from: "shop-front.webp", folder: "shop", name: "front" },
  { from: "shop outside front.jpg", folder: "shop", name: "outside-front" },
  { from: "shop-interior-1.webp", folder: "shop", name: "interior-1" },
  { from: "shop-interior-2.webp", folder: "shop", name: "interior-2" },
  { from: "shop interior.jpg", folder: "shop", name: "interior" },
  { from: "shop interior 2.jpg", folder: "shop", name: "interior-2-photo" },
  { from: "shop-fans.webp", folder: "shop", name: "fans-wall" },
  { from: "fans.jpg", folder: "shop", name: "fans" },
  { from: "images/store-map.webp", folder: "shop", name: "store-map" },
];

for (const file of readdirSync(join(PUBLIC, "images")).filter((f) => f !== "store-map.webp").sort()) {
  plan.push({ from: `images/${file}`, folder: "site", name: file.replace(/\.[^.]+$/, "") });
}
for (const file of readdirSync(join(PUBLIC, "ad")).sort()) {
  plan.push({ from: `ad/${file}`, folder: "ads", name: file.replace(/\.[^.]+$/, "") });
}

const existing = new Set();
let cursor;
do {
  const res = await cloudinary.api.resources({ type: "upload", max_results: 100, ...(cursor ? { next_cursor: cursor } : {}) });
  for (const r of res.resources) existing.add(r.public_id);
  cursor = res.next_cursor;
} while (cursor);

const map = {};
let uploaded = 0, skipped = 0;
for (const item of plan) {
  const localPath = join(PUBLIC, item.from);
  if (!existsSync(localPath)) { console.log("MISSING", item.from); continue; }
  const publicId = `${ROOT}/${item.folder}/${item.name}`;
  if (existing.has(publicId)) { skipped++; }
  else {
    const res = await cloudinary.uploader.upload(localPath, {
      folder: `${ROOT}/${item.folder}`,
      public_id: item.name,
      resource_type: "image",
      overwrite: false,
    });
    map[`/${item.from}`] = res.secure_url;
    uploaded++;
    console.log("UP", item.from, "->", res.secure_url);
    continue;
  }
  const res = await cloudinary.api.resource(publicId, { resource_type: "image" });
  map[`/${item.from}`] = res.secure_url;
}
writeFileSync(join(process.cwd(), "scripts", "cloudinary-assets.json"), JSON.stringify(map, null, 2));
console.log(`DONE uploaded=${uploaded} skipped=${skipped} total=${Object.keys(map).length} exts=${plan.map(p => extname(p.from)).filter((v,i,a)=>a.indexOf(v)===i).join(",")}`);
console.log("cloud:", process.env.CLOUDINARY_CLOUD_NAME);
