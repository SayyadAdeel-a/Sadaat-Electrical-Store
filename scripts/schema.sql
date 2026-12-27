-- Sadaat Electrical Store — Turso (libSQL/SQLite) schema
-- Applied by scripts/setup-db.mjs (safe to run anytime).

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  main_image TEXT,
  thumbnails TEXT NOT NULL DEFAULT '[]',
  description TEXT,
  sku TEXT,
  -- Parent rows carry the family's variations; children are hidden, not deleted.
  variants TEXT NOT NULL DEFAULT '[]',
  is_variant_child INTEGER NOT NULL DEFAULT 0,
  merged_into_sku TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_created ON products (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_price ON products (price);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku ON products (sku);
CREATE INDEX IF NOT EXISTS idx_products_variant_child ON products (is_variant_child);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_content (
  page TEXT PRIMARY KEY,
  data TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ad_content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  locations TEXT NOT NULL DEFAULT '["all"]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
