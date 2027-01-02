import { Link } from "react-router-dom";
import { usePageMeta } from "../lib/seo";
import BrandLockup from "../components/BrandLockup";
import PageHeader from "../components/PageHeader";

const INK = "#0E2647";
const MUTED = "#4B5563";

export default function NotFound() {
  usePageMeta({
    title: "Page not found",
    description: "This page does not exist. Browse the Sadaat Electrical Store catalogue or contact the shop.",
    robots: "noindex, follow",
  });

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F4F6FA" }}>
      <PageHeader
        eyebrow="404"
        title="This page is not here"
        subtitle="The link may be old, or the address may have a typing mistake."
      />

      <section className="section-y">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="flex justify-center mb-6">
            <BrandLockup iconClass="h-12" wordmarkClass="w-44" gapClass="gap-3" />
          </div>
          <h2 className="section-title mb-3" style={{ color: INK }}>
            Try one of these pages
          </h2>
          <p className="text-sm mb-6" style={{ color: MUTED }}>
            Our full catalogue, the contact page and the home page are all one tap away.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/products"
              className="btn-cta hover:brightness-110"
              style={{ backgroundColor: INK, color: "#ffffff" }}
            >
              Browse products
            </Link>
            <Link
              to="/"
              className="btn-cta hover:bg-brand-blue-light"
              style={{ backgroundColor: "#ffffff", border: "1px solid #DCE3EE", color: INK }}
            >
              Go home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
