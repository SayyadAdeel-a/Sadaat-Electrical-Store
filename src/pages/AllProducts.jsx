import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchProducts, fetchCategories } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { usePageMeta } from "../lib/seo";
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

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    if (newPage <= 1) next.delete("page");
    else next.set("page", String(newPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentCategory = categories.find(c => c.slug === selectedCategory) || categories[0];

  usePageMeta({
    title: selectedCategory === "all" ? "All products" : `${currentCategory.name} products`,
    description: `Shop ${selectedCategory === "all" ? "lighting, switches, wiring, fans and home appliances" : currentCategory.name.toLowerCase()} at Sadaat Electrical Store in Saidu Sharif. See the list below.`,
  });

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
            {/* Search */}
            <div className="relative flex-1 max-w-md w-full">
              <input
                id="product-search" name="search" autoComplete="off" spellCheck={false}
                aria-label="Search products" inputMode="search"
                type="search"
                placeholder="Search products�"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full px-3.5 py-2 pr-10 sm:px-5 sm:py-2.5 lg:py-3 sm:pr-12 bg-white border rounded-lg text-sm focus-visible:ring-2 focus-visible:ring-[#B26A00] focus:border-transparent"
                style={{borderColor: '#DCE3EE'}}
              />
              <svg aria-hidden="true" className="absolute right-3.5 sm:right-4 top-3 sm:top-3.5 w-4 h-4" style={{color: '#8695A5'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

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
              <button type="button"
                key={cat.slug}
                aria-pressed={selectedCategory === cat.slug}
                onClick={() => handleFilterChange({ category: cat.slug })}
                className="step press shrink-0 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-9 sm:min-h-11 flex items-center"
                style={selectedCategory === cat.slug
                  ? {backgroundColor: '#0E2647', color: '#ffffff'}
                  : {backgroundColor: '#F7F9FC', color: '#4B5563', border: '1px solid #DCE3EE'}}
              >
                {cat.name}
              </button>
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
                  <button type="button" aria-label="Previous page"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    style={{borderColor: '#DCE3EE'}}
                  >
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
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
                    return (
                      <button type="button"
                        key={pageNum}
                        aria-label={`Page ${pageNum}`}
                        aria-current={page === pageNum ? "page" : undefined}
                        onClick={() => handlePageChange(pageNum)}
                        className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-sm font-medium rounded-lg"
                        style={page === pageNum ? 
                          {backgroundColor: '#0E2647', color: '#ffffff'} : 
                          {border: '1px solid #DCE3EE', color: '#4B5563'}
                        }
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button type="button" aria-label="Next page"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="step press w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    style={{borderColor: '#DCE3EE'}}
                  >
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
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
    </div>
  );
}
