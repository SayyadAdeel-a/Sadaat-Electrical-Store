import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import fs from 'node:fs'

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

export default defineConfig({
  plugins: [react(), localCatalogue()],
  server: {
    // Local dev: run `npx vercel dev` (port 3000) so /api/* hits the serverless functions in api/
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  },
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
  }
})
