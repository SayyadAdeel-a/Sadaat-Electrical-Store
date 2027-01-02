import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMediaLibrary } from "../lib/api";

// Media library: every photo ever saved on the marketing pages (Homepage,
// About, Contact). Product photos are not listed here.

const INK = "#0E2647";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";

const PAGE_LABEL = { home: "Homepage", about: "About page", contact: "Contact page", ads: "Announcements" };
const KEY_LABEL = {
  heroImage: "Top photo",
  sellImage: "Shop photo",
  switchesImage: "Switches poster",
  ctaImage: "Bottom photo",
};

function shortName(url) {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    return parts[parts.length - 1] || url;
  } catch {
    return url;
  }
}

function collection(url) {
  const m = String(url).match(/sadaat-electrical-store\/([^/]+)\//);
  return m ? m[1] : "site";
}

export default function AdminMedia() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    let alive = true;
    fetchMediaLibrary()
      .then((data) => {
        if (!alive) return;
        setItems(Array.isArray(data && data.items) ? data.items : []);
      })
      .catch(() => { if (alive) setError("Could not load the image library."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((it) => it.page === filter)),
    [items, filter]
  );

  const copyUrl = async (item) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item.id);
      window.setTimeout(() => setCopied(""), 2000);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <div>
      <h1 className="font-display text-[28px] sm:text-[32px] font-bold" style={{ color: INK }}>Images</h1>
      <p className="mt-1 text-[14px]" style={{ color: MUTED }}>
        Every photo used on the homepage, About and Contact pages. Product photos are kept separate and are not listed here. All photos are stored in Cloudinary.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by page">
        {[
          ["all", "All pages"],
          ["home", "Homepage"],
          ["about", "About page"],
          ["contact", "Contact page"],
          ["ads", "Announcements"],
        ].map(([id, label]) => {
          const active = filter === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(id)}
              className="press px-4 min-h-11 rounded-lg text-[14px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00]"
              style={active ? { backgroundColor: INK, color: "#ffffff" } : { backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: MUTED }}
            >
              {label}
            </button>
          );
        })}
        <span className="inline-flex items-center px-3 min-h-11 text-[13px]" style={{ color: MUTED }}>
          {filtered.length} image{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {loading && <p className="mt-8 text-[15px]" style={{ color: MUTED }}>Loading images…</p>}
      {error && (
        <p className="mt-8 rounded-lg px-4 py-3 text-[14px] font-medium" role="alert" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B" }}>{error}</p>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="mt-8 rounded-xl p-6 text-center" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}>
          <p className="text-[15px] font-semibold" style={{ color: INK }}>No images saved yet</p>
          <p className="mt-1 text-[14px]" style={{ color: MUTED }}>Open Marketing pages, change a photo and save. The photo will appear here.</p>
          <Link
            to="/admin/content"
            className="press btn-cta inline-flex items-center justify-center mt-4 px-5 min-h-11 rounded-lg text-[15px] font-semibold"
            style={{ backgroundColor: "#F5A218", color: "#08182E" }}
          >
            Open Marketing pages
          </Link>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((it) => (
            <figure key={it.id} className="lift rounded-xl overflow-hidden flex flex-col" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}>
              <img src={it.url} alt="" className="w-full h-36 sm:h-40 object-cover" loading="lazy" decoding="async" />
              <figcaption className="p-3 flex flex-col gap-1 flex-1">
                <span
                  className="self-start inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold"
                  style={{ backgroundColor: LIGHT, color: INK }}
                >
                  {PAGE_LABEL[it.page] || it.page}
                </span>
                <span className="text-[13px] font-semibold" style={{ color: INK }}>
                  {KEY_LABEL[it.key] || shortName(it.url)}
                </span>
                <span className="text-[12px] break-all" style={{ color: MUTED }}>
                  Cloudinary folder: sadaat-electrical-store/{collection(it.url)}/
                </span>
                <span className="flex gap-2 mt-auto pt-2">
                  <a
                    href={it.url}
                    target="_blank"
                    rel="noreferrer"
                    className="press inline-flex items-center justify-center flex-1 px-3 min-h-11 rounded-lg text-[13px] font-semibold"
                    style={{ backgroundColor: "#0E2647", color: "#ffffff" }}
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => copyUrl(it)}
                    className="press inline-flex items-center justify-center flex-1 px-3 min-h-11 rounded-lg text-[13px] font-semibold"
                    style={{ backgroundColor: LIGHT, color: INK }}
                  >
                    {copied === it.id ? "Copied" : "Copy link"}
                  </button>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
