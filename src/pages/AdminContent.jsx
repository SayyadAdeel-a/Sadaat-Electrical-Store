import { useEffect, useRef, useState } from "react";
import { fetchPageContent, savePageContent, uploadImage, registerMediaImage } from "../lib/api";
import { DEFAULT_CONTENT, contentForPage } from "../lib/defaultContent";
import { clearSiteContentCache } from "../lib/siteContent";

// Marketing page editor. Admin picks Home / About / Contact, edits every
// text and image, saves. New photos are uploaded to Cloudinary (folder
// sadaat-electrical-store/site) and registered in the media library.

const INK = "#0E2647";
const NAVY = "#08182E";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";

const inputClass =
  "w-full rounded-lg px-3.5 py-2.5 text-[15px] outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent";
const inputStyle = { backgroundColor: "#F4F6FA", border: `1px solid ${LINE}`, color: INK };

const PAGE_TABS = [
  { id: "home", label: "Homepage" },
  { id: "about", label: "About page" },
  { id: "contact", label: "Contact page" },
];

const IMAGE_KEYS = {
  home: [
    ["heroImage", "Hero image"],
    ["catLightingImage", "Category: Lighting"],
    ["catSwitchesImage", "Category: Switches"],
    ["catWiringImage", "Category: Wiring"],
    ["catFansImage", "Category: Fans"],
    ["catAppliancesImage", "Category: Appliances"],
    ["catAccessoriesImage", "Category: Accessories"],
    ["feature1Image", "What we sell: Electrical goods"],
    ["feature2Image", "What we sell: LED Lighting"],
    ["feature3Image", "What we sell: Switches and Wiring"],
    ["offer1Image", "Offer banner: Lighting"],
    ["offer2Image", "Offer banner: Wiring"],
    ["range1Image", "Explore range: Solar"],
    ["range2Image", "Explore range: Chandeliers"],
    ["range3Image", "Explore range: Boards and breakers"],
    ["switchesImage", "Switches poster"],
    ["seasonSummerImage", "Hero card: Summer products"],
    ["seasonWinterImage", "Hero card: Winter products"],
  ],
  about: [
    ["heroImage", "Top photo"],
    ["sellImage", "Shop photo (What we sell)"],
    ["catLightingImage", "Category: Lighting"],
    ["catSwitchesImage", "Category: Switches"],
    ["catWiringImage", "Category: Wiring"],
    ["catFansImage", "Category: Fans"],
    ["catAppliancesImage", "Category: Appliances"],
    ["catAccessoriesImage", "Category: Accessories"],
    ["ctaImage", "Bottom photo (Visit the shop)"],
  ],
  contact: [["heroImage", "Top photo"]],
};

const TEXT_FIELDS = {
  home: [
    ["heroTitle", "Homepage heading", "input"],
    ["heroSubtitle", "Subheading under heading", "textarea"],
    ["heroPrimaryCta", "Main button text", "input"],
    ["heroSecondaryCta", "Second button text", "input"],
    ["seasonSummerTitle", "Summer card title", "input"],
    ["seasonSummerItems", "Summer card line", "input"],
    ["seasonWinterTitle", "Winter card title", "input"],
    ["seasonWinterItems", "Winter card line", "input"],
    ["categoriesTitle", "Category section heading", "input"],
    ["categoriesSubtitle", "Category section line", "input"],
    ["sellTitle", "What We Sell heading", "input"],
    ["sellSubtitle", "What We Sell line", "textarea"],
    ["feature1Title", "Card 1 title (Electrical goods)", "input"],
    ["feature1Desc", "Card 1 text", "textarea"],
    ["feature1Urdu", "Card 1 Urdu line", "input"],
    ["feature1Cta", "Card 1 button", "input"],
    ["feature2Title", "Card 2 title (LED Lighting)", "input"],
    ["feature2Desc", "Card 2 text", "textarea"],
    ["feature2Urdu", "Card 2 Urdu line", "input"],
    ["feature2Cta", "Card 2 button", "input"],
    ["feature3Title", "Card 3 title (Switches and Wiring)", "input"],
    ["feature3Desc", "Card 3 text", "textarea"],
    ["feature3Urdu", "Card 3 Urdu line", "input"],
    ["feature3Cta", "Card 3 button", "input"],
    ["summerTitle", "Summer section heading", "input"],
    ["summerBody", "Summer section text", "textarea"],
    ["offer1Title", "Offer 1 heading", "input"],
    ["offer1Body", "Offer 1 text", "input"],
    ["offer1Tag", "Offer 1 small tag", "input"],
    ["offer1Cta", "Offer 1 button", "input"],
    ["offer2Title", "Offer 2 heading", "input"],
    ["offer2Body", "Offer 2 text", "input"],
    ["offer2Tag", "Offer 2 small tag", "input"],
    ["offer2Cta", "Offer 2 button", "input"],
    ["rangeTitle", "Explore Our Range heading", "input"],
    ["range1Title", "Range card 1 title", "input"],
    ["range1Desc", "Range card 1 text", "textarea"],
    ["range2Title", "Range card 2 title", "input"],
    ["range2Desc", "Range card 2 text", "textarea"],
    ["range3Title", "Range card 3 title", "input"],
    ["range3Desc", "Range card 3 text", "textarea"],
    ["switchesTitle", "Switches section heading", "input"],
    ["switchesBody", "Switches section text", "textarea"],
    ["switchesCta", "Switches button", "input"],
    ["whyTitle", "Why Choose Us heading", "input"],
    ["whySubtitle", "Why Choose Us line", "input"],
    ["reason1Title", "Reason 1 title", "input"],
    ["reason1Desc", "Reason 1 text", "input"],
    ["reason2Title", "Reason 2 title", "input"],
    ["reason2Desc", "Reason 2 text", "input"],
    ["reason3Title", "Reason 3 title", "input"],
    ["reason3Desc", "Reason 3 text", "input"],
    ["reason4Title", "Reason 4 title", "input"],
    ["reason4Desc", "Reason 4 text", "input"],
    ["visitTitle", "Visit section heading", "input"],
    ["visitBody", "Visit section text", "textarea"],
    ["finalTitle", "Bottom heading", "input"],
    ["finalBody", "Bottom text", "textarea"],
  ],
  about: [
    ["heroTitle", "Page heading", "input"],
    ["heroBody", "Text under heading", "textarea"],
    ["sellTitle", "What we sell heading", "input"],
    ["sellBody1", "What we sell text 1", "textarea"],
    ["sellBody2", "What we sell text 2", "textarea"],
    ["groupsTitle", "Six groups heading", "input"],
    ["benefitsTitle", "Why buy from us heading", "input"],
    ["benefit1Title", "Card 1 title", "input"],
    ["benefit1Desc", "Card 1 text", "textarea"],
    ["benefit2Title", "Card 2 title", "input"],
    ["benefit2Desc", "Card 2 text", "textarea"],
    ["benefit3Title", "Card 3 title", "input"],
    ["benefit3Desc", "Card 3 text", "textarea"],
    ["ctaTitle", "Visit the shop heading", "input"],
    ["ctaBody", "Visit the shop text", "textarea"],
    ["ctaLocation", "Location line", "input"],
  ],
  contact: [
    ["heroTitle", "Page heading", "input"],
    ["heroBody", "Text under heading", "textarea"],
    ["cardCallText", "Call card title", "input"],
    ["cardWhatsappText", "WhatsApp card text", "input"],
    ["cardVisitText", "Visit card text", "input"],
    ["storeTitle", "Visit Our Store heading", "input"],
    ["hoursTitle", "Business Hours heading", "input"],
    ["faqTitle", "Common Questions heading", "input"],
    ["faq1Q", "Question 1", "input"],
    ["faq1A", "Answer 1", "textarea"],
    ["faq2Q", "Question 2", "input"],
    ["faq2A", "Answer 2", "textarea"],
    ["faq3Q", "Question 3", "input"],
    ["faq3A", "Answer 3", "textarea"],
    ["faq4Q", "Question 4", "input"],
    ["faq4A", "Answer 4", "textarea"],
    ["mapTitle", "Map heading", "input"],
    ["ctaTitle", "Bottom heading", "input"],
    ["ctaBody", "Bottom text", "textarea"],
  ],
};

export default function AdminContent() {
  const [page, setPage] = useState("home");
  const [values, setValues] = useState({ ...DEFAULT_CONTENT.home });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const pendingKey = useRef(null);
  const [uploadingKey, setUploadingKey] = useState("");

  const loadPage = (id) => {
    setPage(id);
    setLoading(true);
    setMessage("");
    setError("");
    fetchPageContent(id)
      .then((data) => {
        const saved = data && data.content ? data.content : data && data.pages ? data.pages[id] : null;
        setValues(contentForPage(id, saved));
      })
      .catch(() => setValues(contentForPage(id, null)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPage("home"); }, []);

  const setVal = (key, val) => setValues((v) => ({ ...v, [key]: val }));

  const pickImage = (key) => {
    pendingKey.current = key;
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.click();
    }
  };

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    const key = pendingKey.current;
    if (!file || !key) return;
    setError("");
    setMessage("");
    setUploadingKey(key);
    try {
      // Upload straight to Cloudinary (site folder), then preview it.
      const up = await uploadImage(file, "site");
      const url = up && (up.url || up.secure_url);
      if (!url) throw new Error("Upload failed. Try again.");
      setVal(key, url);
      // Register it in the media library even before Save is pressed.
      try { await registerMediaImage(url, page); } catch { /* library only */ }
      setMessage("Image uploaded to Cloudinary. Press Save changes to publish it.");
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploadingKey("");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await savePageContent(page, values);
      clearSiteContentCache();
      setMessage("Saved. The live page now shows the new text and photos.");
    } catch (err) {
      setError(err.message || "Save failed. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="font-display text-[24px] sm:text-[28px]" style={{ color: INK, fontWeight: 600 }}>Marketing pages</h1>
        <p className="mt-6 text-[15px]" style={{ color: MUTED }}>Loading page content…</p>
      </div>
    );
  }

  const images = IMAGE_KEYS[page] || [];
  const fields = TEXT_FIELDS[page] || [];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px]" style={{ color: INK, fontWeight: 600 }}>Marketing pages</h1>
          <p className="mt-1 text-[14px]" style={{ color: MUTED }}>Change the words and photos on the homepage, About and Contact pages. New photos go to Cloudinary.</p>
        </div>
        <a
          href={page === "home" ? "/" : page === "about" ? "/about" : "/contact"}
          target="_blank"
          rel="noreferrer"
          className="press btn-cta inline-flex items-center gap-2 px-5 min-h-11 rounded-lg text-[15px] font-semibold"
          style={{ backgroundColor: "#F5A218", color: NAVY }}
        >
          View live page
        </a>
      </div>

      {/* Page tabs */}
      <div className="mt-6 rounded-xl p-2 flex flex-wrap gap-2" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }} role="tablist" aria-label="Choose page">
        {PAGE_TABS.map((tab) => {
          const active = page === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => loadPage(tab.id)}
              className={`press px-4 min-h-11 rounded-lg text-[14px] font-semibold ${active ? "" : "hover:bg-[#FDF1DE]"}`}
              style={active ? { backgroundColor: INK, color: "#ffffff" } : { color: MUTED }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {message && (
        <p className="mt-4 rounded-lg px-4 py-3 text-[14px] font-medium" role="status" style={{ backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46" }}>{message}</p>
      )}
      {error && (
        <p className="mt-4 rounded-lg px-4 py-3 text-[14px] font-medium" role="alert" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B" }}>{error}</p>
      )}

      {/* Images */}
      <section aria-labelledby="cms-images" className="mt-6 rounded-xl p-4 sm:p-6" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}>
        <h2 id="cms-images" className="font-display text-[18px]" style={{ color: INK, fontWeight: 600 }}>Photos on this page</h2>
        <p className="mt-1 text-[13px]" style={{ color: MUTED }}>On a phone you can take a photo with the camera button. Photos are stored in Cloudinary, not in the database.</p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map(([key, label]) => (
            <div key={key} className="rounded-xl overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
              <div className="relative" style={{ backgroundColor: LIGHT }}>
                {values[key] ? (
                  <img src={values[key]} alt="" className="w-full h-40 object-cover" loading="lazy" decoding="async" />
                ) : (
                  <div className="w-full h-40 flex items-center justify-center text-[13px]" style={{ color: MUTED }}>No photo</div>
                )}
                {uploadingKey === key && (
                  <span className="absolute inset-0 flex items-center justify-center text-[13px] font-semibold" style={{ backgroundColor: "rgba(14,38,71,0.72)", color: "#ffffff" }}>Uploading…</span>
                )}
              </div>
              <div className="p-3">
                <p className="text-[14px] font-semibold" style={{ color: INK }}>{label}</p>
                <p className="text-[12px] break-all mt-0.5" style={{ color: MUTED }}>{values[key] || "No image link"}</p>
                <button
                  type="button"
                  onClick={() => pickImage(key)}
                  disabled={uploadingKey === key}
                  className="press inline-flex items-center justify-center mt-3 px-4 min-h-11 w-full rounded-lg text-[14px] font-semibold disabled:opacity-60"
                  style={{ backgroundColor: INK, color: "#ffffff" }}
                >
                  {uploadingKey === key ? "Uploading…" : "Change photo"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Texts */}
      <section aria-labelledby="cms-texts" className="mt-6 rounded-xl p-4 sm:p-6 mb-6" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}>
        <h2 id="cms-texts" className="font-display text-[18px]" style={{ color: INK, fontWeight: 600 }}>Words on this page</h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map(([key, label, kind]) => {
            const id = `cms-${page}-${key}`;
            return (
              <div key={key} className={kind === "textarea" ? "md:col-span-2" : ""}>
                <label htmlFor={id} className="block text-[14px] font-semibold mb-1.5" style={{ color: INK }}>{label}</label>
                {kind === "textarea" ? (
                  <textarea
                    id={id}
                    name={key}
                    rows={3}
                    value={values[key] || ""}
                    onChange={(e) => setVal(key, e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                ) : (
                  <input
                    id={id}
                    name={key}
                    type="text"
                    value={values[key] || ""}
                    onChange={(e) => setVal(key, e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-5 flex flex-wrap items-center gap-3" style={{ borderTop: `1px solid ${LINE}` }}>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="press btn-cta inline-flex items-center justify-center px-6 min-h-11 rounded-lg text-[15px] font-semibold disabled:opacity-60"
            style={{ backgroundColor: "#F5A218", color: NAVY }}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            onClick={() => loadPage(page)}
            className="press inline-flex items-center justify-center px-6 min-h-11 rounded-lg text-[15px] font-semibold"
            style={{ backgroundColor: LIGHT, color: INK }}
          >
            Reset to saved
          </button>
          <p className="text-[13px]" style={{ color: MUTED }}>Phone number, email, address and shop hours stay in the store settings. Change them in the site code.</p>
        </div>
      </section>

      {/* Hidden file input. On phones the browser shows a camera choice. */}
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Upload photo" onChange={onFile} />
    </div>
  );
}
