import { useEffect, useRef, useState } from "react";
import { fetchPageContent, savePageContent, uploadImage, registerMediaImage } from "../lib/api";
import { DEFAULT_CONTENT, contentForPage } from "../lib/defaultContent";
import { clearSiteContentCache } from "../lib/siteContent";

// Marketing page editor. Admin picks a page and one section, edits its words
// and photos in a compact panel, and saves.

const INK = "#0E2647";
const NAVY = "#08182E";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";

const inputClass =
  "w-full rounded-lg px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent";
const inputStyle = { backgroundColor: "#F4F6FA", border: `1px solid ${LINE}`, color: INK };

const PAGE_TABS = [
  { id: "home", label: "Homepage", path: "/" },
  { id: "about", label: "About page", path: "/about" },
  { id: "contact", label: "Contact page", path: "/contact" },
];

const CATEGORY_IMAGES = [
  ["catLightingImage", "Lighting"],
  ["catSwitchesImage", "Switches"],
  ["catWiringImage", "Wiring"],
  ["catFansImage", "Fans"],
  ["catAppliancesImage", "Appliances"],
  ["catAccessoriesImage", "Accessories"],
];

const SECTIONS = {
  home: [
    {
      id: "banner",
      title: "Top banner",
      hint: "The first thing visitors see.",
      images: [["heroImage", "Banner photo"]],
      fields: [
        ["heroTitle", "Heading", "input"],
        ["heroSubtitle", "Subheading", "textarea"],
      ],
    },
    {
      id: "categories",
      title: "Shop by category",
      hint: "The six category cards and their photos.",
      images: CATEGORY_IMAGES,
      fields: [
        ["categoriesTitle", "Section heading", "input"],
        ["categoriesSubtitle", "Section line", "input"],
      ],
    },
    {
      id: "arrivals",
      title: "New arrivals",
      hint: "Heading above the latest products.",
      fields: [
        ["arrivalsTitle", "Heading", "input"],
        ["arrivalsSubtitle", "Line under heading", "input"],
      ],
    },
    {
      id: "how",
      title: "How ordering works",
      hint: "The three steps customers follow to order.",
      fields: [
        ["howTitle", "Section heading", "input"],
        ["howSubtitle", "Line under heading", "input"],
        ["step1Title", "Step 1 title", "input"],
        ["step1Desc", "Step 1 text", "textarea"],
        ["step2Title", "Step 2 title", "input"],
        ["step2Desc", "Step 2 text", "textarea"],
        ["step3Title", "Step 3 title", "input"],
        ["step3Desc", "Step 3 text", "textarea"],
      ],
    },
    {
      id: "gallery",
      title: "Store gallery",
      hint: "Photos of the real shop shelves.",
      fields: [
        ["storeTitle", "Heading", "input"],
        ["storeSubtitle", "Line under heading", "input"],
      ],
    },
    {
      id: "bulk",
      title: "Bulk supply banner",
      hint: "For contractors and shops buying in quantity.",
      images: [["bulkImage", "Banner photo"]],
      fields: [
        ["bulkTitle", "Heading", "input"],
        ["bulkBody", "Paragraph", "textarea"],
        ["bulkCta", "Button text", "input"],
      ],
    },
    {
      id: "why",
      title: "Why choose us",
      hint: "Four reasons shown on the homepage.",
      fields: [
        ["whyTitle", "Section heading", "input"],
        ["whySubtitle", "Line under heading", "input"],
        ["reason1Title", "Reason 1 title", "input"],
        ["reason1Desc", "Reason 1 text", "input"],
        ["reason2Title", "Reason 2 title", "input"],
        ["reason2Desc", "Reason 2 text", "input"],
        ["reason3Title", "Reason 3 title", "input"],
        ["reason3Desc", "Reason 3 text", "input"],
        ["reason4Title", "Reason 4 title", "input"],
        ["reason4Desc", "Reason 4 text", "input"],
      ],
    },
    {
      id: "visit",
      title: "Visit our store",
      hint: "Invitation to drop by the shop.",
      fields: [
        ["visitTitle", "Heading", "input"],
        ["visitBody", "Paragraph", "textarea"],
      ],
    },
    {
      id: "cta",
      title: "Bottom call-to-action",
      hint: "The last block on the homepage.",
      fields: [
        ["finalTitle", "Heading", "input"],
        ["finalBody", "Paragraph", "textarea"],
      ],
    },
  ],
  about: [
    {
      id: "banner",
      title: "Top banner",
      hint: "The page heading and photo.",
      images: [["heroImage", "Banner photo"]],
      fields: [
        ["heroTitle", "Heading", "input"],
        ["heroBody", "Intro text", "textarea"],
      ],
    },
    {
      id: "sell",
      title: "What we sell",
      hint: "The shop photo and intro paragraphs.",
      images: [["sellImage", "Shop photo"]],
      fields: [
        ["sellTitle", "Heading", "input"],
        ["sellBody1", "Paragraph 1", "textarea"],
        ["sellBody2", "Paragraph 2", "textarea"],
      ],
    },
    {
      id: "categories",
      title: "Shop by category",
      hint: "Category photos shown on the About page.",
      images: CATEGORY_IMAGES,
      fields: [["groupsTitle", "Section heading", "input"]],
    },
    {
      id: "benefits",
      title: "Why buy from us",
      hint: "Three reason cards.",
      fields: [
        ["benefitsTitle", "Section heading", "input"],
        ["benefit1Title", "Card 1 title", "input"],
        ["benefit1Desc", "Card 1 text", "textarea"],
        ["benefit2Title", "Card 2 title", "input"],
        ["benefit2Desc", "Card 2 text", "textarea"],
        ["benefit3Title", "Card 3 title", "input"],
        ["benefit3Desc", "Card 3 text", "textarea"],
      ],
    },
    {
      id: "visit",
      title: "Visit the shop",
      hint: "Closing photo and directions.",
      images: [["ctaImage", "Visit photo"]],
      fields: [
        ["ctaTitle", "Heading", "input"],
        ["ctaBody", "Paragraph", "textarea"],
        ["ctaLocation", "Location line", "input"],
      ],
    },
  ],
  contact: [
    {
      id: "banner",
      title: "Top banner",
      hint: "The page heading and photo.",
      images: [["heroImage", "Banner photo"]],
      fields: [
        ["heroTitle", "Heading", "input"],
        ["heroBody", "Intro text", "textarea"],
      ],
    },
    {
      id: "cards",
      title: "Contact cards",
      hint: "Call, WhatsApp and visit cards.",
      fields: [
        ["cardCallText", "Call card text", "input"],
        ["cardWhatsappText", "WhatsApp card text", "input"],
        ["cardVisitText", "Visit card text", "input"],
      ],
    },
    {
      id: "store",
      title: "Visit our store",
      hint: "Heading above the shop address.",
      fields: [["storeTitle", "Heading", "input"]],
    },
    {
      id: "hours",
      title: "Business hours",
      hint: "Heading above the opening times.",
      fields: [["hoursTitle", "Heading", "input"]],
    },
    {
      id: "faq",
      title: "Common questions",
      hint: "Four questions and answers.",
      fields: [
        ["faqTitle", "Section heading", "input"],
        ["faq1Q", "Question 1", "input"],
        ["faq1A", "Answer 1", "textarea"],
        ["faq2Q", "Question 2", "input"],
        ["faq2A", "Answer 2", "textarea"],
        ["faq3Q", "Question 3", "input"],
        ["faq3A", "Answer 3", "textarea"],
        ["faq4Q", "Question 4", "input"],
        ["faq4A", "Answer 4", "textarea"],
      ],
    },
    {
      id: "map",
      title: "Map",
      hint: "Heading above the map.",
      fields: [["mapTitle", "Heading", "input"]],
    },
    {
      id: "cta",
      title: "Bottom call-to-action",
      hint: "The last block on the Contact page.",
      fields: [
        ["ctaTitle", "Heading", "input"],
        ["ctaBody", "Paragraph", "textarea"],
      ],
    },
  ],
};

export default function AdminContent() {
  const [page, setPage] = useState("home");
  const [values, setValues] = useState({ ...DEFAULT_CONTENT.home });
  const [baseline, setBaseline] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sectionId, setSectionId] = useState("banner");
  const fileRef = useRef(null);
  const pendingKey = useRef(null);
  const [uploadingKey, setUploadingKey] = useState("");

  const dirty = JSON.stringify(values) !== baseline;

  const applyValues = (id, next) => {
    const filled = contentForPage(id, next);
    setValues(filled);
    setBaseline(JSON.stringify(filled));
  };

  const loadPage = (id, skipConfirm = false) => {
    if (!skipConfirm && dirty && id !== page && !window.confirm("You have unsaved changes on this page. Discard them?")) {
      return;
    }
    setPage(id);
    setLoading(true);
    setMessage("");
    setError("");
    setSectionId((SECTIONS[id][0] && SECTIONS[id][0].id) || "banner");
    fetchPageContent(id)
      .then((data) => {
        const saved = data && data.content ? data.content : data && data.pages ? data.pages[id] : null;
        applyValues(id, saved);
      })
      .catch(() => applyValues(id, null))
      .finally(() => setLoading(false));
  };

  // Initial load only; page switches call loadPage directly.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadPage("home", true); }, []);

  const setVal = (key, val) => {
    setValues((v) => ({ ...v, [key]: val }));
    setMessage("");
  };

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
      const up = await uploadImage(file, "site");
      const url = up && (up.url || up.secure_url);
      if (!url) throw new Error("Upload failed. Try again.");
      setValues((v) => ({ ...v, [key]: url }));
      try { await registerMediaImage(url, page); } catch { /* library only */ }
      setMessage("Photo uploaded. Press Save to publish it.");
    } catch (err) {
      setError(err.message || "Photo upload failed.");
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
      setBaseline(JSON.stringify(values));
      setMessage("Saved. The live page now shows your changes.");
    } catch (err) {
      setError(err.message || "Save failed. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold" style={{ color: INK }}>Marketing pages</h1>
        <p className="mt-6 text-[15px]" style={{ color: MUTED }}>Loading page content…</p>
      </div>
    );
  }

  const sections = SECTIONS[page] || [];
  const section = sections.find((s) => s.id === sectionId) || sections[0];
  const currentTab = PAGE_TABS.find((t) => t.id === page) || PAGE_TABS[0];
  const statusText = message || error || (dirty ? "You have unsaved changes." : "No unsaved changes.");
  const statusColor = message ? "#065F46" : error ? "#991B1B" : dirty ? "#92400E" : MUTED;

  return (
    <div className="flex flex-col lg:h-[calc(100vh-5.5rem)] lg:min-h-[560px]">
      {/* Header + actions */}
      <div className="shrink-0 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] sm:text-[30px] font-bold" style={{ color: INK }}>Marketing pages</h1>
          <p className="mt-0.5 text-[14px]" style={{ color: MUTED }}>
            Pick a page and a section, edit its words or photo, then Save.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] mr-1" role="status" style={{ color: statusColor }}>{statusText}</span>
          <a
            href={currentTab.path}
            target="_blank"
            rel="noreferrer"
            className="press inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-lg text-[13px] font-semibold"
            style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
          >
            Open live
          </a>
          <button
            type="button"
            onClick={() => loadPage(page, true)}
            disabled={!dirty || saving}
            className="press inline-flex items-center justify-center px-4 min-h-10 rounded-lg text-[13px] font-semibold disabled:opacity-40"
            style={{ backgroundColor: LIGHT, color: INK }}
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty || saving}
            className="press inline-flex items-center justify-center px-5 min-h-10 rounded-lg text-[13px] font-semibold disabled:opacity-40"
            style={{ backgroundColor: "#F5A218", color: NAVY }}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {/* Page + section pickers */}
      <div className="shrink-0 mt-4 space-y-2">
        <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }} role="tablist" aria-label="Choose page">
          {PAGE_TABS.map((tab) => {
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => loadPage(tab.id)}
                className="press px-3.5 min-h-9 rounded-md text-[13px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00]"
                style={active ? { backgroundColor: INK, color: "#ffffff" } : { color: MUTED }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible pb-1" role="tablist" aria-label="Choose section">
          {sections.map((s) => {
            const active = section && s.id === section.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSectionId(s.id)}
                className="press shrink-0 px-3.5 min-h-9 rounded-lg text-[13px] font-semibold whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00]"
                style={active
                  ? { backgroundColor: LIGHT, color: INK, border: `1px solid ${INK}` }
                  : { backgroundColor: "#ffffff", color: MUTED, border: `1px solid ${LINE}` }}
              >
                {s.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section editor */}
      <div className="mt-4 flex-1 min-h-0 flex">
        <section
          aria-label="Section editor"
          className="rounded-xl flex flex-col flex-1 min-h-0 w-full"
          style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}
        >
          <div className="shrink-0 px-4 py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
            <h2 className="font-display text-[18px] font-semibold" style={{ color: INK }}>{section.title}</h2>
            <p className="text-[13px]" style={{ color: MUTED }}>{section.hint}</p>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
            {section.images && section.images.length > 0 && (
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] mb-2" style={{ color: MUTED }}>Photos</h3>
                <div className={`grid gap-3 ${section.images.length > 2 ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : section.images.length === 1 ? "grid-cols-1 sm:max-w-sm" : "grid-cols-2 lg:grid-cols-4"}`}>
                  {section.images.map(([key, label]) => (
                    <div key={key} className="rounded-lg overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
                      <div className="relative" style={{ backgroundColor: LIGHT }}>
                        {values[key] ? (
                          <img src={values[key]} alt={label} className="w-full aspect-[4/3] object-cover" loading="lazy" decoding="async" />
                        ) : (
                          <div className="w-full aspect-[4/3] flex items-center justify-center text-[12px]" style={{ color: MUTED }}>No photo</div>
                        )}
                        {uploadingKey === key && (
                          <span className="absolute inset-0 flex items-center justify-center text-[12px] font-semibold" style={{ backgroundColor: "rgba(14,38,71,0.72)", color: "#ffffff" }}>Uploading…</span>
                        )}
                        <button
                          type="button"
                          onClick={() => pickImage(key)}
                          disabled={uploadingKey === key}
                          className="press absolute inset-0 flex items-end justify-center pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A218]"
                          style={{ backgroundColor: "rgba(8,24,46,0.14)" }}
                        >
                          <span className="px-2.5 py-1 rounded-md text-[12px] font-semibold shadow" style={{ backgroundColor: INK, color: "#ffffff" }}>
                            {uploadingKey === key ? "Uploading…" : "Change photo"}
                          </span>
                        </button>
                      </div>
                      <p className="px-2 py-1.5 text-[12px] font-semibold truncate" style={{ color: INK }} title={label}>{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.fields && section.fields.length > 0 && (
              <div className={section.images && section.images.length > 0 ? "mt-4" : ""}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] mb-2" style={{ color: MUTED }}>Words</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {section.fields.map(([key, label, kind]) => {
                    const id = `cms-${page}-${key}`;
                    return (
                      <div key={key} className={kind === "textarea" ? "md:col-span-2" : ""}>
                        <label htmlFor={id} className="block text-[12px] font-semibold mb-1" style={{ color: INK }}>{label}</label>
                        {kind === "textarea" ? (
                          <textarea
                            id={id}
                            name={key}
                            rows={2}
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
              </div>
            )}
          </div>
        </section>
      </div>

      <p className="shrink-0 mt-2 text-[12px]" style={{ color: MUTED }}>
        Phone number, email, address and shop hours stay in the store settings.
      </p>

      {/* Hidden file input. On phones the browser shows a camera choice. */}
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Upload photo" onChange={onFile} />
    </div>
  );
}
