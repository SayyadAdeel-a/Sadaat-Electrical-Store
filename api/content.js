import { getDb } from './_lib/db.js';
import { verifyToken } from './_lib/auth.js';
import { DEFAULT_CONTENT, contentForPage, CONTENT_PAGES } from '../src/lib/defaultContent.js';

const CLOUDINARY_URL = /^https:\/\/(www\.)?res\.cloudinary\.com\//;

function cleanValue(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, 4000);
}

// Keep only Cloudinary image links in image fields. Text fields may hold
// any short text. Non-Cloudinary image values fall back to the default.
function sanitize(page, input) {
  const defaults = DEFAULT_CONTENT[page] || {};
  const out = {};
  if (input && Array.isArray(input._gallery)) {
    out._gallery = input._gallery
      .filter((u) => typeof u === 'string' && CLOUDINARY_URL.test(u))
      .slice(0, 500);
  }
  for (const [key, defVal] of Object.entries(defaults)) {
    const raw = cleanValue(input ? input[key] : undefined);
    if (key.toLowerCase().includes('image')) {
      out[key] = CLOUDINARY_URL.test(raw) ? raw : defVal;
    } else {
      out[key] = raw || defVal;
    }
  }
  return out;
}

function parseBody(req) {
  const body = req.body || {};
  return typeof body === 'string' ? JSON.parse(body || '{}') : body;
}

export default async function handler(req, res) {
  try {
    const db = getDb();
    const page = String(req.query?.page || '').toLowerCase();
    const validPage = CONTENT_PAGES.includes(page) ? page : null;

    // Admin: GET ?media=true  - every marketing image ever saved in the CMS.
    if (req.method === 'GET' && req.query?.media === 'true') {
      const seen = new Set();
      const items = [];
      const add = (url, page, key) => {
        if (!url || typeof url !== 'string') return;
        const id = url;
        if (seen.has(id)) return;
        seen.add(id);
        items.push({ id, url, page, key });
      };
      const rows = await db.execute('SELECT page, data FROM page_content');
      const savedByPage = {};
      for (const row of rows.rows) {
        let parsed = null;
        try { parsed = JSON.parse(row.data); } catch { parsed = null; }
        if (parsed && typeof parsed === 'object') savedByPage[row.page] = parsed;
      }
      for (const p of CONTENT_PAGES) {
        const saved = savedByPage[p] || {};
        const gallery = Array.isArray(saved._gallery) ? saved._gallery : [];
        for (const url of gallery) add(url, p, '_gallery');
        const merged = contentForPage(p, saved);
        for (const [key, val] of Object.entries(merged)) {
          if (key.toLowerCase().includes('image')) add(val, p, key);
        }
      }
      // Add the popup/announcement images (ad_content table).
      try {
        const adRows = await db.execute('SELECT image FROM ad_content');
        for (const r of adRows.rows) add(r.image, 'ads', 'image');
      } catch {
        // ad_content table may not exist yet
      }
      return res.json({ items });
    }


    // Public: GET ?page=home (or no page for all three)
    if (req.method === 'GET') {
      const pagesToRead = validPage ? [validPage] : CONTENT_PAGES;
      const result = { pages: {} };
      for (const p of pagesToRead) {
        let saved = null;
        try {
          const row = await db.execute({ sql: 'SELECT data FROM page_content WHERE page = ?', args: [p] });
          if (row.rows[0]) {
            try { saved = JSON.parse(row.rows[0].data); } catch { saved = null; }
          }
        } catch {
          saved = null;
        }
        result.pages[p] = contentForPage(p, saved);
        result.pages[p].updatedAt = null;
      }
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      return res.json({ pages: result.pages, ...(validPage ? { page: validPage, content: result.pages[validPage] } : {}) });
    }

    // Admin only below: PUT/POST a page, and media library reads.
    const user = verifyToken(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });


    // Admin: POST ?media=true  body { url }  - register an uploaded marketing image
    // so it shows in the library even before it is used on a page.
    if (req.method === 'POST' && req.query?.media === 'true') {
      const body = parseBody(req);
      const url = cleanValue(body.url);
      if (!CLOUDINARY_URL.test(url)) return res.status(400).json({ error: 'Only Cloudinary image links can be saved.' });
      const p = validPage || 'home';
      const row = await db.execute({ sql: 'SELECT data FROM page_content WHERE page = ?', args: [p] });
      let current = {};
      if (row.rows[0]) { try { current = JSON.parse(row.rows[0].data); } catch { current = {}; } }
      const galleryKey = '_gallery';
      const gallery = Array.isArray(current[galleryKey]) ? current[galleryKey] : [];
      if (!gallery.includes(url)) gallery.unshift(url);
      current[galleryKey] = gallery.slice(0, 500);
      await db.execute({
        sql: `INSERT INTO page_content (page, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
              ON CONFLICT(page) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`,
        args: [p, JSON.stringify(current)],
      });
      return res.json({ success: true, url });
    }

    // Admin: PUT ?page=home  body { content: {...} }
    if ((req.method === 'PUT' || req.method === 'POST') && validPage) {
      const body = parseBody(req);
      const incoming = body.content && typeof body.content === 'object' ? body.content : body;
      const clean = sanitize(validPage, incoming || {});
      await db.execute({
        sql: `INSERT INTO page_content (page, data, updated_at)
              VALUES (?, ?, CURRENT_TIMESTAMP)
              ON CONFLICT(page) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`,
        args: [validPage, JSON.stringify(clean)],
      });
      return res.json({ page: validPage, content: clean });
    }


    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
