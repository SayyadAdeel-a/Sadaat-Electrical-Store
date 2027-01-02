/* global process, Buffer */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// Dev-only catalogue. The serverless API in api/ needs `vercel dev` and a Turso
// database, so the preview reads a local list instead. Production is not changed.
function localCatalogue() {
  const file = new URL('./src/data/preview-products.json', import.meta.url)

  const load = () => {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      return []
    }
  }

  const send = (res, status, body) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify(body))
  }

  return {
    name: 'local-catalogue',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Real database configured (.env): let the serverless API answer.
        if (process.env.TURSO_DATABASE_URL) return next()
        const url = new URL(req.url, 'http://local')
        if (url.pathname !== '/api/products' || req.method !== 'GET') return next()

        let items = load()

        if (url.searchParams.get('slug')) {
          const slug = url.searchParams.get('slug')
          let found = items.find((p) => p.slug === slug)
          // A merged child's old URL resolves to its family parent.
          if (found && found.isVariantChild) {
            found = items.find((p) => p.sku === found.mergedInto) || found
          }
          return found ? send(res, 200, found) : send(res, 404, { error: 'Product not found' })
        }

        // Hidden variant children never appear in listings or category counts.
        items = items.filter((p) => !p.isVariantChild)

        if (url.searchParams.get('categories') === 'true') {
          const seen = new Map()
          items.forEach((p) => {
            if (!seen.has(p.category)) {
              seen.set(p.category, {
                _id: p.category,
                id: p.category,
                slug: p.category,
                name: p.category.charAt(0).toUpperCase() + p.category.slice(1),
              })
            }
          })
          return send(res, 200, [...seen.values()])
        }

        const category = url.searchParams.get('category')
        const search = (url.searchParams.get('search') || '').trim().toLowerCase()
        const sort = url.searchParams.get('sort') || 'latest'
        const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
        const limit = Math.max(1, Number(url.searchParams.get('limit')) || 12)

        if (category && category !== 'all') items = items.filter((p) => p.category === category)
        if (search) {
          items = items.filter(
            (p) =>
              p.name.toLowerCase().includes(search) ||
              p.category.toLowerCase().includes(search) ||
              (p.description || '').toLowerCase().includes(search) ||
              (Array.isArray(p.variants) && p.variants.some(
                (v) => String(v.label || '').toLowerCase().includes(search)
              ))
          )
        }

        const priceOf = (p) => {
          const prices = (Array.isArray(p.variants) ? p.variants : [])
            .map((v) => Number(v.price))
            .filter(Number.isFinite)
          return prices.length ? Math.min(...prices) : Number(p.price) || 0
        }
        const sorters = {
          'price-low': (a, b) => priceOf(a) - priceOf(b),
          'price-high': (a, b) => priceOf(b) - priceOf(a),
          name: (a, b) => a.name.localeCompare(b.name),
          latest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
        }
        items = [...items].sort(sorters[sort] || sorters.latest)

        const total = items.length
        const totalPages = Math.max(1, Math.ceil(total / limit))
        const start = (page - 1) * limit

        return send(res, 200, {
          products: items.slice(start, start + limit),
          total,
          totalPages,
          page,
        })
      })
    },
  }
}

// Serve the Vercel handlers in api/ from the Vite dev server so admin login
// and CRUD work locally without installing the Vercel CLI.
function localApi() {
  const root = process.cwd()
  const routes = {
    '/api/auth': 'api/auth.js',
    '/api/products': 'api/products.js',
    '/api/content': 'api/content.js',
    '/api/ads': 'api/ads.js',
    '/api/health': 'api/health.js',
    '/api/upload/sign': 'api/upload/sign.js',
  }

  const readBody = (req) => new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })

  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://local')
        const file = routes[url.pathname]
        if (!file) return next()

        try {
          const raw = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : ''
          let body = {}
          if (raw) {
            const type = String(req.headers['content-type'] || '')
            if (type.includes('application/json')) {
              try { body = JSON.parse(raw) } catch { body = {} }
            } else {
              body = raw
            }
          }
          req.query = Object.fromEntries(url.searchParams.entries())
          req.body = body
          req.cookies = Object.fromEntries(
            String(req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter(([k]) => k).map(([k, ...v]) => [k, v.join('=')])
          )

          let statusCode = 200
          let sent = false
          const send = (payload) => {
            if (sent) return
            sent = true
            res.statusCode = statusCode
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify(payload))
          }
          res.status = (code) => { statusCode = code; return res }
          res.json = (payload) => { send(payload); return res }
          res.send = (payload) => { send(payload); return res }

          const mod = await import(pathToFileURL(path.join(root, file)).href + `?t=${Date.now()}`)
          await mod.default(req, res)
          if (!sent) send({})
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: err.message || 'Server error' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (value && process.env[key] === undefined) process.env[key] = value
  }

  return {
    plugins: [react(), localCatalogue(), localApi()],
    build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
    chunkSizeWarningLimit: 300,
    cssMinify: true,
    sourcemap: false,
      minify: 'esbuild',
    },
  }
})
