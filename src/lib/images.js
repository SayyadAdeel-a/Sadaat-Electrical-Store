const CLOUDINARY_REGEX = /^https?:\/\/res\.cloudinary\.com\/.+\/image\/upload\//;

export function optimizeImageUrl(url, options = {}) {
  if (!url || !CLOUDINARY_REGEX.test(url)) return url;

  // Already has format/quality components (f_auto/q_auto in the URL path).
  // Do not rebuild the URL from it.
  if (/\/f_auto\//.test(url) || /\/q_auto\//.test(url)) return url;

  const { width, quality = 'auto', format = 'auto' } = options;

  const parts = url.split('/image/upload/');
  if (parts.length !== 2) return url;

  let transforms = [];
  if (format) transforms.push(`f_${format}`);
  if (quality) transforms.push(`q_${quality}`);
  if (width) transforms.push(`w_${width}`);

  return `${parts[0]}/image/upload/${transforms.join(',')}/${parts[1]}`;
}

export function getOptimizedProductImage(url, size = 400) {
  return optimizeImageUrl(url, { width: size, format: 'auto', quality: 'auto' });
}
// Add the Cloudinary auto format and quality to a delivery URL.
// The URL gets f_auto/q_auto as path components, right after /image/upload/.
export function withAutoOptimize(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.includes('/f_auto/') || url.includes('/q_auto/')) return url;
  if (!url.includes('/image/upload/')) return url;
  return url.replace('/image/upload/', '/image/upload/f_auto/q_auto/', 1);
}
