// All website images live on Cloudinary (not in the repo, not in Turso).
// Folder structure:
//   sadaat-electrical-store/logo/    logo and favicon files
//   sadaat-electrical-store/shop/    shop photos
//   sadaat-electrical-store/site/    marketing and section photos
//   sadaat-electrical-store/ads/     popup posters
//   sadaat-electrical-store/products/ product photos (uploaded from admin)
// Single source: assets.json. Change links there only.
import data from "./assets.json";
export const ASSETS = data.ASSETS;
export const AD_IMAGES = data.AD_IMAGES;
