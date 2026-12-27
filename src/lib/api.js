import { withAutoOptimize } from "./images";
const API_URL = import.meta.env.VITE_API_URL || '/api';

let accessToken = localStorage.getItem('accessToken');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const request = async (path, options = {}, retries = 1) => {
  const headers = { ...options.headers };
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  let res;
  for (let attempt = 0; attempt <= retries; attempt++) {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
    if (res.ok || res.status === 401 || res.status === 404) break;
    if (res.status >= 500 && attempt < retries) await sleep(1000 * (attempt + 1));
  }

  if (res.status === 401 && !path.includes('/auth')) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers['Authorization'] = `Bearer ${accessToken}`;
      res = await fetch(`${API_URL}${path}`, { ...options, headers });
    }
  }

  return res;
};

const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return false;

    const res = await fetch(`${API_URL}/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return false;
    }
    const data = await res.json();
    accessToken = data.accessToken;
    localStorage.setItem('accessToken', data.accessToken);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
    return true;
  } catch {
    return false;
  }
};

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    if (res.ok) throw new Error(`Invalid JSON: ${text.slice(0, 200)}`);
    throw new Error(`Server ${res.status}: ${text.slice(0, 200)}`);
  }
};

// Public API
export const fetchProducts = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.page) query.set('page', params.page);
  if (params.limit) query.set('limit', params.limit);
  if (params.category && params.category !== 'all') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.sort) query.set('sort', params.sort);
  if (params.admin) query.set('admin', 'true');
  const qs = query.toString();
  const res = await request(`/products${qs ? '?' + qs : ''}`);
  return safeJson(res);
};

export const fetchProductById = async (id) => {
  const res = await request(`/products?id=${id}`);
  return safeJson(res);
};

export const fetchProductBySlug = async (slug) => {
  const res = await request(`/products?slug=${slug}`);
  return safeJson(res);
};

export const fetchCategories = async () => {
  const res = await request('/products?categories=true');
  return safeJson(res);
};

// Auth API
export const login = async (email, password) => {
  const res = await request('/auth', {
    method: 'POST',
    body: { email, password },
  });
  const data = await safeJson(res);
  if (res.ok && data.accessToken) {
    accessToken = data.accessToken;
    localStorage.setItem('accessToken', data.accessToken);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
  }
  return data;
};

export const logout = async () => {
  await request('/auth', { method: 'POST', body: { logout: true } });
  accessToken = null;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const getCurrentUser = async () => {
  const res = await request('/auth');
  return safeJson(res);
};

// Admin API - Products
export const createProduct = async (productData) => {
  const res = await request('/products?admin=true', { method: 'POST', body: productData });
  return safeJson(res);
};

export const updateProduct = async (id, productData) => {
  const res = await request('/products?admin=true', { method: 'PUT', body: { id, ...productData } });
  return safeJson(res);
};

export const deleteProduct = async (id) => {
  const res = await request('/products?admin=true', { method: 'DELETE', body: { id } });
  return safeJson(res);
};

// Admin API - Categories
export const createCategory = async (categoryData) => {
  const res = await request('/products?categories=true&admin=true', { method: 'POST', body: categoryData });
  return safeJson(res);
};

export const updateCategory = async (id, categoryData) => {
  const res = await request('/products?categories=true&admin=true', { method: 'PUT', body: { id, ...categoryData } });
  return safeJson(res);
};

export const deleteCategory = async (id) => {
  const res = await request('/products?categories=true&admin=true', { method: 'DELETE', body: { id } });
  return safeJson(res);
};

// Upload a CSV of products (same fields as the Add Product form).
// File columns: name, price, stock, category, description, mainImage, thumbnails.
export const uploadProductsCsv = async (file) => {
  const res = await request('/products?admin=true&bulk=true', { method: 'POST', body: { csv: await file.text() } });
  return safeJson(res);
};

export const uploadImage = async (file, kind = 'products') => {
  // Shrink big phone photos before upload so saves stay fast and small.
  const readyFile = await shrinkImage(file);
  const signRes = await request(`/upload/sign?kind=${encodeURIComponent(kind)}`);
  if (!signRes.ok) {
    const err = await safeJson(signRes);
    throw new Error(err.error || 'Failed to get upload signature');
  }
  const { cloudName, apiKey, signature, timestamp, folder } = await signRes.json();

  const formData = new FormData();
  formData.append('file', readyFile);
  formData.append('cloud_name', cloudName);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  formData.append('folder', folder);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!uploadRes.ok) {
    const text = await uploadRes.text();
    throw new Error('Cloudinary upload failed: ' + text.slice(0, 200));
  }

  const data = await uploadRes.json();
  const url = withAutoOptimize(data.secure_url);
  return { url };
};

// Resize a photo to a max width of 1600px in the browser. Small files pass through.
export const shrinkImage = (file) => new Promise((resolve) => {
  if (!file || !String(file.type || '').startsWith('image/') || file.type === 'image/gif') {
    resolve(file);
    return;
  }
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    URL.revokeObjectURL(url);
    const maxWidth = 1600;
    if (img.width <= maxWidth) { resolve(file); return; }
    const canvas = document.createElement('canvas');
    canvas.width = maxWidth;
    canvas.height = Math.round((img.height * maxWidth) / img.width);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) { resolve(file); return; }
      resolve(new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.85);
  };
  img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
  img.src = url;
});

// Marketing page content (Home, About, Contact) from the CMS.
// Public read: GET /api/content?page=home (or all three pages).
export const fetchPageContent = async (page) => {
  const path = page ? `/content?page=${encodeURIComponent(page)}` : '/content';
  const res = await request(path);
  return safeJson(res);
};

// Admin: save one marketing page.
export const savePageContent = async (page, content) => {
  const res = await request(`/content?page=${encodeURIComponent(page)}`, { method: 'PUT', body: { content } });
  return safeJson(res);
};

// Admin: every marketing image saved in the CMS.
export const fetchMediaLibrary = async () => {
  const res = await request('/content?media=true');
  return safeJson(res);
};

// Admin: register a freshly uploaded marketing image in the library.
export const registerMediaImage = async (url, page = 'home') => {
  const res = await request(`/content?media=true&page=${encodeURIComponent(page)}`, { method: 'POST', body: { url } });
  return safeJson(res);
};

// Popup / announcement ads.
export const fetchAds = async () => {
  const res = await request('/ads');
  return safeJson(res);
};

export const saveAd = async (ad) => {
  const { id, ...payload } = ad;
  if (id) {
    const res = await request(`/ads?id=${id}`, { method: 'PUT', body: payload });
    return safeJson(res);
  }
  const res = await request('/ads', { method: 'POST', body: payload });
  return safeJson(res);
};

export const deleteAd = async (id) => {
  const res = await request(`/ads?id=${id}`, { method: 'DELETE' });
  return safeJson(res);
};
