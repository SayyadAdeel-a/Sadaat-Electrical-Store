import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { fetchProducts, fetchCategories } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { usePageMeta } from "../lib/seo";
import { absoluteUrl } from "../lib/store";
import { getCategoryContent, categoryLabel } from "../lib/categoryContent";
import { ASSETS } from "../lib/assets";

const ITEMS_PER_PAGE = 12;
const SEARCH_DEBOUNCE_MS = 300;

const fallbackCategories = [
  { name: "All Products", slug: "all", image: ASSETS.hero },
];

export default function AllProducts({ handleAddToCart, toggleFavorite, favorites }) {
  // The URL is the single source for the filters, so a shared link opens the same list.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "all";
  const searchTerm = searchParams.get("search") || "";
  const sortBy = searchParams.get("sort") || "latest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [categories, setCategories] = useState(fallbackCategories);
  const [searchInput, setSearchInput] = useState(searchTerm);

  const queryKey = `${page}|${selectedCategory}|${searchTerm}|${sortBy}`;
  const [result, setResult] = useState({ key: "", products: [], total: 0, totalPages: 1 });
  const loading = result.key !== queryKey;
  const { products, total, totalPages } = result;

  useEffect(() => {
    fetchCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories([...fallbackCategories, ...data]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (searchInput === searchTerm) return undefined;
    const id = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      next.delete("page");
      if (searchInput) next.set("search", searchInput);
      else next.delete("search");
      setSearchParams(next);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [searchInput, searchTerm, searchParams, setSearchParams]);

  useEffect(() => {
    let alive = true;
    fetchProducts({
      page,
      limit: ITEMS_PER_PAGE,
      category: selectedCategory,
      search: searchTerm,
      sort: sortBy,
    })
      .then((data) => {
        if (!alive) return;
        setResult({
          key: queryKey,
          products: (data.products || []).map(p => ({ ...p, id: p._id })),
          total: data.total || 0,
          totalPages: data.totalPages || 1,
        });
      })
      .catch((err) => {
        if (!alive) return;
        console.error("Error loading products:", err);
        setResult({ key: queryKey, products: [], total: 0, totalPages: 1 });
      });
    return () => { alive = false; };
  }, [queryKey, page, searchTerm, selectedCategory, sortBy]);

  const handleFilterChange = (updates) => {
    if (updates.search !== undefined) setSearchInput(updates.search);
    const next = new URLSearchParams(searchParams);
    next.delete("page");
    Object.entries(updates).forEach(([key, value]) => {
      const drop = value === undefined || value === null || value === "" || value === "all" || (key === "sort" && value === "latest");
      if (drop) next.delete(key);
      else next.set(key, String(value));
    });
    setSearchParams(next);
  };

  // href versions of the filter/page URL logic, so category pills and
  // pagination are real crawlable <a href> links while producing exactly the
  // same query string as the JS handlers.
  const buildHref = (updates) => {
    const next = new URLSearchParams(searchParams);
    next.delete("page");
    Object.entries(updates).forEach(([key, value]) => {
      const drop = value === undefined || value === null || value === "" || value === "all" || (key === "sort" && value === "latest");
      if (drop) next.delete(key);
      else next.set(key, String(value));
    });
    const qs = next.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  const pageHref = (newPage) => {
    const next = new URLSearchParams(searchParams);
    if (newPage <= 1) next.delete("page");
    else next.set("page", String(newPage));
    const qs = next.toString();
    return `/products${qs ? `?${qs}` : ""}`;
  };

  const currentCategory = categories.find(c => c.slug === selectedCategory) || categories[0];

  // Indexability policy: the clean category/self URL is indexable; search,
  // deep pages and non-default sorts are de-indexed and consolidated to the
  // clean category URL. Crawlable Links still let crawlers discover the
  // products on those listings; noindex,follow keeps link equity flowing to
  // the product pages without indexing faceted variants.
  const isSearch = Boolean(searchTerm);
  const isDefaultSort = !sortBy || sortBy === "latest";
  const isFaceted = isSearch || page > 1 || !isDefaultSort;
  const canonicalPath = selectedCategory === "all"
    ? "/products"
    : `/products?category=${encodeURIComponent(selectedCategory)}`;
  const canonical = absoluteUrl(canonicalPath);
  const robots = isFaceted ? "noindex, follow" : "index, follow";
  const content = selectedCategory !== "all" ? getCategoryContent(selectedCategory) : null;
  const showContent = Boolean(content) && !isSearch && page === 1 && isDefaultSort;

  const breadcrumbNode = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Products", item: absoluteUrl("/products") },
      ...(selectedCategory !== "all"
        ? [{ "@type": "ListItem", position: 3, name: categoryLabel(selectedCategory), item: canonical }]
        : []),
    ],
  };

  const faqNode = showContent && content?.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: content.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  usePageMeta({
    title: selectedCategory === "all" ? "All products" : `${currentCategory.name} products`,
    description: content?.metaDescription || `Shop ${selectedCategory === "all" ? "lighting, switches, wiring, fans and home appliances" : currentCategory.name.toLowerCase()} at Sadaat Electrical Store in Saidu Sharif. See the list below.`,
    canonical,
    robots,
    jsonLd: [breadcrumbNode, faqNode].filter(Boolean),
  });

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="min-h-screen" style={{backgroundColor: '#F4F6FA'}}>
      {/* Hero Header */}
      <section className="relative py-8 lg:py-10 overflow-hidden" style={{backgroundColor: '#08182E'}}>
        <div className="absolute inset-0 opacity-30">
          <img src={currentCategory.image} alt="" width={1600} height={600} fetchPriority="high" decoding="async" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{background: 'linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.74) 100%)'}} />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
          <h1 className="text-2xl lg:text-3xl font-semibold text-white mb-1 sm:mb-2">
            {selectedCategory === 'all' ? 'All Products' : currentCategory.name}
          </h1>
          <p className="text-xs sm:text-base text-mist">
            {total} {total === 1 ? "product" : "products"} available
          </p>
        </div>
      </section>

      {/* Search & Sort Bar */}
      <section className="py-3 sm:py-6" style={{backgroundColor: '#F7F9FC'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-center justify-between">
            {/* Search: progressive-enhancement GET form. With JS the live
                debounce handles navigation; without JS it submits to /products. */}
            <form action="/products" method="get" onSubmit={(e) => e.preventDefault()} data-mcp-action="search" data-mcp-description="Product search form" className="relative flex-1 max-w-md w-full">
              {selectedCategory !== "all" && (
                <input type="hidden" name="category" value={selectedCategory} />
              )}
              <input
                id="product-search" name="search" autoComplete="off" spellCheck={false}
                aria-label="Search products" inputMode="search"
                type="search"
                placeholder="Search products…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full px-3.5 py-2 pr-10 sm:px-5 sm:py-2.5 lg:py-3 sm:pr-12 bg-white border rounded-lg text-sm focus-visible:ring-2 focus-visible:ring-[#B26A00] focus:border-transparent"
                style={{borderColor: '#DCE3EE'}}
              />
              <svg aria-hidden="true" className="absolute right-3.5 sm:right-4 top-3 sm:top-3.5 w-4 h-4" style={{color: '#8695A5'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </form>

            {/* Sort */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <label htmlFor="product-sort" className="text-xs font-medium shrink-0" style={{color: '#4B5563'}}>Sort by:</label>
              <select id="product-sort" name="sort"
                value={sortBy}
                onChange={(e) => handleFilterChange({ sort: e.target.value })}
                className="flex-1 md:flex-none px-3 py-2 sm:px-4 sm:py-2.5 lg:py-3 bg-white border rounded-lg text-sm focus-visible:ring-2 focus-visible:ring-[#B26A00]"
                style={{borderColor: '#DCE3EE'}}
              >
                <option value="latest">Latest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pills (scrollable on mobile) */}
      <section className="py-2.5 sm:py-4" style={{backgroundColor: '#ffffff', borderBottom: '1px solid #DCE3EE'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={buildHref({ category: cat.slug })}
                aria-pressed={selectedCategory === cat.slug}
                className="step press shrink-0 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-9 sm:min-h-11 flex items-center"
                style={selectedCategory === cat.slug
                  ? {backgroundColor: '#0E2647', color: '#ffffff'}
                  : {backgroundColor: '#F7F9FC', color: '#4B5563', border: '1px solid #DCE3EE'}}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-xl p-2.5 sm:p-4 bg-white" style={{ border: "1px solid #DCE3EE" }}>
                  <div className="skeleton rounded-lg mb-3 aspect-square sm:aspect-auto" style={{ aspectRatio: "4 / 3" }} />
                  <div className="skeleton h-3 w-14 rounded mb-2" />
                  <div className="skeleton h-4 w-full rounded mb-2" />
                  <div className="skeleton h-4 w-16 rounded" />
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div data-reveal className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={() => handleAddToCart(product)}
                    isFavorite={favorites?.some(f => f.id === product.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav aria-label="Product pages" className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-6 pt-6 sm:mt-8 sm:pt-8" style={{borderTop: '1px solid #DCE3EE'}}>
                  {page === 1 ? (
                    <span aria-disabled="true" className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg opacity-30 cursor-not-allowed" style={{borderColor: '#DCE3EE'}}>
                      <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </span>
                  ) : (
                    <Link to={pageHref(page - 1)} aria-label="Previous page" onClick={scrollToTop} className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-ink transition-colors" style={{borderColor: '#DCE3EE'}}>
                      <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </Link>
                  )}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    const active = page === pageNum;
                    return (
                      <Link
                        key={pageNum}
                        to={pageHref(pageNum)}
                        aria-label={`Page ${pageNum}`}
                        aria-current={active ? "page" : undefined}
                        onClick={scrollToTop}
                        className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-sm font-medium rounded-lg"
                        style={active
                          ? {backgroundColor: '#0E2647', color: '#ffffff'}
                          : {border: '1px solid #DCE3EE', color: '#4B5563'}}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                  {page === totalPages ? (
                    <span aria-disabled="true" className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg opacity-30 cursor-not-allowed" style={{borderColor: '#DCE3EE'}}>
                      <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  ) : (
                    <Link to={pageHref(page + 1)} aria-label="Next page" onClick={scrollToTop} className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-ink transition-colors" style={{borderColor: '#DCE3EE'}}>
                      <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  )}
                </nav>
              )}

              <p className="text-center text-xs mt-4" style={{color: '#4B5563'}}>
                Page {page} of {totalPages}
              </p>
            </>
          ) : (
            <div className="text-center py-8">
              <svg aria-hidden="true" className="w-16 h-16 mx-auto mb-4" style={{color: '#DCE3EE'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="text-lg font-medium mb-2" style={{color: '#4B5563'}}>No products match your filters</p>
                <p className="text-sm mb-5" style={{color: '#4B5563'}}>Try a different search or category.</p>
              <button
                onClick={() => handleFilterChange({ category: "all", search: "" })}
                className="step press px-5 sm:px-6 py-2 sm:py-3 text-[13px] sm:text-sm font-semibold rounded-lg min-h-9 sm:min-h-11"
                style={{backgroundColor: '#0E2647', color: '#ffffff'}}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Track B: unique category intro, answer-ready FAQs and internal hubs.
          Only rendered on the clean, indexable category landing (no search,
          page 1, default sort); faceted/paginated URLs are noindex+canonical. */}
      {showContent && content && (
        <section className="py-8 lg:py-12" style={{ backgroundColor: '#ffffff', borderTop: '1px solid #DCE3EE' }}>
          <div className="max-w-4xl mx-auto px-4 lg:px-6">
            <h2 className="text-xl lg:text-2xl font-semibold mb-3" style={{ color: '#0E2647' }}>{content.heading}</h2>
            <p className="text-sm lg:text-base leading-relaxed mb-4" style={{ color: '#4B5563' }}>{content.intro}</p>
            {content.highlights?.length ? (
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mb-6">
                {content.highlights.map((h) => (
                  <li key={h} className="flex gap-2 text-sm leading-relaxed" style={{ color: '#4B5563' }}>
                    <span aria-hidden="true" style={{ color: '#0E2647' }}>•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {content.faqs?.length ? (
              <div className="space-y-3 mb-6">
                <h3 className="text-lg font-semibold" style={{ color: '#0E2647' }}>Frequently asked questions</h3>
                {content.faqs.map((f) => (
                  <details key={f.q} className="p-4 rounded-xl" style={{ backgroundColor: '#F7F9FC', border: '1px solid #DCE3EE' }}>
                    <summary className="text-sm font-semibold cursor-pointer" style={{ color: '#0E2647' }}>{f.q}</summary>
                    <p className="text-sm leading-relaxed mt-2" style={{ color: '#4B5563' }}>{f.a}</p>
                  </details>
                ))}
              </div>
            ) : null}
            {content.related?.length ? (
              <nav aria-label="Related categories" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm pt-4" style={{ borderTop: '1px solid #EEF2F8' }}>
                <span className="font-semibold" style={{ color: '#0E2647' }}>Related categories:</span>
                {content.related.map((slug, i) => (
                  <span key={slug} className="inline-flex items-center gap-2">
                    {i > 0 && <span aria-hidden="true" style={{ color: '#8695A5' }}>·</span>}
                    <Link to={`/products?category=${encodeURIComponent(slug)}`} className="font-medium hover:underline" style={{ color: '#0E2647' }}>
                      {categoryLabel(slug)}
                    </Link>
                  </span>
                ))}
              </nav>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
