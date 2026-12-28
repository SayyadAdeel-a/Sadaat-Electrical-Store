import { Link } from "react-router-dom";
import BrandLockup from "./BrandLockup";
import { STORE } from "../lib/store";

const NAVY = "#08182E";
const LINE = "rgba(255,255,255,0.12)";
const TEXT = "rgba(255,255,255,0.66)";

const shopLinks = [
  { name: "All Products", path: "/products" },
  { name: "Lighting", path: "/products?category=lighting" },
  { name: "Switches and Sockets", path: "/products?category=switches" },
  { name: "Wiring", path: "/products?category=wiring" },
  { name: "Fans", path: "/products?category=fans" },
  { name: "Home Appliances", path: "/products?category=appliances" },
  { name: "Accessories", path: "/products?category=accessories" },
];

const companyLinks = [
  { name: "About Us", path: "/about" },
  { name: "Contact", path: "/contact" },
  { name: "Privacy Policy", path: "/privacy" },
  { name: "Terms and Conditions", path: "/terms" },
];

function Icon({ name, size = 18 }) {
  const paths = {
    facebook: "M17 2h-3a5 5 0 00-5 5v3H6v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z",
    chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
    location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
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
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center min-h-8 transition-colors hover:text-white"
      style={{ color: TEXT }}
    >
      {children}
    </Link>
  );
}

export default function Footer() {
  return (
    <footer style={{ backgroundColor: NAVY }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="flex flex-col gap-4">
          <Link to="/" aria-label="Sadaat Electrical Store — home" className="self-start inline-flex rounded-lg bg-white p-3.5">
            <BrandLockup iconClass="h-12" wordmarkClass="w-44" gapClass="gap-3" alt="" />
          </Link>
          <p className="text-[14px] leading-[22px]" style={{ color: TEXT }}>
            Lighting, wiring, switches, fans and home appliances in Saidu Sharif, Swat.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://www.facebook.com/SadaatElectricalStore"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-11 h-11 rounded-full flex items-center justify-center transition-colors hover:bg-white hover:text-[#08182E]"
              style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#ffffff" }}
            >
              <Icon name="facebook" size={18} />
            </a>
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-11 h-11 rounded-full flex items-center justify-center transition-colors hover:bg-white hover:text-[#08182E]"
              style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#ffffff" }}
            >
              <Icon name="chat" size={18} />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-display text-[16px] mb-1" style={{ color: "#ffffff", fontWeight: 600 }}>
            Quick Links
          </h3>
          {shopLinks.map((link) => (
            <FooterLink key={link.name} to={link.path}>
              {link.name}
            </FooterLink>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="font-display text-[16px] mb-1" style={{ color: "#ffffff", fontWeight: 600 }}>
            Company
          </h3>
          {companyLinks.map((link) => (
            <FooterLink key={link.name} to={link.path}>
              {link.name}
            </FooterLink>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-display text-[16px]" style={{ color: "#ffffff", fontWeight: 600 }}>
            Contact Us
          </h3>
          <ul className="flex flex-col gap-2 text-[14px]" style={{ color: TEXT }}>
            <li className="flex items-start gap-2">
              <span className="mt-0.5" style={{ color: TEXT }}>
                <Icon name="location" size={18} />
              </span>
              <span>Saidu Sharif, Khyber Pakhtunkhwa, Pakistan</span>
            </li>
            <li className="flex items-center gap-2">
              <span style={{ color: TEXT }}>
                <Icon name="phone" size={18} />
              </span>
              <a href={`tel:${STORE.phone}`} className="inline-flex items-center min-h-8 tabular-nums transition-colors hover:text-white">
                {STORE.phoneLabel}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <span style={{ color: TEXT }}>
                <Icon name="mail" size={18} />
              </span>
              <a href={`mailto:${STORE.email}`} className="inline-flex items-center min-h-8 transition-colors hover:text-white">
                {STORE.email}
              </a>
            </li>
          </ul>
          <div className="pt-1">
            <p className="text-[12px] font-semibold mb-2" style={{ color: "#ffffff" }}>
              We Accept
            </p>
            <div className="flex flex-wrap gap-2">
              {["Cash on Delivery", "Bank Transfer"].map((pay) => (
                <span
                  key={pay}
                  className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-semibold"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", border: `1px solid ${LINE}`, color: "#ffffff" }}
                >
                  {pay}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${LINE}` }}>
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20 md:pb-4 pr-16 lg:pr-60 flex flex-wrap items-center justify-between gap-4 text-[12px]"
          style={{ color: TEXT }}
        >
          <p>Copyright 2026 Sadaat Electrical Store</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.facebook.com/SadaatElectricalStore"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Facebook
            </a>
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
