import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { fetchProducts, fetchCategories } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { usePageMeta } from "../lib/seo";
import { absoluteUrl, STORE } from "../lib/store";
import { getCategoryContent, categoryLabel } from "../lib/categoryContent";
import { track } from "../lib/track";
import { ASSETS } from "../lib/assets";

const ITEMS_PER_PAGE = 12;
const SEARCH_DEBOUNCE_MS = 300;
const CATEGORY_ORDER = ["lighting", "switches", "wiring", "fans", "appliances", "accessories"];

const BLUE = "#0E2647";
const INK = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const WASH = "#F7F9FC";
const GOLD = "#F5A218";
const WHATSAPP = "#15803D";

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
    setSearchInput(searchTerm);
  }, [searchTerm]);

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
          products: (data.products || []).map((p) => ({ ...p, id: p._id })),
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

  // href versions of the filter/page URL logic, so category links and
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

  const orderedCategories = [...categories].sort((a, b) => {
    if (a.slug === "all") return -1;
    if (b.slug === "all") return 1;
    const ai = CATEGORY_ORDER.indexOf(a.slug);
    const bi = CATEGORY_ORDER.indexOf(b.slug);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const currentCategory = categories.find((c) => c.slug === selectedCategory) || categories[0];
  const categoryTitle = selectedCategory === "all" ? "All Products" : categoryLabel(selectedCategory);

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
  const submitSearch = (e) => {
    e.preventDefault();
    handleFilterChange({ search: searchInput.trim() });
  };
  const clearSearch = () => handleFilterChange({ search: "" });

  const rangeStart = total === 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = Math.min(page * ITEMS_PER_PAGE, total);

  const pageNumbers = (() => {
    const count = Math.min(5, totalPages);
    return Array.from({ length: count }, (_, i) => {
      if (totalPages <= 5) return i + 1;
      if (page <= 3) return i + 1;
      if (page >= totalPages - 2) return totalPages - 4 + i;
      return page - 2 + i;
    });
  })();

  return (
    <div className="min-h-screen" style={{ backgroundColor: WASH }}>
      {/* Catalogue masthead */}
      <section className="relative overflow-hidden" style={{ backgroundColor: "#ffffff", borderBottom: `1px solid ${LINE}` }}>
        <span
          aria-hidden="true"
          className="absolute -top-32 -right-24 w-[440px] h-[440px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(245,162,24,0.14) 0%, rgba(245,162,24,0) 65%)" }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-9 sm:pt-11 pb-7 sm:pb-8">
          <h1 className="font-display text-[34px] sm:text-[44px] leading-[1.05]" style={{ color: INK, fontWeight: 700 }}>
            {categoryTitle}
          </h1>
          <p className="text-[16px] sm:text-[17px] leading-[26px] mt-2 max-w-2xl" style={{ color: MUTED }}>
            {loading
              ? "Loading products…"
              : `${total} ${total === 1 ? "product" : "products"} in stock at the shop on Faizabad Road, Saidu Sharif.`}
          </p>

          <form
            role="search"
            action="/products"
            method="get"
            onSubmit={submitSearch}
            data-mcp-action="search"
            data-mcp-description="Product search form"
            className="relative mt-6 max-w-2xl"
          >
            {selectedCategory !== "all" && (
              <input type="hidden" name="category" value={selectedCategory} />
            )}
            <svg
              aria-hidden="true"
              className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: MUTED }}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="product-search"
              name="search"
              autoComplete="off"
              spellCheck={false}
              aria-label="Search products"
              inputMode="search"
              type="search"
              placeholder="Search parts, brands or models"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full min-h-12 pl-12 pr-12 py-3 bg-white border-2 rounded-xl text-[16px] focus-visible:ring-2 focus-visible:ring-[#B26A00] focus:border-transparent"
              style={{ borderColor: LINE }}
            />
            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="step press absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ color: MUTED }}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </form>
        </div>
      </section>

      {/* Catalogue body */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
          {/* Category rail */}
          <aside className="lg:sticky lg:top-[150px] lg:self-start flex flex-col gap-4">
            <nav aria-label="Filter by category" className="flex flex-col gap-2">
              <h2 className="text-[14px] font-semibold" style={{ color: INK }}>Categories</h2>
              <div className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 lg:overflow-visible pb-1 lg:pb-0">
                {orderedCategories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  const label = cat.slug === "all" ? "All Products" : categoryLabel(cat.slug);
                  return (
                    <Link
                      key={cat.slug}
                      to={buildHref({ category: cat.slug })}
                      aria-current={active ? "page" : undefined}
                      className="step press shrink-0 inline-flex items-center gap-2.5 px-3.5 min-h-11 rounded-lg text-[14px] font-semibold lg:w-full transition-colors"
                      style={active
                        ? { backgroundColor: BLUE, color: "#ffffff", border: `1px solid ${BLUE}` }
                        : { backgroundColor: "#ffffff", color: MUTED, border: `1px solid ${LINE}` }}
                    >
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: active ? GOLD : "#C7D0DC" }}
                      />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className="hidden lg:flex flex-col gap-3 rounded-xl bg-white p-4" style={{ border: `1px solid ${LINE}` }}>
              <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
                Can&rsquo;t find a part? We can check the stockroom for you.
              </p>
              <a
                href={`tel:${STORE.phone}`}
                onClick={() => track("call_click", { place: "catalogue_rail" })}
                className="step press inline-flex items-center justify-center gap-2 px-3 min-h-10 rounded-lg text-[13px] font-semibold"
                style={{ backgroundColor: BLUE, color: "#ffffff" }}
              >
                Call {STORE.phoneLabel}
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("whatsapp_click", { place: "catalogue_rail" })}
                className="step press inline-flex items-center justify-center gap-2 px-3 min-h-10 rounded-lg text-[13px] font-semibold"
                style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
              >
                WhatsApp us
              </a>
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0" aria-busy={loading}>
            <h2 className="sr-only">{categoryTitle}</h2>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <p className="text-[14px]" style={{ color: MUTED }} role="status" aria-live="polite">
                {loading ? "Loading products…" : total === 0 ? "No products found" : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
              </p>
              <div className="flex items-center gap-2">
                {isSearch && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-9 rounded-full text-[13px] font-semibold" style={{ backgroundColor: "#FDF1DE", color: "#8A5300", border: "1px solid #F3DDB7" }}>
                    “{searchTerm}”
                  </span>
                )}
                {(isSearch || selectedCategory !== "all") && (
                  <Link
                    to={buildHref({ category: "all", search: "" })}
                    className="text-[13px] font-semibold underline underline-offset-2 whitespace-nowrap"
                    style={{ color: BLUE }}
                  >
                    Clear filters
                  </Link>
                )}
                <label htmlFor="product-sort" className="sr-only">Sort products</label>
                <select
                  id="product-sort"
                  name="sort"
                  value={sortBy}
                  onChange={(e) => handleFilterChange({ sort: e.target.value })}
                  className="min-h-10 px-3 bg-white border rounded-lg text-[14px] focus-visible:ring-2 focus-visible:ring-[#B26A00]"
                  style={{ borderColor: LINE, color: INK }}
                >
                  <option value="latest">Latest first</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5" aria-hidden="true">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="rounded-xl p-3 bg-white" style={{ border: `1px solid ${LINE}` }}>
                    <div className="skeleton rounded-lg mb-3 aspect-square" />
                    <div className="skeleton h-3 w-14 rounded mb-2" />
                    <div className="skeleton h-4 w-full rounded mb-2" />
                    <div className="skeleton h-4 w-16 rounded mb-4" />
                    <div className="skeleton h-10 w-full rounded-lg" />
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={() => handleAddToCart(product)}
                      isFavorite={favorites?.some((f) => f.id === product.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav aria-label="Product pages" className="flex flex-col items-center gap-3 mt-7 pt-6">
                    <div className="flex flex-wrap justify-center items-center gap-2">
                      {page === 1 ? (
                        <span aria-disabled="true" aria-label="Previous page" className="w-11 h-11 flex items-center justify-center rounded-lg opacity-40 cursor-not-allowed" style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: MUTED }}>
                          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </span>
                      ) : (
                        <Link to={pageHref(page - 1)} aria-label="Previous page" onClick={scrollToTop} className="step press w-11 h-11 flex items-center justify-center rounded-lg transition-colors" style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK }}>
                          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </Link>
                      )}
                      {pageNumbers.map((pageNum) => {
                        const active = page === pageNum;
                        return (
                          <Link
                            key={pageNum}
                            to={pageHref(pageNum)}
                            aria-label={`Page ${pageNum}`}
                            aria-current={active ? "page" : undefined}
                            onClick={scrollToTop}
                            className="step press w-11 h-11 flex items-center justify-center text-[14px] font-semibold rounded-lg"
                            style={active
                              ? { backgroundColor: BLUE, color: "#ffffff", border: `1px solid ${BLUE}` }
                              : { border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: MUTED }}
                          >
                            {pageNum}
                          </Link>
                        );
                      })}
                      {page === totalPages ? (
                        <span aria-disabled="true" aria-label="Next page" className="w-11 h-11 flex items-center justify-center rounded-lg opacity-40 cursor-not-allowed" style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: MUTED }}>
                          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      ) : (
                        <Link to={pageHref(page + 1)} aria-label="Next page" onClick={scrollToTop} className="step press w-11 h-11 flex items-center justify-center rounded-lg transition-colors" style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK }}>
                          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      )}
                    </div>
                    <p className="text-[13px]" style={{ color: MUTED }}>
                      Page {page} of {totalPages}
                    </p>
                  </nav>
                )}
              </>
            ) : (
              <div className="rounded-xl bg-white max-w-lg mx-auto text-center px-6 py-10" style={{ border: `1px solid ${LINE}` }}>
                <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: WASH, color: MUTED, border: `1px solid ${LINE}` }}>
                  <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h2 className="font-display text-[22px] font-semibold" style={{ color: INK }}>
                  No products found
                </h2>
                <p className="text-[15px] leading-[24px] mt-2" style={{ color: MUTED }}>
                  {isSearch
                    ? `Nothing matches “${searchTerm}”${selectedCategory !== "all" ? ` in ${categoryLabel(selectedCategory)}` : ""}. Try a different word, or ask us on WhatsApp.`
                    : "No products in this category yet. Try another category or browse all products."}
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 mt-5">
                  <Link
                    to="/products"
                    className="step press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold"
                    style={{ backgroundColor: BLUE, color: "#ffffff" }}
                  >
                    Browse all products
                  </Link>
                  <a
                    href={`https://wa.me/${STORE.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="step press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold"
                    style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category guide: intro, FAQs and internal hubs on clean category URLs only */}
      {showContent && content && (
        <section className="section-y" style={{ backgroundColor: "#ffffff", borderTop: `1px solid ${LINE}` }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-[22px] sm:text-[26px] font-semibold mb-3" style={{ color: INK }}>
              {content.heading}
            </h2>
            <p className="text-[15px] sm:text-[16px] leading-[26px] mb-4" style={{ color: MUTED }}>
              {content.intro}
            </p>
            {content.highlights?.length ? (
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mb-6">
                {content.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5 text-[15px] leading-[24px]" style={{ color: MUTED }}>
                    <span aria-hidden="true" className="mt-[10px] w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: BLUE }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {content.faqs?.length ? (
              <div className="flex flex-col gap-3 mb-6">
                <h3 className="font-display text-[18px] font-semibold" style={{ color: INK }}>
                  Frequently asked questions
                </h3>
                {content.faqs.map((f) => (
                  <details
                    key={f.q}
                    className="group rounded-xl p-4"
                    style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}
                  >
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none text-[15px] font-semibold" style={{ color: INK }}>
                      {f.q}
                      <svg aria-hidden="true" className="w-5 h-5 shrink-0 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </summary>
                    <p className="text-[14px] leading-[22px] mt-2.5" style={{ color: MUTED }}>{f.a}</p>
                  </details>
                ))}
              </div>
            ) : null}
            {content.related?.length ? (
              <nav aria-label="Related categories" className="flex flex-wrap items-center gap-2 pt-4" style={{ borderTop: `1px solid ${LINE}` }}>
                <span className="text-[14px] font-semibold mr-1" style={{ color: INK }}>
                  Related categories:
                </span>
                {content.related.map((slug) => (
                  <Link
                    key={slug}
                    to={`/products?category=${encodeURIComponent(slug)}`}
                    className="step press inline-flex items-center px-3.5 min-h-9 rounded-full text-[13px] font-semibold"
                    style={{ backgroundColor: WASH, color: BLUE, border: `1px solid ${LINE}` }}
                  >
                    {categoryLabel(slug)}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
}
