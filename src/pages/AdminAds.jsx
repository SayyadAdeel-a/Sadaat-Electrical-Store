import { useEffect, useState } from "react";
import { fetchAds, saveAd, deleteAd, uploadImage } from "../lib/api";
import { DEFAULT_ADS } from "../lib/defaultAds";
import { AD_IMAGES } from "../lib/assets";

// Admin page for popup announcements.
// Each ad has an image, a start time, an end time (empty = open), and
// locations where it may show (all, home, about, contact, products, cart, favorites).

const INK = "#0E2647";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";

const LOCATION_OPTIONS = [
  { id: "all", label: "All pages" },
  { id: "home", label: "Homepage" },
  { id: "about", label: "About page" },
  { id: "contact", label: "Contact page" },
  { id: "products", label: "Products page" },
  { id: "cart", label: "Cart" },
  { id: "favorites", label: "Favorites" },
];

const toLocalInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toIso = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
};

export default function AdminAds() {
  const [ads, setAds] = useState(DEFAULT_ADS);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [newAdImage, setNewAdImage] = useState(AD_IMAGES[0] || "");

  useEffect(() => {
    let alive = true;
    fetchAds()
      .then((data) => {
        if (!alive) return;
        if (data && data.ads) setAds(data.ads);
      })
      .catch(() => {
        if (alive) setAds(DEFAULT_ADS);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const setVal = (idx, key, val) => {
    setAds((prev) => prev.map((a, i) => (i === idx ? { ...a, [key]: val } : a)));
  };

  const toggleLocation = (idx, loc) => {
    setAds((prev) => prev.map((a, i) => {
      if (i !== idx) return a;
      const current = a.locations || [];
      const next = current.includes(loc) ? current.filter((l) => l !== loc) : [...current, loc];
      return { ...a, locations: next };
    }));
  };

  const handleSave = async (ad, idx) => {
    setError("");
    setMessage("");
    try {
      const result = await saveAd({
        id: ad.id,
        image: ad.image,
        startTime: toIso(ad.startTime),
        endTime: toIso(ad.endTime),
        locations: ad.locations || ["all"],
      });
      if (result.error) throw new Error(result.error);
      if (result && result.id && result.image) {
        setAds((prev) => prev.map((a, i) => (i === idx ? result : a)));
      }
      setMessage(`Saved popup #${result && result.id ? result.id : ad.id}.`);
    } catch (err) {
      setError(err.message || "Save failed.");
    }
  };

  const handleAddNew = async () => {
    if (!newAdImage) {
      setError("Choose an image first.");
      return;
    }
    const ad = { id: null, image: newAdImage, startTime: "", endTime: "", locations: ["all"] };
    setAds((prev) => [...prev, ad]);
    setNewAdImage(AD_IMAGES[0] || "");
  };

  const handleUploadImage = async (file, idx) => {
    setError("");
    try {
      const up = await uploadImage(file, "ads");
      const url = up && (up.url || up.secure_url);
      if (!url) throw new Error("Upload failed.");
      setAds((prev) => prev.map((a, i) => (i === idx ? { ...a, image: url } : a)));
      setMessage("Image uploaded. Click Save changes to use it.");
    } catch (err) {
      setError(err.message || "Upload failed.");
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="font-display text-[24px] sm:text-[28px]" style={{ color: INK, fontWeight: 600 }}>Announcements</h1>
        <p className="mt-6 text-[15px]" style={{ color: MUTED }}>Loading announcements…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px]" style={{ color: INK, fontWeight: 600 }}>Announcements</h1>
          <p className="mt-1 text-[14px]" style={{ color: MUTED }}>Popup ads. Set the image, the time range, and which pages show the popup. Multiple locations are allowed.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Choose an ad image for a new popup"
            value={newAdImage}
            onChange={(e) => setNewAdImage(e.target.value)}
            className="px-3 py-2.5 rounded-lg text-[14px]"
            style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK }}
          >
            {AD_IMAGES.map((url) => (
              <option key={url} value={url}>Existing ad image</option>
            ))}
          </select>
          <button type="button" onClick={handleAddNew} className="press px-4 min-h-11 rounded-lg text-[14px] font-semibold" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}>
            Add new popup
          </button>
        </div>
      </div>

      {message && (
        <p className="mt-4 rounded-lg px-4 py-3 text-[14px] font-medium" role="status" style={{ backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46" }}>{message}</p>
      )}
      {error && (
        <p className="mt-4 rounded-lg px-4 py-3 text-[14px] font-medium" role="alert" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B" }}>{error}</p>
      )}

      <div className="mt-6 space-y-4">
        {ads.map((ad, idx) => (
          <div key={ad.id ?? `new-${idx}`} className="rounded-xl p-4" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {ad.image ? (
                  <img src={ad.image} alt="" className="w-16 h-16 object-cover rounded-lg" loading="lazy" decoding="async" style={{ border: `1px solid ${LINE}` }} />
                ) : (
                  <div className="w-16 h-16 rounded-lg flex items-center justify-center text-[12px]" style={{ backgroundColor: LIGHT, color: MUTED }}>No image</div>
                )}
                <span className="text-[14px] font-semibold" style={{ color: INK }}>{ad.id ? `Popup #${ad.id}` : "New popup (not saved yet)"}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  aria-label="Upload a new popup image"
                  onChange={async (e) => { const f = e.target.files && e.target.files[0]; if (f) await handleUploadImage(f, idx); e.target.value = ""; }}
                />
                <label className="press inline-flex items-center px-4 min-h-11 rounded-lg text-[14px] font-semibold cursor-pointer" style={{ backgroundColor: INK, color: "#ffffff" }}>
                  Upload image
                </label>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor={`ad-${idx}-start`} className="block text-[12px] font-semibold mb-1.5" style={{ color: MUTED }}>Start time</label>
                <input
                  id={`ad-${idx}-start`}
                  type="datetime-local"
                  value={toLocalInput(ad.startTime)}
                  onChange={(e) => setVal(idx, "startTime", e.target.value)}
                  className="w-full rounded-lg px-3 py-2.5 text-[14px] outline-none"
                  style={{ border: `1px solid ${LINE}`, backgroundColor: "#F4F6FA", color: INK }}
                />
              </div>
              <div>
                <label htmlFor={`ad-${idx}-end`} className="block text-[12px] font-semibold mb-1.5" style={{ color: MUTED }}>End time</label>
                <input
                  id={`ad-${idx}-end`}
                  type="datetime-local"
                  value={toLocalInput(ad.endTime)}
                  onChange={(e) => setVal(idx, "endTime", e.target.value)}
                  className="w-full rounded-lg px-3 py-2.5 text-[14px] outline-none"
                  style={{ border: `1px solid ${LINE}`, backgroundColor: "#F4F6FA", color: INK }}
                />
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[12px] font-semibold mb-1.5" style={{ color: MUTED }}>Locations (multiple allowed)</p>
              <div className="flex flex-wrap gap-2">
                {LOCATION_OPTIONS.map((opt) => {
                  const active = (ad.locations || []).includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleLocation(idx, opt.id)}
                      className="press px-3 min-h-11 rounded-lg text-[13px] font-semibold"
                      style={active
                        ? { backgroundColor: INK, color: "#ffffff" }
                        : { backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: MUTED }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => handleSave(ad, idx)} className="press btn-cta inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold" style={{ backgroundColor: GOLD, color: "#08182E" }}>
                Save changes
              </button>
              {ad.id && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await deleteAd(ad.id);
                    setAds((prev) => prev.filter((a) => a.id !== ad.id));
                    setMessage(`Deleted popup #${ad.id}.`);
                  } catch (err) {
                    setError(err.message || "Delete failed.");
                  }
                }}
                className="press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: "#DC2626" }}
              >
                Delete
              </button>
              )}
            </div>
          </div>
        ))}
        {ads.length === 0 && (
          <p className="text-[14px]" style={{ color: MUTED }}>No announcements yet. Add a new popup with Add new popup.</p>
        )}
      </div>
    </div>
  );
}
