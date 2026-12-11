import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../lib/api";
import BrandLockup from "./BrandLockup";

const INK = "#0E2647";
const NAVY = "#08182E";
const GOLD = "#F5A218";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";
const MUTED = "#4B5563";

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    store: "M3 10h18M7 15V8h10v7M5 15a2 2 0 104 0m8 0a2 2 0 104 0m-8-1.5a2 2 0 104 0m-4 1.5a2 2 0 104 0",
    box: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
    user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
    logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "M6 18L18 6M6 6l12 12",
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

export default function AdminHeader({ userEmail }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/admin/login");
  };

  return (
    <header className="sticky top-0 z-50" style={{ backgroundColor: "#ffffff", borderBottom: `1px solid ${LINE}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0 shrink-0" aria-label="Sadaat Electrical Store admin — dashboard">
            <BrandLockup iconClass="h-11 sm:h-14" wordmarkClass="w-36 sm:w-48" gapClass="gap-2 sm:gap-3" alt="" />
          </Link>
          <span
            className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold"
            style={{ backgroundColor: GOLD, color: NAVY }}
          >
            Admin
          </span>

          <button
            onClick={() => navigate("/products")}
            className="press hidden lg:inline-flex items-center gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold hover:bg-brand-gold-soft"
            style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
          >
            <Icon name="store" size={18} />
            Store site
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="hidden md:flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full min-w-0"
            style={{ backgroundColor: LIGHT }}
          >
            <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: "#ffffff", color: INK }}>
              <Icon name="user" size={16} />
            </span>
            <span className="text-[14px] font-medium truncate" style={{ color: MUTED }}>{userEmail}</span>
          </div>

          <button
            onClick={handleLogout}
            className="press inline-flex items-center gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold hover:bg-error-light"
            style={{ color: "#DC2626" }}
          >
            <Icon name="logout" size={18} />
            <span className="hidden xs:inline">Sign out</span>
          </button>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden w-11 h-11 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: LIGHT, color: INK }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Admin menu" className="lg:hidden" style={{ backgroundColor: "#ffffff", borderTop: `1px solid ${LINE}` }}>
          <div className="px-4 py-3">
            <button
              onClick={() => { navigate("/admin/dashboard"); setMenuOpen(false); }}
              className="nav-row flex items-center gap-3 w-full px-2 min-h-[52px] text-[16px] font-semibold"
              style={{ color: INK, borderBottom: `1px solid ${LINE}` }}
            >
              <Icon name="box" size={20} className="shrink-0" />
              Products
            </button>
            <button
              onClick={() => { navigate("/products"); setMenuOpen(false); }}
              className="nav-row flex items-center gap-3 w-full px-2 min-h-[52px] text-[16px] font-semibold"
              style={{ color: INK, borderBottom: `1px solid ${LINE}` }}
            >
              <Icon name="store" size={20} className="shrink-0" />
              Store site
            </button>
            <div className="flex items-center gap-3 px-2 py-4 min-w-0">
              <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: LIGHT, color: INK }}>
                <Icon name="user" size={16} />
              </span>
              <span className="text-[14px] font-medium truncate" style={{ color: MUTED }}>{userEmail}</span>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
