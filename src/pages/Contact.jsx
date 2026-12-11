import { STORE, getOpenState, hourRows } from "../lib/store";
import { usePageMeta } from "../lib/seo";
import { track } from "../lib/track";

const INK = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const WASH = "#F7F9FC";
const MIST = "#C9D4E3";
const WHATSAPP = "#15803D";
const GOLD = "#F5A218";
const CARD = "0 4px 20px rgba(0,0,0,0.08)";

const faqs = [
  {
    q: "What products do you sell?",
    a: "We offer a complete range of electrical products including light bulbs, LED fixtures, sockets, switches, wires & cables, ceiling fans, exhaust fans, home appliances, and accessories.",
  },
  {
    q: "Do you offer bulk/wholesale pricing?",
    a: "Yes! We offer competitive bulk pricing for contractors, electricians, and businesses. Contact us directly for a custom quote.",
  },
  {
    q: "Can I visit the store?",
    a: "Yes! We welcome customers to visit our store on Faizabad Road, Saidu Sharif. Come see our products in person.",
  },
  {
    q: "Do you provide installation services?",
    a: "We can point you to electricians in the area for installation. Ask our staff for more details.",
  },
];

function Icon({ name, size = 20 }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

function WhatsAppIcon({ className = "" }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function Contact() {
  usePageMeta({
    title: "Contact and store location",
    description: `Visit ${STORE.name} at ${STORE.address}. Open 8 AM to 7 PM, Friday closed. Call ${STORE.phoneLabel} or send a WhatsApp message.`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ElectronicsStore",
      name: STORE.name,
      image: "/sadaat-logo-full.webp",
      telephone: STORE.phone,
      email: STORE.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Faizabad Rd",
        addressLocality: "Saidu Sharif",
        postalCode: "19130",
        addressCountry: "PK",
      },
      geo: { "@type": "GeoCoordinates", latitude: 34.758801, longitude: 72.3527794 },
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"], opens: "08:00", closes: "19:00" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday"], opens: "08:00", closes: "19:00" },
      ],
    },
  });

  const openState = getOpenState();

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F4F6FA" }}>
      {/* Hero Section */}
      <section className="relative py-8 lg:py-10 overflow-hidden" style={{ background: "linear-gradient(135deg, #0E2647 0%, #08182E 100%)" }}>
        <div className="absolute inset-0 opacity-15">
          <img src="/images/split_screen_electrical_wires.webp" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.74) 100%)" }} />
        <div className="relative max-w-7xl mx-auto px-4 lg:px-6 text-center">
          <span className="inline-block px-4 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase rounded-full mb-6" style={{ backgroundColor: "rgba(14,38,71,0.2)", color: GOLD }}>
            Get in Touch
          </span>
          <h1 className="text-2xl lg:text-3xl font-semibold mb-4 text-white">Contact Us</h1>
          <p className="text-base max-w-xl mx-auto" style={{ color: MIST }}>
            Have questions about our products? Call us, send a WhatsApp message, or drop by the shop.
          </p>
        </div>
      </section>

      {/* Quick Contact Cards */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5 -mt-16 relative z-10">
            <a
              href={`tel:${STORE.phone}`}
              onClick={() => track("call_click", { place: "contact_card" })}
              className="lift group p-4 sm:p-6 rounded-xl bg-white"
              style={{ boxShadow: CARD }}
            >
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mb-2 sm:mb-4" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: INK }}>
                <Icon name="phone" size={28} />
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: INK }}>Call Us</h3>
              <p className="text-sm tabular-nums" style={{ color: MUTED }}>{STORE.phoneLabel}</p>
            </a>

            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "contact_card" })}
              className="lift group p-4 sm:p-6 rounded-xl bg-white"
              style={{ boxShadow: CARD }}
            >
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mb-2 sm:mb-4" style={{ backgroundColor: "rgba(21,128,61,0.1)", color: WHATSAPP }}>
                <WhatsAppIcon className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: INK }}>WhatsApp</h3>
              <p className="text-sm" style={{ color: MUTED }}>Chat with us instantly</p>
            </a>

            <a
              href={STORE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("directions_click", { place: "contact_card" })}
              className="lift group p-4 sm:p-6 rounded-xl bg-white"
              style={{ boxShadow: CARD }}
            >
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mb-2 sm:mb-4" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: INK }}>
                <Icon name="location" size={28} />
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: INK }}>Visit Store</h3>
              <p className="text-sm" style={{ color: MUTED }}>Faizabad Road, Saidu Sharif</p>
            </a>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-y">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Left - Store Info */}
            <div>
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase mb-3 block" style={{ color: INK }}>Store Information</span>
              <h2 className="section-title mb-4" style={{ color: INK }}>Visit Our Store</h2>

              <div className="space-y-3 sm:space-y-5 mb-4 sm:mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: INK }}>
                    <Icon name="location" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: MUTED }}>Location</p>
                    <p className="text-sm font-medium" style={{ color: INK }}>{STORE.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: INK }}>
                    <Icon name="phone" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: MUTED }}>Phone</p>
                    <a href={`tel:${STORE.phone}`} className="text-sm font-medium tabular-nums hover:underline" style={{ color: INK }}>
                      {STORE.phoneLabel}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(14,38,71,0.1)", color: INK }}>
                    <Icon name="mail" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: MUTED }}>Email</p>
                    <a href={`mailto:${STORE.email}`} className="text-sm font-medium hover:underline" style={{ color: INK }}>
                      {STORE.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Business Hours */}
              <div className="p-4 sm:p-6 rounded-xl" style={{ backgroundColor: WASH }}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: INK }}>
                    <Icon name="clock" size={16} />
                    Business Hours
                  </h3>
                  <span
                    className="text-[12px] font-semibold px-2.5 py-1 rounded-full"
                    style={
                      openState.isOpen
                        ? { backgroundColor: "#DCFCE7", color: "#15803D" }
                        : { backgroundColor: "#FEE2E2", color: "#B91C1C" }
                    }
                  >
                    {openState.text}
                  </span>
                </div>
                <div className="space-y-3">
                  {hourRows.map((item) => (
                    <div key={item.days} className="flex justify-between items-center py-1.5 sm:py-2 border-b last:border-0" style={{ borderColor: LINE }}>
                      <span className="text-sm" style={{ color: MUTED }}>{item.days}</span>
                      <span className="text-sm font-semibold" style={{ color: item.active ? INK : MUTED }}>{item.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right - FAQ */}
            <div>
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase mb-3 block" style={{ color: INK }}>FAQ</span>
              <h2 className="section-title mb-4" style={{ color: INK }}>Common Questions</h2>

              <div className="space-y-3">
                {faqs.map((faq) => (
                  <details key={faq.q} className="group p-4 sm:p-5 rounded-xl cursor-pointer" style={{ backgroundColor: WASH }}>
                    <summary className="flex items-center justify-between text-sm font-semibold list-none" style={{ color: INK }}>
                      {faq.q}
                      <svg className="w-5 h-5 shrink-0 ml-4 transition-transform group-open:rotate-180" style={{ color: INK }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </summary>
                    <p className="text-sm leading-relaxed mt-3" style={{ color: MUTED }}>{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="section-y" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="text-center mb-6">
            <span className="text-[10px] font-semibold tracking-[0.12em] uppercase mb-3 block" style={{ color: INK }}>Find Us</span>
            <h2 className="section-title" style={{ color: INK }}>Our Location</h2>
          </div>
          <a
            href={STORE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("directions_click", { place: "contact_map" })}
            className="zoom relative block h-[200px] sm:h-[240px] lg:h-[320px] rounded-xl overflow-hidden"
            style={{ boxShadow: CARD }}
            aria-label="Open the store location in Google Maps"
          >
            <img
              src="/images/store-map.webp"
              alt="Map of Faizabad Road in Saidu Sharif with the Sadaat Electrical Store pin"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <span
              className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 px-4 min-h-11 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
            >
              Open in Google Maps
              <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-y">
        <div className="max-w-4xl mx-auto px-4 lg:px-6 text-center">
          <h2 className="section-title mb-4" style={{ color: INK }}>Ready to Visit?</h2>
          <p className="text-base mb-6 max-w-lg mx-auto" style={{ color: MUTED }}>
            Drop by our store or give us a call. We're always happy to help you find the perfect electrical products.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href={`tel:${STORE.phone}`}
              onClick={() => track("call_click", { place: "contact_cta" })}
              className="btn-cta hover:brightness-110 flex items-center gap-2"
              style={{ backgroundColor: INK, color: "#ffffff" }}
            >
              <Icon name="phone" size={20} />
              Call Now
            </a>
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "contact_cta" })}
              className="btn-cta hover:brightness-110 flex items-center gap-2"
              style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
            >
              <WhatsAppIcon />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
