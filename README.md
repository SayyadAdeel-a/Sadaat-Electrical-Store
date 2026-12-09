# Sadaat Electrical Store

E-commerce storefront for electrical products. Customers browse products, build a cart,
and place orders via WhatsApp. Admins manage products/categories from a small admin panel.

## Backend (simple, Vercel-only)

There is **one** backend: Vercel serverless functions in [`api/`](api/), backed by
**Turso** (libSQL/SQLite, `@libsql/client`) and Cloudinary for images.
No separate server to run in production.

| File | Purpose |
|---|---|
| `api/products.js` | Products + categories: list (search/sort/pagination), get by id/slug, admin create/update/delete |
| `api/auth.js` | Admin login, token refresh, logout, current user (JWT, 15-min access + 7-day refresh) |
| `api/upload/sign.js` | Signed Cloudinary upload URL for admin image uploads |
| `api/health.js` | Uptime ping (`{ ok: true }`) |
| `api/_lib/` | Shared Turso client, JWT verify, login rate limiting |
| `scripts/schema.sql` | Tables: `products`, `categories`, `users` |
| `scripts/migrate-from-mongo.mjs` | One-time MongoDB → Turso import (slugs + admin passwords preserved) |

Production behaviour is configured entirely by environment variables in the
Vercel project dashboard (Settings → Environment Variables):

- `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

Database setup / one-time migration from the old MongoDB database:

```bash
# .env needs TURSO_DATABASE_URL, TURSO_AUTH_TOKEN (Turso dashboard -> Create Token)
# and MONGODB_URI (Atlas connection string, import only)
npm run db:setup    # create tables only
npm run db:migrate  # create tables + import products/categories/users
```

## Local development

```bash
npm install
cp .env.example .env   # set VITE_WHATSAPP_NUMBER, optionally VITE_API_URL

npx vercel dev         # serves frontend + api/ functions on http://localhost:3000
```

Or develop the frontend only with `npm run dev` (Vite proxies `/api` to
`localhost:3000`, see `vite.config.js`) — the API calls then need `vercel dev`
running alongside. The serverless functions read the same env vars listed above,
so put them in `.env` locally too.

## Frontend

- React 19 + React Router 7 + Vite, Tailwind CSS 4 (`src/index.css`, `@theme`)
- Pages: Home, All Products, Product Detail, Cart, Favorites, About, Contact
- Admin: `/admin/login`, `/admin/dashboard` (product & category CRUD + image upload)
- Orders go to WhatsApp (`VITE_WHATSAPP_NUMBER`); there is no payment/order database

```bash
npm run dev      # frontend dev server
npm run build    # production build to dist/
npm run lint     # ESLint
```

## Project structure

```
api/          Vercel serverless backend (products, auth, upload, health)
public/       Static images and logos
src/
  components/ Navigation, Footer, ProductCard, AdminHeader, AdPopup, ...
  lib/        api.js (API client + token refresh), images.js (Cloudinary URLs)
  pages/      Home, AllProducts, ProductDetail, Cart, Favorites, About, Contact,
              AdminLogin, AdminDashboard
```

Deployment: push to `main` — Vercel builds the frontend and deploys `api/` automatically.
