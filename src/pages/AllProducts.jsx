import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { fetchProducts, fetchCategories } from "../lib/api";
import ProductCard from "../components/ProductCard";

const ITEMS_PER_PAGE = 12;
const SEARCH_DEBOUNCE_MS = 300;

const fallbackCategories = [
  { name: "All Products", slug: "all", image: "/images/split_screen_hero.webp" },
];

export default function AllProducts({ handleAddToCart, toggleFavorite, favorites }) {
  const location = useLocation();
  const debounceRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(fallbackCategories);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("latest");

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
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchTerm(searchInput);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchInput]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get("category");
    const search = params.get("search");
    const p = params.get("page");
    if (cat) setSelectedCategory(cat);
    if (search) { setSearchInput(search); setSearchTerm(search); }
    if (p) setPage(parseInt(p) || 1);
  }, [location]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchProducts({
        page,
        limit: ITEMS_PER_PAGE,
        category: selectedCategory,
        search: searchTerm,
        sort: sortBy,
      });
      setProducts((data.products || []).map(p => ({ ...p, id: p._id })));
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Error loading products:", err);
    }
    setLoading(false);
  }, [page, selectedCategory, searchTerm, sortBy]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleFilterChange = (updates) => {
    setPage(1);
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'category') setSelectedCategory(value);
      if (key === 'search') setSearchTerm(value);
      if (key === 'sort') setSortBy(value);
    });
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentCategory = categories.find(c => c.slug === selectedCategory) || categories[0];

  return (
    <div className="min-h-screen" style={{backgroundColor: '#ffffff'}}>
      {/* Hero Header */}
      <section className="relative py-4 sm:py-6 lg:py-8 overflow-hidden" style={{background: 'linear-gradient(135deg, #0A0A0A 0%, #111827 100%)'}}>
        <div className="absolute inset-0 opacity-30">
          <img src={currentCategory.image} alt="" loading="lazy" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-black/40" />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6">
          <span className="inline-block px-2.5 py-0.5 sm:px-4 sm:py-1.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full mb-2 sm:mb-4" style={{backgroundColor: 'rgba(0,102,179,0.2)', color: '#4da6ff'}}>
            Collection
          </span>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-semibold text-white mb-1 sm:mb-2">
            {selectedCategory === 'all' ? 'All Products' : currentCategory.name}
          </h1>
          <p className="text-xs sm:text-base text-gray-400">
            {total} {total === 1 ? "product" : "products"} available
          </p>
        </div>
      </section>

      {/* Search & Sort Bar */}
      <section className="py-3 sm:py-6" style={{backgroundColor: '#f8fafc'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md w-full">
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full px-3.5 py-2 pr-10 sm:px-5 sm:py-2.5 lg:py-3 sm:pr-12 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                style={{borderColor: '#e5e7eb'}}
              />
              <svg className="absolute right-3.5 sm:right-4 top-3 sm:top-3.5 w-4 h-4" style={{color: '#9ca3af'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-xs font-medium shrink-0" style={{color: '#6b7280'}}>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => handleFilterChange({ sort: e.target.value })}
                className="flex-1 md:flex-none px-3 py-2 sm:px-4 sm:py-2.5 lg:py-3 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{borderColor: '#e5e7eb'}}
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
      <section className="py-2.5 sm:py-4" style={{backgroundColor: '#ffffff', borderBottom: '1px solid #e5e7eb'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0">
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => handleFilterChange({ category: cat.slug })}
                className="shrink-0 px-3 py-1 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase transition-colors min-h-[34px] sm:min-h-[44px] flex items-center"
                style={selectedCategory === cat.slug
                  ? {backgroundColor: '#0066B3', color: '#ffffff'}
                  : {backgroundColor: '#f8fafc', color: '#374151', border: '1px solid #e5e7eb'}}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-4 sm:py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="w-10 h-10 border-3 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm mt-4" style={{color: '#6b7280'}}>Loading products...</p>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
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
                <div className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-6 pt-6 sm:mt-8 sm:pt-8" style={{borderTop: '1px solid #e5e7eb'}}>
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    style={{borderColor: '#e5e7eb'}}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className="w-8 h-8 sm:w-11 sm:h-11 text-xs sm:text-sm font-medium rounded-lg transition-all"
                        style={page === pageNum ? 
                          {backgroundColor: '#0066B3', color: '#ffffff'} : 
                          {border: '1px solid #e5e7eb', color: '#374151'}
                        }
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                    className="w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center text-xs sm:text-sm font-medium border rounded-lg hover:border-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    style={{borderColor: '#e5e7eb'}}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}

              <p className="text-center text-xs mt-4" style={{color: '#9ca3af'}}>
                Page {page} of {totalPages}
              </p>
            </>
          ) : (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto mb-4" style={{color: '#d1d5db'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="text-lg font-medium mb-2" style={{color: '#374151'}}>No products found</p>
              <p className="text-sm mb-6" style={{color: '#6b7280'}}>Try adjusting your search or filter criteria</p>
              <button
                onClick={() => handleFilterChange({ category: "all", search: "" })}
                className="px-6 py-3 text-sm font-semibold rounded-lg transition-all"
                style={{backgroundColor: '#0066B3', color: '#ffffff'}}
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
