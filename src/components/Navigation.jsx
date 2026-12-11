import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLockup from "./BrandLockup";
import { STORE } from "../lib/store";
import { track } from "../lib/track";

const INK = "#0E2647";
const NAVY = "#08182E";
const GOLD = "#F5A218";
const LIGHT = "#EEF2F8";
const WASH = "#F7F9FC";
const LINE = "#DCE3EE";
const MUTED = "#4B5563";

const categoryLinks = [
  { name: "All Products", path: "/products" },
  { name: "Lighting", path: "/products?category=lighting" },
  { name: "Switches and Sockets", path: "/products?category=switches" },
  { name: "Wiring", path: "/products?category=wiring" },
  { name: "Fans", path: "/products?category=fans" },
  { name: "Home Appliances", path: "/products?category=appliances" },
  { name: "Accessories", path: "/products?category=accessories" },
];

const announcements = [
  "100% genuine products, sealed by the maker",
  "Cash on delivery in Saidu Sharif",
  "Same day delivery across Swat",
  `Open 8am to 7pm, Friday closed`,
  STORE.phoneLabel,
];

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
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
  const [searchTerm, setSearchTerm] = useState("");
  const menuButtonRef = useRef(null);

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
  const navigate = useNavigate();

  const goSearch = () => {
    if (!searchTerm.trim()) return;
    track("search", { search_term: searchTerm.trim() });
    navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
    setSearchTerm("");
    setIsMobileMenuOpen(false);
  };

  const handleSearch = (e) => {
    if (e.key === "Enter") goSearch();
  };

  return (
    <header className="sticky top-0 z-50">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* Announcement marquee */}
      <div className="overflow-hidden" style={{ backgroundColor: NAVY }}>
        <div className="flex items-center h-9">
          <div className="marquee">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center shrink-0" aria-hidden={copy === 1}>
                {announcements.map((text) => (
                  <span key={text + copy} className="flex items-center shrink-0">
                    <span
                      className="text-[12px] font-semibold uppercase whitespace-nowrap px-5"
                      style={{ color: "rgba(255,255,255,0.86)", letterSpacing: "0.12em" }}
                    >
                      {text}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: GOLD }} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Utility bar */}
      <div style={{ backgroundColor: LIGHT, borderBottom: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`tel:${STORE.phone}`}
              onClick={() => track("call_click", { place: "utility_bar" })}
              className="inline-flex items-center gap-1.5 hover:text-[#B26A00]"
            >
              <Icon name="phone" size={15} className="text-[#B26A00]" />
              <span className="tabular-nums">{STORE.phoneLabel}</span>
            </a>
            <a href={`mailto:${STORE.email}`} className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#B26A00]">
              <Icon name="mail" size={15} className="text-[#B26A00]" />
              <span>{STORE.email}</span>
            </a>
          </div>
          <div className="hidden sm:flex items-center gap-4" style={{ color: MUTED }}>
            <Link to="/about" className="nav-link inline-flex items-center min-h-7 hover:text-ink">
              About Us
            </Link>
            <Link to="/contact" className="nav-link inline-flex items-center min-h-7 hover:text-ink">
              Contact
            </Link>
            <span className="inline-flex items-center gap-1" style={{ color: INK }}>
              <Icon name="location" size={15} className="text-[#B26A00]" />
              Saidu Sharif, KPK
            </span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div style={{ backgroundColor: "#ffffff", borderBottom: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" ref={menuButtonRef}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-11 h-11 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: LIGHT, color: INK }}
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              <Icon name={isMobileMenuOpen ? "close" : "menu"} size={22} />
            </button>

            <Link to="/" aria-label="Sadaat Electrical Store â€” home" className="inline-flex items-center shrink-0">
              <BrandLockup
                iconClass="h-11 sm:h-16"
                wordmarkClass="w-36 sm:w-56"
                gapClass="gap-2 sm:gap-3"
                alt=""
              />
            </Link>
          </div>

          <div className="w-full lg:flex-1 lg:max-w-xl order-3 lg:order-2">
            <div
              className="flex items-center w-full overflow-hidden rounded-lg focus-within:ring-2 focus-within:ring-[#F5A218]"
              style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}
            >
              <input
                name="search" autoComplete="off" spellCheck={false}
                type="search"
                aria-label="Search for products"
                placeholder="Search for products, brands and more…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearch}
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
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 order-2 lg:order-3">
            <Link
              to="/favorites"
              aria-label="Wishlist"
              className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#FDF1DE]"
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
              className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#FDF1DE]"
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
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-[14px] font-semibold min-h-11 hover:brightness-110"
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
                className="w-11 h-11 rounded-lg flex items-center justify-center"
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
            </ul>

            <div className="grid grid-cols-2 gap-3 mt-6 px-4">
              <a
                href={`tel:${STORE.phone}`}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: INK, color: "#ffffff" }}
              >
                <Icon name="phone" size={18} />
                Call store
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg text-[14px] font-semibold"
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
