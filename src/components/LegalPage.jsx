import { Link } from "react-router-dom";
import { usePageMeta } from "../lib/seo";
import PageHeader from "./PageHeader";

const INK = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";

// Shared page for the privacy and terms text. Both pages keep the same design.
export default function LegalPage({ title, intro, updated, sections, description }) {
  usePageMeta({ title, description });

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F4F6FA" }}>
      <PageHeader eyebrow="Legal" title={title} subtitle={intro} />

      <section className="section-y">
        <div className="max-w-3xl mx-auto px-4 lg:px-6">
          <div
            className="rounded-xl p-6 sm:p-8 bg-white"
            style={{ border: `1px solid ${LINE}` }}
          >
            <p className="text-xs font-semibold  mb-6" style={{ color: MUTED }}>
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
