import { Link } from "react-router-dom";
import { usePageMeta } from "../lib/seo";

const INK = "#0E2647";
const MUTED = "#4B5563";
const MIST = "#C9D4E3";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";

// Shared page for the privacy and terms text. Both pages keep the same design.
export default function LegalPage({ eyebrow, title, intro, updated, sections, description }) {
  usePageMeta({ title, description });

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F4F6FA" }}>
      <section
        className="relative py-8 lg:py-10 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0E2647 0%, #08182E 100%)" }}
      >
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6 text-center">
          <span
            className="inline-block px-4 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full mb-6"
            style={{ backgroundColor: "rgba(14,38,71,0.2)", color: GOLD }}
          >
            {eyebrow}
          </span>
          <h1 className="text-2xl lg:text-3xl font-semibold text-white mb-3">{title}</h1>
          <p className="text-base max-w-xl mx-auto" style={{ color: MIST }}>
            {intro}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="max-w-3xl mx-auto px-4 lg:px-6">
          <div
            className="rounded-xl p-6 sm:p-8 bg-white"
            style={{ border: `1px solid ${LINE}`, boxShadow: "0 4px 20px -2px rgba(14, 38, 71, 0.08)" }}
          >
            <p className="text-xs font-semibold tracking-wider uppercase mb-6" style={{ color: MUTED }}>
              Last updated: {updated}
            </p>

            <div className="space-y-7">
              {sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="text-lg font-semibold mb-2" style={{ color: INK }}>
                    {section.heading}
                  </h2>
                  {section.body?.map((text) => (
                    <p key={text} className="text-sm leading-relaxed mb-2" style={{ color: MUTED }}>
                      {text}
                    </p>
                  ))}
                  {section.list && (
                    <ul className="mt-2 space-y-1.5">
                      {section.list.map((item) => (
                        <li key={item} className="text-sm leading-relaxed flex gap-2" style={{ color: MUTED }}>
                          <span aria-hidden="true" style={{ color: GOLD }}>•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div
              className="mt-8 pt-6 flex flex-wrap gap-3"
              style={{ borderTop: `1px solid ${LINE}` }}
            >
              <Link
                to="/contact"
                className="btn-cta hover:brightness-110"
                style={{ backgroundColor: INK, color: "#ffffff" }}
              >
                Contact the store
              </Link>
              <Link
                to="/products"
                className="btn-cta hover:bg-brand-blue-light"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
              >
                Browse products
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
