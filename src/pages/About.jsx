import { Link } from "react-router-dom";
import { STORE, HOURS_TEXT, absoluteUrl } from "../lib/store";
import { ASSETS } from "../lib/assets";
import { useSiteContent } from "../lib/siteContent";
import { usePageMeta } from "../lib/seo";
import PageHeader from "../components/PageHeader";

const NAVY = "#08182E";
const INK = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const WASH = "#F7F9FC";
const LIGHT = "#EEF2F8";
const GOLD = "#F5A218";
const WHATSAPP = "#15803D";

function Icon({ d, size = 22 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const BENEFIT_ICONS = [
  "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
];

export default function About() {
  const c = useSiteContent("about");
  usePageMeta({
    title: "About Sadaat Electrical Store — Saidu Sharif, Swat",
    description: "An electrical store on Faizabad Road, Saidu Sharif, serving homes and businesses across Swat since 2021. Lighting, wiring, switches, fans and appliances — over 1,200 products.",
    canonical: absoluteUrl("/about"),
  });

  const categories = [
    { name: "Lighting", slug: "lighting", image: c.catLightingImage || ASSETS.ledLights },
    { name: "Switches", slug: "switches", image: c.catSwitchesImage || ASSETS.switchesBedroom },
    { name: "Wiring", slug: "wiring", image: c.catWiringImage || ASSETS.copperWire },
    { name: "Fans", slug: "fans", image: c.catFansImage || ASSETS.fanPoster },
    { name: "Appliances", slug: "appliances", image: c.catAppliancesImage || ASSETS.heatingAppliances },
    { name: "Accessories", slug: "accessories", image: c.catAccessoriesImage || ASSETS.pvcConduit },
  ];

  const benefits = [
    { title: c.benefit1Title, desc: c.benefit1Desc },
    { title: c.benefit2Title, desc: c.benefit2Desc },
    { title: c.benefit3Title, desc: c.benefit3Desc },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#ffffff" }}>
      {/* Page header */}
      <PageHeader
        eyebrow="About us · Faizabad Rd, Saidu Sharif"
        title={c.heroTitle}
        subtitle={c.heroBody}
        aside={
          <figure className="rounded-xl overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
            <img
              width="900"
              height="507"
              src={c.heroImage || ASSETS.shopFront}
              alt="Sadaat Electrical Store on Faizabad Road, Saidu Sharif"
              loading="eager"
              decoding="async"
              className="w-full h-[200px] sm:h-[260px] lg:h-[300px] object-cover"
            />
          </figure>
        }
      >
        <div className="grid grid-cols-3 gap-4 pt-4 mt-5 w-full max-w-xl" style={{ borderTop: `1px solid ${LINE}` }}>
          {[
            { value: "1,200+", label: "Products in stock" },
            { value: "6", label: "Product categories" },
            { value: "2021", label: "Serving Swat since" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-[20px] sm:text-[24px] tabular-nums" style={{ color: INK, fontWeight: 600 }}>
                {stat.value}
              </p>
              <p className="text-[13px] mt-0.5" style={{ color: MUTED }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </PageHeader>

      {/* What we sell */}
      <section className="section-y" style={{ backgroundColor: "#ffffff" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title mb-6" style={{ color: INK }}>{c.sellTitle}</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center">
            <div className="flex flex-col items-start gap-4">
              <p className="text-[15px] sm:text-[16px] leading-[26px]" style={{ color: MUTED }}>
                {c.sellBody1}
              </p>
              <p className="text-[15px] sm:text-[16px] leading-[26px]" style={{ color: MUTED }}>
                {c.sellBody2}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {["Light Bulbs", "LED Fixtures", "Sockets", "Switches", "Wires & Cables", "Fans", "Home Appliances"].map((item) => (
                  <span key={item} className="px-3 py-1.5 text-[13px] font-semibold rounded-full" style={{ backgroundColor: LIGHT, color: INK, border: `1px solid ${LINE}` }}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
              <img
                src={c.sellImage || ASSETS.shopInterior2}
                alt="Shelves of bulbs, cables and switches inside Sadaat Electrical Store"
                className="w-full h-[220px] sm:h-[280px] lg:h-[320px] object-cover"
                loading="lazy"
                decoding="async"
                width={900}
                height={600}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product groups */}
      <section className="section-y" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title mb-5" style={{ color: INK }}>{c.groupsTitle}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                aria-label={`See ${cat.name} products`}
                className="zoom group relative overflow-hidden rounded-xl aspect-[4/3] lg:aspect-[4/5]"
                style={{ border: `1px solid ${LINE}` }}
              >
                <img src={cat.image} alt={cat.name} width="600" height="450" loading="lazy" decoding="async" className="w-full h-full object-cover" style={{ objectPosition: "0% 50%" }} />
                <span
                  className="absolute inset-x-0 bottom-0 h-1/2 flex items-end p-3"
                  style={{ background: `linear-gradient(to top, ${INK} 0%, rgba(14,38,71,0.94) 55%, rgba(14,38,71,0) 100%)` }}
                >
                  <span className="font-display text-[15px] font-semibold" style={{ color: "#ffffff" }}>{cat.name}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why buy from us */}
      <section className="section-y" style={{ backgroundColor: "#ffffff" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title mb-6" style={{ color: INK }}>{c.benefitsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {benefits.map((value, i) => (
              <div key={value.title} className="p-5 rounded-xl bg-white flex flex-col items-start gap-3" style={{ border: `1px solid ${LINE}` }}>
                <span className="w-11 h-11 rounded-lg flex items-center justify-center" style={{ backgroundColor: LIGHT, color: INK }}>
                  <Icon d={BENEFIT_ICONS[i]} />
                </span>
                <h3 className="font-display text-[17px] font-semibold" style={{ color: INK }}>{value.title}</h3>
                <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About the store / Serving Swat */}
      <section className="section-y" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title mb-5" style={{ color: INK }}>Sadaat Electrical Store in Saidu Sharif, Swat</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
            <p className="text-[15px] sm:text-[16px] leading-[26px]" style={{ color: MUTED }}>
              Sadaat Electrical Store is an electrical retailer on Faizabad Road, Saidu Sharif, Swat, Khyber Pakhtunkhwa, Pakistan.
              We stock lighting, switches and sockets, wiring and cable, fans, home appliances and electrical accessories — over
              1,200 products across six categories, including repair spares for geysers, heaters, stoves, irons and washing machines.
            </p>
            <div className="flex flex-col gap-4">
              <p className="text-[15px] sm:text-[16px] leading-[26px]" style={{ color: MUTED }}>
                The shop is open 8 AM to 7 PM, Monday to Thursday and Saturday to Sunday; closed on Friday. Order by phone or
                WhatsApp ({STORE.phoneLabel}) or visit in person. Cash on delivery and bank transfer are accepted; price, availability,
                delivery and warranty terms are confirmed with the store before ordering.
              </p>
              <p className="text-[15px] sm:text-[16px] leading-[26px]" style={{ color: MUTED }}>
                We serve Mingora, Saidu Sharif and areas across Swat district. We do not claim authorised-dealer status for any
                brand, and we do not promise free or same-day delivery. If you need a specific part, send a photo of the existing
                item on WhatsApp and we will confirm availability and price.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visit the shop CTA */}
      <section className="section-y" style={{ backgroundColor: NAVY }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-4">
          <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
            {c.ctaTitle}
          </h2>
          <p className="text-[16px] leading-[24px] max-w-xl" style={{ color: "rgba(255,255,255,0.75)" }}>
            {c.ctaBody}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1 w-full sm:w-auto">
            <a
              href={`tel:${STORE.phone}`}
              className="step press inline-flex items-center justify-center gap-2 px-6 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: GOLD, color: NAVY }}
            >
              Call {STORE.phoneLabel}
            </a>
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="step press inline-flex items-center justify-center gap-2 px-6 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
            >
              Message on WhatsApp
            </a>
          </div>
          <p className="text-[13px]" style={{ color: "#93A4BB" }}>
            {c.ctaLocation} · {HOURS_TEXT}
          </p>
        </div>
      </section>
    </div>
  );
}
