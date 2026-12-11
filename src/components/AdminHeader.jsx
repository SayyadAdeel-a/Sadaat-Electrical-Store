import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../lib/api";
import BrandLockup from "./BrandLockup";

export default function AdminHeader({ userEmail }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/admin/login");
  };

  return (
    <header style={{ backgroundColor: "#ffffff", boxShadow: "0 2px 10px rgba(0,0,0,0.08)" }}>
      <div className="max-w-6xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0">
            <BrandLockup iconClass="h-8" wordmarkClass="w-24 sm:w-28" gapClass="gap-2" alt="" />
            <span className="hidden sm:inline-flex text-xs font-semibold tracking-wider uppercase px-2 py-1 rounded" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: "#0E2647" }}>
              Admin
            </span>
          </Link>

          <button
            onClick={() => navigate("/products")}
            className="hidden lg:inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg"
            style={{ color: "#4B5563" }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#EEF2F8"; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15V8h10v7M5 15a2 2 0 104 0m8 0a2 2 0 104 0m-8-1.5a2 2 0 104 0m-4 1.5a2 2 0 104 0" />
            </svg>
            Store site
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg" style={{ backgroundColor: "#F7F9FC" }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(14,38,71,0.1)" }}>
              <svg className="w-4 h-4" style={{ color: "#0E2647" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span className="text-xs font-medium truncate" style={{ color: "#4B5563" }}>{userEmail}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-lg transition-all hover:bg-error-light"
            style={{ color: "#DC2626" }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden xs:inline">Sign Out</span>
          </button>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-brand-blue-light"
            style={{ color: "#4B5563" }}
            aria-label="Admin menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t" style={{ borderColor: "#DCE3EE", backgroundColor: "#ffffff" }}>
          <div className="px-4 py-3 space-y-1">
            <button
              onClick={() => { navigate("/products"); setMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium rounded-lg"
              style={{ color: "#4B5563" }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15V8h10v7M5 15a2 2 0 104 0m8 0a2 2 0 104 0m-8-1.5a2 2 0 104 0m-4 1.5a2 2 0 104 0" />
              </svg>
              Store
            </button>
            <button
              onClick={() => { navigate("/admin/dashboard"); setMenuOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium rounded-lg"
              style={{ color: "#4B5563" }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Products
            </button>
            <div className="pt-2 mt-2 border-t" style={{ borderColor: "#DCE3EE" }}>
              <div className="flex items-center gap-3 px-4 py-3 min-w-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(14,38,71,0.1)" }}>
                  <svg className="w-4 h-4" style={{ color: "#0E2647" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="text-xs font-medium truncate" style={{ color: "#4B5563" }}>{userEmail}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
