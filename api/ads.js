import { getDb } from './_lib/db.js';
import { verifyToken } from './_lib/auth.js';

const CLOUDINARY_URL = /^https:\/\/(www\.)?res\.cloudinary\.com\//;

// Default popups: the three ad images, shown on every page, all the time.
const DEFAULT_IMAGES = [
  'https://res.cloudinary.com/ihy8bmgv/image/upload/f_auto/q_auto/v1796992757/sadaat-electrical-store/ads/summer_sale_poster.webp',
  'https://res.cloudinary.com/ihy8bmgv/image/upload/f_auto/q_auto/v1796992756/sadaat-electrical-store/ads/summer_electrical_poster.webp',
  'https://res.cloudinary.com/ihy8bmgv/image/upload/f_auto/q_auto/v1796992755/sadaat-electrical-store/ads/sadaat_electrical_summer_poster.webp',
];

function parseLocations(raw) {
  if (!raw) return ['all'];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['all'];
  } catch {
    return ['all'];
  }
}

// Create the table on first run (safe if the schema was already applied).
async function ensureTable(db) {
  const res = await db.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='ad_content'"
  );
  if (res.rows.length === 0) {
    await db.execute(`CREATE TABLE ad_content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      locations TEXT NOT NULL DEFAULT '["all"]',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);
  }
}

function isCloudinary(url) {
  return typeof url === 'string' && CLOUDINARY_URL.test(url);
}

export default async function handler(req, res) {
  try {
    const db = getDb();
    await ensureTable(db);

    // Public: GET /api/ads -> all popup definitions.
    if (req.method === 'GET') {
      const rows = await db.execute('SELECT id, image, start_time, end_time, locations FROM ad_content ORDER BY id');
      if (rows.rows.length === 0) {
        // First run: seed the three existing ad images.
        const defaults = DEFAULT_IMAGES.map((image, i) => ({
          id: i + 1,
          image,
          startTime: null,
          endTime: null,
          locations: ['all'],
        }));
        return res.json({ ads: defaults });
      }
      const ads = rows.rows.map((r) => ({
        id: r.id,
        image: r.image,
        startTime: r.start_time || null,
        endTime: r.end_time || null,
        locations: parseLocations(r.locations),
      }));
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      return res.json({ ads });
    }

    // Admin only below.
    const user = verifyToken(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    // Admin: PUT /api/ads?id=...  (update) or POST /api/ads (create).
    if (req.method === 'PUT' || req.method === 'POST') {
      const id = req.query?.id ? parseInt(req.query.id, 10) : null;
      const body = req.body || {};
      let image = body.image;
      if (!isCloudinary(image)) {
        return res.status(400).json({ error: 'Only Cloudinary image links can be saved.' });
      }
      let startTime = body.startTime || null;
      let endTime = body.endTime || null;
      if (startTime && Number.isNaN(Date.parse(startTime))) return res.status(400).json({ error: 'Invalid start time.' });
      if (endTime && Number.isNaN(Date.parse(endTime))) return res.status(400).json({ error: 'Invalid end time.' });
      if (startTime && endTime && new Date(startTime) > new Date(endTime)) {
        return res.status(400).json({ error: 'Start time must be before end time.' });
      }
      let locations = body.locations;
      if (!Array.isArray(locations) || locations.length === 0) locations = ['all'];
      for (const loc of locations) {
        if (!['all', 'home', 'about', 'contact', 'products', 'cart', 'favorites'].includes(loc)) {
          return res.status(400).json({ error: 'Unknown location.' });
        }
      }

      if (id) {
        await db.execute({
          sql: 'UPDATE ad_content SET image = ?, start_time = ?, end_time = ?, locations = ? WHERE id = ?',
          args: [image, startTime, endTime, JSON.stringify(locations), id],
        });
        let rows = await db.execute('SELECT id, image, start_time, end_time, locations FROM ad_content WHERE id = ?', [id]);
        if (rows.rows.length === 0) {
          // First save of a default popup: insert it with its id.
          await db.execute({
            sql: 'INSERT INTO ad_content (id, image, start_time, end_time, locations) VALUES (?, ?, ?, ?, ?)',
            args: [id, image, startTime, endTime, JSON.stringify(locations)],
          });
          rows = await db.execute('SELECT id, image, start_time, end_time, locations FROM ad_content WHERE id = ?', [id]);
        }
        const r = rows.rows[0];
        return res.json({ id: r.id, image: r.image, startTime: r.start_time || null, endTime: r.end_time || null, locations: parseLocations(r.locations) });
      }

      await db.execute({
        sql: 'INSERT INTO ad_content (image, start_time, end_time, locations) VALUES (?, ?, ?, ?)',
        args: [image, startTime, endTime, JSON.stringify(locations)],
      });
      const rows = await db.execute('SELECT id, image, start_time, end_time, locations FROM ad_content ORDER BY id DESC LIMIT 1');
      const r = rows.rows[0];
      return res.json({ id: r.id, image: r.image, startTime: r.start_time || null, endTime: r.end_time || null, locations: parseLocations(r.locations) });
    }

    // Admin: DELETE /api/ads?id=...
    if (req.method === 'DELETE') {
      const id = req.query?.id ? parseInt(req.query.id, 10) : null;
      if (!id) return res.status(400).json({ error: 'Missing id' });
      await db.execute('DELETE FROM ad_content WHERE id = ?', [id]);
      return res.json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
