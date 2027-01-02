import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../lib/api";
import BrandLockup from "./BrandLockup";

// One sidebar shell for every admin page: Products, Marketing pages, Images.
// Same look as the store: white cards, hairline borders, navy text, gold
// only on the active item. Mobile gets a top bar + slide-down menu.

const INK = "#0E2647";
const NAVY = "#08182E";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";

const NAV_ITEMS = [
  {
    to: "/admin/dashboard",
    label: "Products",
    icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
    match: (path) => path === "/admin/dashboard" || path === "/admin",
  },
  {
    to: "/admin/content",
    label: "Marketing pages",
    icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
    match: (path) => path.startsWith("/admin/content"),
  },
  {
    to: "/admin/ads",
    label: "Announcements",
    icon: "M3 11l18 0M5 15v-4a2 2 0 012-2h10a2 2 0 012 2v4M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
    match: (path) => path.startsWith("/admin/ads"),
  },
  {
    to: "/admin/media",
    label: "Images",
    icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
    match: (path) => path.startsWith("/admin/media"),
  },
];

function Icon({ d, size = 20, className = "" }) {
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
      <path d={d} />
    </svg>
  );
}

export default function AdminShell({ children }) {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((data) => {
        if (!alive) return;
        if (data.error || !data._id) navigate("/admin/login");
        else setUser(data);
      })
      .catch(() => { if (alive) navigate("/admin/login"); });
    return () => { alive = false; };
  }, [navigate]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/admin/login");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#F4F6FA" }}>
        <div className="flex items-center gap-3 text-[14px]" style={{ color: MUTED }} role="status">
          <span className="w-4 h-4 border-2 border-[#CBD5E1] border-t-[#0E2647] rounded-full animate-spin" aria-hidden="true" />
          Checking your session…
        </div>
      </div>
    );
  }

  const linkClass = (active) =>
    `relative flex items-center gap-3 px-3 min-h-11 rounded-lg text-[14px] font-semibold w-full text-left transition-colors ${
      active ? "" : "hover:bg-[#F4F6FA]"
    }`;
  const activeStyle = { backgroundColor: LIGHT, color: INK };
  const activeBar = (
    <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full" style={{ backgroundColor: GOLD }} />
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ backgroundColor: "#F4F6FA" }}>
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 min-h-screen sticky top-0" style={{ backgroundColor: "#ffffff", borderRight: `1px solid ${LINE}` }}>
        <div className="p-4" style={{ borderBottom: `1px solid ${LINE}` }}>
          <Link to="/admin/dashboard" className="inline-flex items-center" aria-label="Admin home">
            <BrandLockup iconClass="h-11" wordmarkClass="w-40" gapClass="gap-2" alt="" />
          </Link>
          <span className="inline-flex items-center mt-3 px-3 py-1 rounded-full text-[12px] font-semibold" style={{ backgroundColor: GOLD, color: NAVY }}>
            Admin
          </span>
        </div>

        <nav aria-label="Admin" className="flex-1 p-3">
          <p className="px-3 pt-1 pb-2 text-[11px] font-semibold tracking-[0.12em] uppercase" style={{ color: MUTED }}>Manage</p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={linkClass(active)}
                  style={active ? activeStyle : { color: MUTED }}
                >
                  {active && activeBar}
                  <Icon d={item.icon} size={20} />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-5 pt-3" style={{ borderTop: `1px solid ${LINE}` }}>
            <Link to="/" className={linkClass(false)} style={{ color: MUTED }}>
              <Icon d="M3 10h18M7 15V8h10v7M5 15a2 2 0 104 0m8 0a2 2 0 104 0m-8-1.5a2 2 0 104 0m-4 1.5a2 2 0 104 0" size={20} />
              View store site
            </Link>
          </div>
        </nav>

        <div className="p-4" style={{ borderTop: `1px solid ${LINE}` }}>
          <div className="flex items-center gap-2 min-w-0 mb-3">
            <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: LIGHT, color: INK }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </span>
            <span className="text-[13px] font-medium truncate" style={{ color: MUTED }}>{user.email}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="press inline-flex items-center gap-2 px-3 min-h-11 rounded-lg text-[14px] font-semibold hover:bg-[#FEF2F2] w-full"
            style={{ color: "#DC2626" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar (mobile / tablet) */}
        <header className="lg:hidden sticky top-0 z-50" style={{ backgroundColor: "#ffffff", borderBottom: `1px solid ${LINE}` }}>
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <Link to="/admin/dashboard" className="inline-flex items-center min-w-0" aria-label="Admin home">
              <BrandLockup iconClass="h-10" wordmarkClass="w-36" gapClass="gap-2" alt="" />
            </Link>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold shrink-0" style={{ backgroundColor: GOLD, color: NAVY }}>
              Admin
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: LIGHT, color: INK }}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 7h16M4 12h16M4 17h16"} />
              </svg>
            </button>
          </div>
          {menuOpen && (
            <nav aria-label="Admin menu" className="px-4 pb-4" style={{ borderTop: `1px solid ${LINE}` }}>
              <div className="pt-2 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = item.match(location.pathname);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={linkClass(active)}
                      style={active ? activeStyle : { color: MUTED }}
                    >
                      {active && activeBar}
                      <Icon d={item.icon} size={20} />
                      {item.label}
                    </Link>
                  );
                })}
                <Link to="/" onClick={() => setMenuOpen(false)} className={linkClass(false)} style={{ color: MUTED }}>
                  <Icon d="M3 10h18M7 15V8h10v7M5 15a2 2 0 104 0m8 0a2 2 0 104 0m-8-1.5a2 2 0 104 0m-4 1.5a2 2 0 104 0" size={20} />
                  View store site
                </Link>
                <div className="flex items-center gap-2 px-2 pt-3 min-w-0">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: LIGHT, color: INK }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  </span>
                  <span className="text-[13px] font-medium truncate" style={{ color: MUTED }}>{user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="press inline-flex items-center gap-2 px-3 min-h-11 rounded-lg text-[14px] font-semibold hover:bg-[#FEF2F2] w-full mt-1"
                  style={{ color: "#DC2626" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  Sign out
                </button>
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
