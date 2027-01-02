import { Link } from "react-router-dom";
import BrandLockup from "./BrandLockup";
import { STORE, HOURS_TEXT } from "../lib/store";

const NAVY = "#08182E";
const LINE = "rgba(255,255,255,0.12)";
const TEXT = "rgba(255,255,255,0.68)";
const LABEL = "#93A4BB";
const WHITE = "#ffffff";
const WHATSAPP = "#15803D";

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
    clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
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
      className="inline-flex items-center min-h-9 text-[14px] transition-colors hover:text-white"
      style={{ color: TEXT }}
    >
      {children}
    </Link>
  );
}

function FooterHeading({ children }) {
  return (
    <h3
      className="text-[13px] font-semibold uppercase tracking-[0.1em] mb-3"
      style={{ color: LABEL }}
    >
      {children}
    </h3>
  );
}

export default function Footer() {
  return (
    <footer style={{ backgroundColor: NAVY }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-14 pb-10 lg:pb-12">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 lg:gap-x-8">
          <div className="col-span-2 lg:col-span-4 flex flex-col items-start gap-4">
            <Link to="/" aria-label="Sadaat Electrical Store — home" className="inline-flex">
              <span className="inline-flex" style={{ filter: "brightness(0) invert(1)" }}>
                <BrandLockup iconClass="h-11" wordmarkClass="w-44" gapClass="gap-3" alt="" />
              </span>
            </Link>
            <p className="text-[14px] leading-[22px] max-w-sm" style={{ color: TEXT }}>
              Lighting, wiring, switches, fans and home appliances in Saidu Sharif, Swat.
              Sealed stock, wholesale and retail prices, same-day delivery.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://www.facebook.com/SadaatElectricalStore"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sadaat Electrical Store on Facebook"
                className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors hover:bg-white hover:text-[#08182E]"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: `1px solid ${LINE}`, color: WHITE }}
              >
                <Icon name="facebook" size={18} />
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Sadaat Electrical Store on WhatsApp"
                className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors hover:bg-white hover:text-[#08182E]"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: `1px solid ${LINE}`, color: WHITE }}
              >
                <Icon name="chat" size={18} />
              </a>
            </div>
          </div>

          <nav aria-label="Shop" className="col-span-1 lg:col-span-2">
            <FooterHeading>Shop</FooterHeading>
            <ul className="flex flex-col">
              {shopLinks.map((link) => (
                <li key={link.name}>
                  <FooterLink to={link.path}>{link.name}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="col-span-1 lg:col-span-2">
            <FooterHeading>Company</FooterHeading>
            <ul className="flex flex-col">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <FooterLink to={link.path}>{link.name}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 lg:col-span-4">
            <FooterHeading>Visit the Store</FooterHeading>
            <ul className="flex flex-col gap-2.5 text-[14px]" style={{ color: TEXT }}>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5" style={{ color: LABEL }}>
                  <Icon name="location" size={17} />
                </span>
                <span>Faizabad Rd, Saidu Sharif, Swat, Khyber Pakhtunkhwa</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5" style={{ color: LABEL }}>
                  <Icon name="clock" size={17} />
                </span>
                <span>{HOURS_TEXT}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span style={{ color: LABEL }}>
                  <Icon name="phone" size={17} />
                </span>
                <a
                  href={`tel:${STORE.phone}`}
                  className="inline-flex items-center min-h-8 tabular-nums transition-colors hover:text-white"
                >
                  {STORE.phoneLabel}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <span style={{ color: LABEL }}>
                  <Icon name="mail" size={17} />
                </span>
                <a
                  href={`mailto:${STORE.email}`}
                  className="inline-flex items-center min-h-8 transition-colors hover:text-white"
                >
                  {STORE.email}
                </a>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <a
                href={`tel:${STORE.phone}`}
                className="press inline-flex items-center justify-center gap-2 px-4 min-h-10 rounded-lg text-[13px] font-semibold"
                style={{ backgroundColor: "#ffffff", color: NAVY }}
              >
                <Icon name="phone" size={17} />
                Call the store
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex items-center justify-center gap-2 px-4 min-h-10 rounded-lg text-[13px] font-semibold"
                style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
              >
                <Icon name="chat" size={17} />
                WhatsApp
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-[12px] font-semibold mr-1" style={{ color: LABEL }}>
                We accept
              </span>
              {["Cash on Delivery", "Bank Transfer"].map((pay) => (
                <span
                  key={pay}
                  className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-semibold"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", border: `1px solid ${LINE}`, color: WHITE }}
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
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-center sm:text-left"
          style={{ color: TEXT }}
        >
          <p>© 2026 Sadaat Electrical Store · Faizabad Rd, Saidu Sharif</p>
          <p>Serving Mingora, Saidu Sharif and all of Swat</p>
        </div>
      </div>
    </footer>
  );
}
