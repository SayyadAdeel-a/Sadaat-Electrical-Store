import { getDb } from './_lib/db.js';
import { verifyToken } from './_lib/auth.js';

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    + '-' + Date.now().toString(36);
}

function parseThumbnails(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseVariants(raw) {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cleanVariants(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((v) => v && v.sku && v.label)
    .map((v) => ({
      sku: String(v.sku),
      label: String(v.label),
      price: Number(v.price) || 0,
      stock: Number.isInteger(Number(v.stock)) && Number(v.stock) >= 0 ? Number(v.stock) : 0,
      primary: Boolean(v.primary),
    }));
}

// Images live in Cloudinary. Turso stores only the link, never the photo data.
// A data URL or a local path is dropped so photo bytes can never land in Turso.
const CLOUDINARY_URL = /^https:\/\/res\.cloudinary\.com\//;
function cloudImageUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  return CLOUDINARY_URL.test(url) ? url : null;
}
function cloudThumbnails(list) {
  if (!Array.isArray(list)) return [];
  return list.map(cloudImageUrl).filter(Boolean).slice(0, 5);
}

// Row -> API shape (keeps _id for backward compatibility with the frontend)
export function toProduct(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    price: Number(row.price),
    stock: Number(row.stock || 0),
    category: row.category,
    mainImage: row.main_image || undefined,
    thumbnails: parseThumbnails(row.thumbnails),
    description: row.description || undefined,
    sku: row.sku || undefined,
    variants: parseVariants(row.variants),
    isVariantChild: Boolean(row.is_variant_child),
    mergedInto: row.merged_into_sku || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toCategory(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    icon: row.icon || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function escapeLike(term) {
  return term.replace(/[\\%_]/g, (ch) => '\\' + ch);
}

function parseId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

const SORTS = {
  'price-low': 'price ASC',
  'price-high': 'price DESC',
  'name': 'name ASC',
};

export default async function handler(req, res) {
  try {
    const db = getDb();

    // Admin: GET /api/products?admin=true[&page=1&limit=50&search=...&category=...&sort=...]
    // Filtered and paginated server-side so the dashboard can manage the whole catalogue.
    if (req.method === 'GET' && req.query?.admin === 'true') {
      const user = verifyToken(req);
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const { search, category, sort } = req.query;
      const conditions = [];
      const args = [];
      if (category && category !== 'all') {
        conditions.push('category = ?');
        args.push(String(category));
      }
      if (search) {
        const pattern = '%' + escapeLike(String(search)) + '%';
        conditions.push(
          "(name LIKE ? ESCAPE '\\' OR sku LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\')",
        );
        args.push(pattern, pattern, pattern);
      }
      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
      const orderBy = SORTS[sort] || 'created_at DESC, id DESC';

      const summaryRes = await db.execute(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN is_variant_child = 0 AND stock = 0 THEN 1 ELSE 0 END) AS out_of_stock,
           SUM(CASE WHEN is_variant_child = 0 AND stock > 0 AND stock <= 5 THEN 1 ELSE 0 END) AS low_stock
         FROM products`,
      );
      const summary = {
        total: Number(summaryRes.rows[0]?.total || 0),
        outOfStock: Number(summaryRes.rows[0]?.out_of_stock || 0),
        lowStock: Number(summaryRes.rows[0]?.low_stock || 0),
      };

      const limit = parseInt(req.query.limit);
      if (limit > 0) {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const lim = Math.min(100, limit);
        const [productsRes, countRes] = await Promise.all([
          db.execute({
            sql: `SELECT * FROM products ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
            args: [...args, lim, (page - 1) * lim],
          }),
          db.execute({ sql: `SELECT COUNT(*) AS total FROM products ${where}`, args }),
        ]);
        const total = Number(countRes.rows[0]?.total || 0);
        return res.json({
          products: productsRes.rows.map(toProduct),
          total,
          page,
          totalPages: Math.max(1, Math.ceil(total / lim)),
          limit: lim,
          summary,
        });
      }
      const productsRes = await db.execute({
        sql: `SELECT * FROM products ${where} ORDER BY ${orderBy}`,
        args,
      });
      const products = productsRes.rows.map(toProduct);
      return res.json({ products, total: products.length, summary });
    }

    // Public: GET /api/products?id=xxx or ?slug=xxx - single product
    if (req.method === 'GET' && (req.query?.id || req.query?.slug)) {
      let result;
      if (req.query.id) {
        const pid = parseId(req.query.id);
        if (!pid) return res.status(404).json({ error: 'Not found' });
        result = await db.execute({ sql: 'SELECT * FROM products WHERE id = ?', args: [pid] });
      } else {
        result = await db.execute({ sql: 'SELECT * FROM products WHERE slug = ?', args: [req.query.slug] });
      }
      let row = result.rows[0];
      // A hidden child's old URL/link resolves to its parent family.
      if (row?.is_variant_child && row.merged_into_sku) {
        const parent = await db.execute({
          sql: 'SELECT * FROM products WHERE sku = ?',
          args: [row.merged_into_sku],
        });
        if (parent.rows[0]) row = parent.rows[0];
      }
      const product = toProduct(row);
      if (!product) return res.status(404).json({ error: 'Not found' });
      res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=600');
      return res.json(product);
    }

    // Public: GET /api/products?page=1&limit=12&category=lighting&search=gold&sort=latest
    if (req.method === 'GET' && !req.query?.categories) {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
      const { category, search, sort } = req.query;

      // Variant children are hidden; their family parent represents them.
      const conditions = ['is_variant_child = 0'];
      const args = [];
      if (category && category !== 'all') {
        conditions.push('category = ?');
        args.push(category);
      }
      if (search) {
        const pattern = '%' + escapeLike(String(search)) + '%';
        conditions.push(
          "(name LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR variants LIKE ? ESCAPE '\\')",
        );
        args.push(pattern, pattern, pattern);
      }
      const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
      const orderBy = SORTS[sort] || 'created_at DESC, id DESC';

      const [productsRes, countRes] = await Promise.all([
        db.execute({
          sql: `SELECT * FROM products ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
          args: [...args, limit, (page - 1) * limit],
        }),
        db.execute({ sql: `SELECT COUNT(*) AS total FROM products ${where}`, args }),
      ]);
      const total = Number(countRes.rows[0]?.total || 0);

      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      return res.json({
        products: productsRes.rows.map(toProduct),
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      });
    }

    // Public: GET /api/products?categories=true - all categories
    if (req.method === 'GET' && req.query?.categories === 'true') {
      const categoriesRes = await db.execute('SELECT * FROM categories ORDER BY created_at ASC, id ASC');
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      return res.json(categoriesRes.rows.map(toCategory));
    }

    // Admin: POST /api/products?backfill-slugs=true - assign slugs to products missing them
    if (req.method === 'POST' && req.query?.['backfill-slugs'] === 'true') {
      const user = verifyToken(req);
      if (!user) return res.status(401).json({ error: 'Unauthorized' });
      const missing = await db.execute("SELECT id, name FROM products WHERE slug IS NULL OR slug = ''");
      let count = 0;
      for (const row of missing.rows) {
        await db.execute({
          sql: 'UPDATE products SET slug = ? WHERE id = ?',
          args: [slugify(row.name) + '-' + row.id, row.id],
        });
        count++;
      }
      return res.json({ success: true, updated: count });
    }

    // Admin operations
    const user = verifyToken(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    // Admin: POST /api/products?admin=true&bulk=true with { csv } to insert many products at once.
    // Each row needs name, price and category. Stock, description, mainImage and thumbnails are optional.
    if (req.method === 'POST' && req.query?.bulk === 'true') {
      const csvText = String((req.body && req.body.csv) || '').replace(/\uFEFF/, '');
      const rows = csvText.split(/\r?\n/).filter((line) => line.trim() !== '');

      if (rows.length < 2) {
        return res.status(400).json({ error: 'The CSV needs a header row and at least one product.' });
      }

      const header = rows[0].split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase());
      const column = {};
      header.forEach((name, i) => { column[name] = i; });

      const col = (cells, key) => (column[key] === undefined ? '' : (cells[column[key]] || '').trim());
      const clean = (value) => {
        const v = String(value || '').trim();
        return v.length > 1 && v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1).replace(/""/g, '"') : v;
      };

      const parseCsvLine = (line) => {
        const cells = [];
        let cell = "";
        let quoted = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (quoted) {
            if (ch === '"') {
              if (line[i + 1] === '"') { cell += '"'; i++; }
              else quoted = false;
            } else cell += ch;
          } else if (ch === '"') {
            quoted = true;
          } else if (ch === ',') {
            cells.push(cell);
            cell = "";
          } else cell += ch;
        }
        cells.push(cell);
        return cells;
      };

      const products = [];
      const errors = [];

      rows.slice(1).forEach((line, i) => {
        const cells = parseCsvLine(line);
        const name = clean(col(cells, 'name'));
        const priceRaw = clean(col(cells, 'price')).replace(/\s/g, '').replace(/,/g, '').replace(/^Rs\.?\s*/i, '');
        const category = (clean(col(cells, 'category')) || 'lighting').toLowerCase();
        const stockRaw = clean(col(cells, 'stock'));

        if (!name) { errors.push('Line ' + (i + 2) + ': name is empty.'); return; }
        if (!/^\d+(\.\d+)?$/.test(priceRaw) || Number(priceRaw) < 0) { errors.push('Line ' + (i + 2) + ': price must be a positive number.'); return; }
        if (stockRaw !== '' && !/^\d+$/.test(stockRaw)) { errors.push('Line ' + (i + 2) + ': stock must be a whole number.'); return; }

        const thumbRaw = clean(col(cells, 'thumbnails'));
        products.push({
          name: name,
          slug: slugify(name),
          price: Number(priceRaw),
          stock: stockRaw ? Number(stockRaw) : 0,
          category: category,
          description: clean(col(cells, 'description')) || null,
          mainImage: cloudImageUrl(clean(col(cells, 'mainimage'))),
          thumbnails: thumbRaw ? thumbRaw.split(';').map((u) => cloudImageUrl(clean(u))).filter(Boolean) : [],
        });
      });

      if (errors.length) {
        return res.status(400).json({ error: 'CSV has errors: ' + errors.slice(0, 10).join(' | ') });
      }
      if (!products.length) return res.status(400).json({ error: 'The CSV has no products.' });

      const created = [];
      const failures = [];
      for (const product of products) {
        try {
          const inserted = await db.execute({
            sql: 'INSERT INTO products (name, slug, price, stock, category, main_image, thumbnails, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            args: [product.name, product.slug, product.price, product.stock, product.category, product.mainImage, JSON.stringify(product.thumbnails), product.description],
          });
          const row = await db.execute({ sql: 'SELECT * FROM products WHERE id = ?', args: [Number(inserted.lastInsertRowid)] });
          created.push(toProduct(row.rows[0]));
        } catch (err) {
          failures.push(product.name + ': ' + err.message);
        }
      }

      return res.status(created.length ? 201 : 500).json({
        success: created.length > 0,
        created: created.length,
        failed: failures.length,
        products: created,
        errors: failures.slice(0, 10),
      });
    }

    if (req.method === 'POST' && !req.query?.categories) {
      const { name, price, stock, category } = req.body || {};
      if (!name || typeof name !== 'string' || price == null || isNaN(Number(price)) || !category) {
        return res.status(400).json({ error: 'name, price and category are required' });
      }
      const slug = req.body.slug || slugify(name);
      const stockValue = Number.isInteger(Number(stock)) && Number(stock) >= 0 ? Number(stock) : 0;
      const inserted = await db.execute({
        sql: `INSERT INTO products (name, slug, price, stock, category, sku, main_image, thumbnails, description)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          name,
          slug,
          Number(price),
          stockValue,
          category,
          req.body.sku ? String(req.body.sku).trim() : null,
          cloudImageUrl(req.body.mainImage),
          JSON.stringify(cloudThumbnails(req.body.thumbnails)),
          req.body.description || null,
        ],
      });
      const created = await db.execute({
        sql: 'SELECT * FROM products WHERE id = ?',
        args: [Number(inserted.lastInsertRowid)],
      });
      return res.status(201).json(toProduct(created.rows[0]));
    }

    if (req.method === 'POST' && req.query?.categories === 'true') {
      const { name, slug } = req.body || {};
      if (!name || !slug) {
        return res.status(400).json({ error: 'name and slug are required' });
      }
      const inserted = await db.execute({
        sql: 'INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)',
        args: [name, slug, req.body.icon || null],
      });
      const created = await db.execute({
        sql: 'SELECT * FROM categories WHERE id = ?',
        args: [Number(inserted.lastInsertRowid)],
      });
      return res.status(201).json(toCategory(created.rows[0]));
    }

    if (req.method === 'PUT' && !req.query?.categories) {
      const { id, ...data } = req.body;
      const pid = parseId(id);
      if (!pid) return res.status(404).json({ error: 'Not found' });
      const existing = await db.execute({ sql: 'SELECT id FROM products WHERE id = ?', args: [pid] });
      if (!existing.rows.length) return res.status(404).json({ error: 'Not found' });

      const fields = [];
      const args = [];
      const set = (col, val) => { fields.push(col + ' = ?'); args.push(val); };
      if (data.name !== undefined) set('name', data.name);
      if (data.slug !== undefined) set('slug', data.slug);
      if (data.price !== undefined) set('price', Number(data.price));
      if (data.stock !== undefined) set('stock', Number.isInteger(Number(data.stock)) && Number(data.stock) >= 0 ? Number(data.stock) : 0);
      if (data.category !== undefined) set('category', data.category);
      if (data.mainImage !== undefined) set('main_image', cloudImageUrl(data.mainImage));
      if (data.description !== undefined) set('description', data.description || null);
      if (data.thumbnails !== undefined) set('thumbnails', JSON.stringify(cloudThumbnails(data.thumbnails)));
      if (data.sku !== undefined) set('sku', data.sku || null);
      if (data.variants !== undefined) set('variants', JSON.stringify(cleanVariants(data.variants)));
      fields.push('updated_at = CURRENT_TIMESTAMP');
      args.push(pid);

      await db.execute({ sql: `UPDATE products SET ${fields.join(', ')} WHERE id = ?`, args });
      const updated = await db.execute({ sql: 'SELECT * FROM products WHERE id = ?', args: [pid] });
      return res.json(toProduct(updated.rows[0]));
    }

    if (req.method === 'PUT' && req.query?.categories === 'true') {
      const { id, ...data } = req.body;
      const cid = parseId(id);
      if (!cid) return res.status(404).json({ error: 'Not found' });
      const existing = await db.execute({ sql: 'SELECT id FROM categories WHERE id = ?', args: [cid] });
      if (!existing.rows.length) return res.status(404).json({ error: 'Not found' });

      const fields = [];
      const args = [];
      const set = (col, val) => { fields.push(col + ' = ?'); args.push(val); };
      if (data.name !== undefined) set('name', data.name);
      if (data.slug !== undefined) set('slug', data.slug);
      if (data.icon !== undefined) set('icon', data.icon || null);
      fields.push('updated_at = CURRENT_TIMESTAMP');
      args.push(cid);

      await db.execute({ sql: `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, args });
      const updated = await db.execute({ sql: 'SELECT * FROM categories WHERE id = ?', args: [cid] });
      return res.json(toCategory(updated.rows[0]));
    }

    if (req.method === 'DELETE' && !req.query?.categories) {
      const pid = parseId(req.body.id) || 0;
      // Deleting a family parent must not orphan its hidden children.
      const target = await db.execute({ sql: 'SELECT sku FROM products WHERE id = ?', args: [pid] });
      const targetSku = target.rows[0]?.sku;
      if (targetSku) {
        await db.execute({
          sql: `UPDATE products SET is_variant_child = 0, merged_into_sku = NULL,
                  updated_at = CURRENT_TIMESTAMP WHERE merged_into_sku = ?`,
          args: [targetSku],
        });
      }
      await db.execute({ sql: 'DELETE FROM products WHERE id = ?', args: [pid] });
      return res.json({ success: true });
    }

    if (req.method === 'DELETE' && req.query?.categories === 'true') {
      await db.execute({ sql: 'DELETE FROM categories WHERE id = ?', args: [parseId(req.body.id) || 0] });
      return res.json({ success: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    if (String(err.message || '').includes('UNIQUE')) {
      return res.status(409).json({ error: 'Slug already exists' });
    }
    return res.status(500).json({ error: err.message });
  }
}
