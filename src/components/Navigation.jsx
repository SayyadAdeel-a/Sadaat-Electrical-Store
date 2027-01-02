import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLockup from "./BrandLockup";
import { STORE } from "../lib/store";
import { track } from "../lib/track";
import { fetchProducts } from "../lib/api";
import { getOptimizedProductImage } from "../lib/images";
import { priceLabel } from "../lib/format";

const INK = "#0E2647";
const NAVY = "#08182E";
const GOLD = "#F5A218";
const LIGHT = "#EEF2F8";
const MUTED = "#4B5563";
const WASH = "#F7F9FC";
const LINE = "#DCE3EE";

const categoryLinks = [
  { name: "All Products", path: "/products" },
  { name: "Lighting", path: "/products?category=lighting" },
  { name: "Switches and Sockets", path: "/products?category=switches" },
  { name: "Wiring", path: "/products?category=wiring" },
  { name: "Fans", path: "/products?category=fans" },
  { name: "Home Appliances", path: "/products?category=appliances" },
  { name: "Accessories", path: "/products?category=accessories" },
];

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    menu: "M4 7h16M4 12h16M4 17h16",
    close: "M6 18L18 6M6 6l12 12",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    heart: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
    cart: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
    chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export default function Navigation({ cartCount, favCount }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchSeqRef = useRef(0);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (isMobileSearchOpen) searchInputRef.current?.focus();
  }, [isMobileSearchOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);
  useEffect(() => {
    const term = searchTerm.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setSearchLoading(false);
      return undefined;
    }
    setSearchLoading(true);
    const seq = ++searchSeqRef.current;
    const timer = setTimeout(async () => {
      try {
        const data = await fetchProducts({ search: term, limit: 6, page: 1 });
        if (searchSeqRef.current !== seq) return;
        const items = Array.isArray(data) ? data : data?.products || [];
        setSuggestions(items);
      } catch {
        if (searchSeqRef.current === seq) setSuggestions([]);
      } finally {
        if (searchSeqRef.current === seq) setSearchLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const onDown = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const navigate = useNavigate();

  const goSearch = () => {
    if (!searchTerm.trim()) return;
    track("search", { search_term: searchTerm.trim() });
    navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    setSearchTerm("");
    setShowSuggestions(false);
    setIsMobileMenuOpen(false);
    setIsMobileSearchOpen(false);
  };

  const handleSearch = (e) => {
    if (e.key === "Enter") goSearch();
    if (e.key === "Escape") setShowSuggestions(false);
  };

  const openSuggestion = (product) => {
    const slug = product.slug || product.id || product._id;
    if (!slug) return;
    setShowSuggestions(false);
    setSearchTerm("");
    navigate(`/product/${slug}`);
  };

  const showPanel = showSuggestions && searchTerm.trim().length >= 2;

  return (
    <header className="sticky top-0 z-50">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* Main header */}
      <div style={{ backgroundColor: "#ffffff", borderBottom: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" ref={menuButtonRef}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: LIGHT, color: INK }}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              <Icon name={isMobileMenuOpen ? "close" : "menu"} size={22} />
            </button>

            <Link to="/" aria-label="Sadaat Electrical Store — home" className="inline-flex items-center shrink-0">
              <BrandLockup
                iconClass="h-9 sm:h-10 lg:h-14"
                wordmarkClass="w-28 sm:w-40 lg:w-48"
                gapClass="gap-2 sm:gap-2.5 lg:gap-3"
                alt=""
              />
            </Link>
          </div>

          <div ref={searchWrapRef} className={`relative w-full lg:flex-1 lg:max-w-xl order-3 lg:order-2 ${isMobileSearchOpen ? "block" : "hidden lg:block"}`}>
            <div
              className="flex items-center w-full overflow-hidden rounded-lg focus-within:ring-2 focus-within:ring-[#F5A218]"
              style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}
            >
              <input
                name="search" autoComplete="off" spellCheck={false}
                type="search"
                aria-label="Search for products"
                ref={searchInputRef}
                placeholder="Search products, brands and more"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={handleSearch}
                aria-expanded={showPanel}
                aria-controls="search-suggestions"
                className="w-full bg-transparent px-4 py-2.5 text-[14px] focus:outline-none"
                style={{ color: INK }}
              />
              <button type="button"
                onClick={goSearch}
                className="inline-flex items-center justify-center px-4 py-2.5 hover:brightness-110"
                style={{ backgroundColor: INK, color: "#ffffff" }}
                aria-label="Search"
              >
                <Icon name="search" size={20} />
              </button>
            </div>

            {showPanel && (
              <div
                id="search-suggestions"
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg bg-white"
                style={{ border: `1px solid ${LINE}` }}
              >
                {searchLoading ? (
                  <p className="px-4 py-3 text-[14px]" style={{ color: MUTED }}>Searching</p>
                ) : suggestions.length > 0 ? (
                  <>
                    <ul>
                      {suggestions.map((product) => (
                        <li key={product._id || product.id || product.slug}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={false}
                            onClick={() => openSuggestion(product)}
                            className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-[#FDF1DE]"
                          >
                            {product.mainImage ? (
                              <img
                                src={getOptimizedProductImage(product.mainImage, 120)}
                                alt=""
                                width={48}
                                height={48}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 shrink-0 rounded-md object-cover"
                                style={{ border: `1px solid ${LINE}` }}
                              />
                            ) : (
                              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md text-[12px]" style={{ backgroundColor: LIGHT, color: MUTED }}>
                                No photo
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-semibold" style={{ color: INK }}>{product.name}</span>
                              <span className="block text-[12px] capitalize" style={{ color: MUTED }}>{product.category || ""}</span>
                            </span>
                            <span className="shrink-0 text-[14px] font-semibold tabular-nums" style={{ color: INK }}>{priceLabel(product.price)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={goSearch}
                      className="flex w-full items-center justify-center px-3 sm:px-4 min-h-9 sm:min-h-11 text-[13px] sm:text-[14px] font-semibold hover:brightness-110"
                      style={{ backgroundColor: LIGHT, color: INK, borderTop: `1px solid ${LINE}` }}
                    >
                      View all results for {searchTerm.trim()}
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-3">
                    <p className="text-[14px]" style={{ color: MUTED }}>No products found.</p>
                    <button
                      type="button"
                      onClick={goSearch}
                      className="mt-1 text-[14px] font-semibold"
                      style={{ color: INK }}
                    >
                      Search for {searchTerm.trim()}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 order-2 lg:order-3">
            <div className="hidden lg:flex items-center gap-4 font-semibold">
              <Link to="/about" className="nav-link inline-flex items-center min-h-11 text-[14px] hover:text-ink">
                About Us
              </Link>
              <Link to="/contact" className="nav-link inline-flex items-center min-h-11 text-[14px] hover:text-ink">
                Contact
              </Link>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen((open) => !open)}
              aria-label={isMobileSearchOpen ? "Close search" : "Search products"}
              aria-expanded={isMobileSearchOpen}
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: LIGHT, color: INK }}
            >
              <Icon name={isMobileSearchOpen ? "close" : "search"} size={20} />
            </button>
            <Link
              to="/favorites"
              aria-label="Wishlist"
              className="relative hidden sm:flex w-9 h-9 sm:w-11 sm:h-11 rounded-full items-center justify-center hover:bg-[#FDF1DE]"
              style={{ backgroundColor: LIGHT, color: INK }}
            >
              <Icon name="heart" size={20} />
              {favCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full text-[12px] font-semibold flex items-center justify-center tabular-nums"
                  style={{ backgroundColor: GOLD, color: NAVY }}
                >
                  {favCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center hover:bg-[#FDF1DE]"
              style={{ backgroundColor: LIGHT, color: INK }}
            >
              <Icon name="cart" size={20} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full text-[12px] font-semibold flex items-center justify-center tabular-nums"
                  style={{ backgroundColor: GOLD, color: NAVY }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "header" })}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-[13px] sm:text-[14px] font-semibold min-h-9 sm:min-h-11 hover:brightness-110"
              style={{ backgroundColor: "#15803D", color: "#ffffff" }}
            >
              <Icon name="chat" size={18} />
              WhatsApp
            </a>
          </div>
        </div>

        <nav aria-label="Product categories" className="hidden lg:block" style={{ borderTop: `1px solid ${LINE}` }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul className="flex items-center gap-7">
              {categoryLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="nav-link inline-flex items-center text-[14px] font-semibold whitespace-nowrap min-h-11 hover:text-ink"
                    style={{ color: INK }}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Mobile menu, full screen */}
        {isMobileMenuOpen && (
          <nav aria-label="Mobile menu" className="modal-scroll lg:hidden fixed inset-0 z-50 bg-white overflow-y-auto overscroll-contain">
            <div className="flex items-center justify-between gap-3 px-4 py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
              <BrandLockup iconClass="h-10" wordmarkClass="w-36" gapClass="gap-2" alt="" />
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: LIGHT, color: INK }}
                aria-label="Close menu"
              >
                <Icon name="close" size={22} />
              </button>
            </div>

            <ul className="flex flex-col px-4">
              {categoryLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="nav-row flex items-center min-h-[52px] text-[16px] font-semibold"
                    style={{ color: INK, borderBottom: `1px solid ${LINE}` }}
                  >
                    <span className="nav-link">{item.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="nav-row flex items-center min-h-[52px] text-[16px] font-semibold"
                  style={{ color: MUTED, borderBottom: `1px solid ${LINE}` }}
                >
                  <span className="nav-link">About Us</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="nav-row flex items-center min-h-[52px] text-[16px] font-semibold"
                  style={{ color: MUTED, borderBottom: `1px solid ${LINE}` }}
                >
                  <span className="nav-link">Contact</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/favorites"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="nav-row flex items-center min-h-[52px] text-[16px] font-semibold"
                  style={{ color: MUTED, borderBottom: `1px solid ${LINE}` }}
                >
                  <span className="nav-link">Favorites</span>
                </Link>
              </li>
            </ul>

            <div className="grid grid-cols-2 gap-3 mt-6 px-4">
              <a
                href={`tel:${STORE.phone}`}
                className="inline-flex items-center justify-center gap-2 min-h-9 sm:min-h-11 px-3 sm:px-4 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                style={{ backgroundColor: INK, color: "#ffffff" }}
              >
                <Icon name="phone" size={18} />
                Call store
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-9 sm:min-h-11 px-3 sm:px-4 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                style={{ backgroundColor: "#15803D", color: "#ffffff" }}
              >
                <Icon name="chat" size={18} />
                WhatsApp
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
