import { useNavigate, Link } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";
import { STORE, HOURS_TEXT } from "../lib/store";
import { ASSETS } from "../lib/assets";
import { priceLabel } from "../lib/format";
import { useSiteContent } from "../lib/siteContent";

/* Brand blue stays the same as the current website */
const BLUE = "#0E2647";
const NAVY = "#08182E";
const INK = "#0E2647";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const WASH = "#F7F9FC";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";
const GOLD_DEEP = "#B26A00";
const WHATSAPP = "#15803D";
const DISCOUNT = "#DC2626";
const SOFT = "0 4px 20px -2px rgba(14, 38, 71, 0.08)";

function buildHomeContent(c) {
  const img = (key, fallback) => c[key] || fallback;
  return {
    categories: [
      { name: "Lighting", slug: "lighting", image: img("catLightingImage", ASSETS.ledLights) },
      { name: "Switches", slug: "switches", image: img("catSwitchesImage", ASSETS.switchesBedroom) },
      { name: "Wiring", slug: "wiring", image: img("catWiringImage", ASSETS.copperWire) },
      { name: "Fans", slug: "fans", image: img("catFansImage", ASSETS.fanPoster) },
      { name: "Appliances", slug: "appliances", image: img("catAppliancesImage", ASSETS.heatingAppliances) },
      { name: "Accessories", slug: "accessories", image: img("catAccessoriesImage", ASSETS.pvcConduit) },
    ],
    features: [
      {
        icon: "bolt",
        title: c.feature1Title,
        desc: c.feature1Desc,
        urdu: c.feature1Urdu,
        image: img("feature1Image", ASSETS.componentsCeiling),
        link: "/products",
        cta: c.feature1Cta,
      },
      {
        icon: "bulb",
        title: c.feature2Title,
        desc: c.feature2Desc,
        urdu: c.feature2Urdu,
        image: img("feature2Image", ASSETS.ledLights),
        link: "/products?category=lighting",
        cta: c.feature2Cta,
      },
      {
        icon: "toggle",
        title: c.feature3Title,
        desc: c.feature3Desc,
        urdu: c.feature3Urdu,
        image: img("feature3Image", ASSETS.switchesBedroom),
        link: "/products?category=switches",
        cta: c.feature3Cta,
      },
    ],
    summerItems: [
      { name: "Ceiling Fans", image: img("catFansImage", ASSETS.fanPoster), discount: "15% Off", link: "/products?category=fans" },
      { name: "Water Heaters", image: img("catAppliancesImage", ASSETS.heatingAppliances), discount: "10% Off", link: "/products?category=appliances" },
      { name: "LED Lights", image: img("catLightingImage", ASSETS.ledLights), discount: "20% Off", link: "/products?category=lighting" },
      { name: "Smart Switches", image: img("catSwitchesImage", ASSETS.switchesBedroom), discount: "12% Off", link: "/products?category=switches" },
    ],
    offers: [
      {
        tag: c.offer1Tag,
        title: c.offer1Title,
        body: c.offer1Body,
        cta: c.offer1Cta,
        image: img("offer1Image", ASSETS.ledLights),
        link: "/products?category=lighting",
      },
      {
        tag: c.offer2Tag,
        title: c.offer2Title,
        body: c.offer2Body,
        cta: c.offer2Cta,
        image: img("offer2Image", ASSETS.copperWire),
        link: "/products?category=wiring",
      },
    ],
    rangeCards: [
      {
        title: c.range1Title,
        desc: c.range1Desc,
        image: img("range1Image", ASSETS.solar),
        link: "/products?category=appliances",
      },
      {
        title: c.range2Title,
        desc: c.range2Desc,
        image: img("range2Image", ASSETS.luxuryLighting),
        link: "/products?category=lighting",
      },
      {
        title: c.range3Title,
        desc: c.range3Desc,
        image: img("range3Image", ASSETS.componentsCeiling),
        link: "/products?category=accessories",
      },
    ],
    reasons: [
      { icon: "shield", title: c.reason1Title, desc: c.reason1Desc },
      { icon: "tag", title: c.reason2Title, desc: c.reason2Desc },
      { icon: "truck", title: c.reason3Title, desc: c.reason3Desc },
      { icon: "support", title: c.reason4Title, desc: c.reason4Desc },
    ],
    brands: ["PHILIPS", "OSRAM", "Schneider", "HAVELLS", "ORIENT", "PAK FAN"],
    seasons: [
      {
        theme: "summer",
        title: c.seasonSummerTitle,
        items: c.seasonSummerItems,
        image: img("seasonSummerImage", ASSETS.fanPoster),
        alt: "Ceiling fans for summer",
        link: "/products?category=fans",
        badge: "Summer picks",
        line: "Stay cool in the Swat heat",
        cta: "Shop fans & coolers",
      },
      {
        theme: "winter",
        title: c.seasonWinterTitle,
        items: c.seasonWinterItems,
        image: img("seasonWinterImage", ASSETS.heatingAppliances),
        alt: "Water heaters for winter",
        link: "/products?category=appliances",
        badge: "Winter picks",
        line: "Warmth for cold Swat nights",
        cta: "Shop heaters",
      },
    ],
  };
}

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    arrow: "M17 8l4 4m0 0l-4 4m4-4H3",
    corner: "M7 17L17 7M17 7H8M17 7v9",
    bolt: "M13 10V3L4 14h7v7l9-11h-7z",
    bulb: "M9.663 17h4.674M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z",
    toggle: "M8 7h8a5 5 0 010 10H8A5 5 0 018 7zm8 3v4",
    shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    tag: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
    support: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    truck: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1M5 17a2 2 0 104 0m-4 0a2 2 0 014 0m10 0a2 2 0 10-4 0m4 0a2 2 0 01-4 0",
    location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
    cart: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
    sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2m0 16v2M4.2 4.2l1.4 1.4m12.8 12.8l1.4 1.4M2 12h2m16 0h2M4.2 19.8l1.4-1.4m12.8-12.8l1.4-1.4",
    snow: "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M12 2l-2 2m2-2l2 2M12 22l-2-2m2 2l2-2",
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
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function SectionHead({ title, subtitle, action, onAction, titleId }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
      <div>
        <h2 id={titleId} className="section-title" style={{ color: INK }}>
          {title}
        </h2>
        {subtitle && (
          <p className="text-[14px] mt-1" style={{ color: MUTED }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="step press inline-flex items-center gap-1 px-3 sm:px-4 min-h-9 sm:min-h-11 rounded-lg text-[13px] sm:text-[14px] font-semibold hover:bg-brand-blue-light"
          style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: BLUE }}
        >
          {action}
          <Icon name="arrow" size={18} />
        </button>
      )}
    </div>
  );
}

function ProductTile({ product, favorites, toggleFavorite, handleAddToCart, navigate }) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const isFamily = variants.length > 1;
  const stock = isFamily
    ? variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
    : product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  const isOutOfStock = stock === 0;
  const fav = favorites?.some((f) => f.id === product.id);
  const prices = variants.map((v) => Number(v.price)).filter(Number.isFinite);
  const priceText = prices.length && Math.min(...prices) !== Math.max(...prices)
    ? `${priceLabel(Math.min(...prices))} – ${priceLabel(Math.max(...prices)).replace("Rs. ", "")}`
    : priceLabel(product.price);

  return (
    <article
      className="lift zoom bg-white rounded-xl p-2.5 sm:p-3 flex flex-col justify-between gap-1.5 sm:gap-2 h-full"
      style={{ border: `1px solid ${LINE}` }}
    >
      <div className="relative">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full rounded-lg overflow-hidden p-1 sm:p-1.5 aspect-[4/3] sm:aspect-[4/3]"
          style={{ backgroundColor: WASH }}
          aria-label={product.name}
        >
          <img height="600" width="800"
            src={getOptimizedProductImage(product.mainImage, 500)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </Link>

        {isOutOfStock && (
          <span
            className="absolute top-2 left-2 px-2.5 py-1 rounded-md text-[12px] font-semibold"
            style={{ backgroundColor: DISCOUNT, color: "#ffffff" }}
          >
            Sold out
          </span>
        )}

        <button
          onClick={() => toggleFavorite(product)}
          aria-label="Add to wishlist"
          className="step press absolute top-2 right-2 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: fav ? BLUE : MUTED }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={fav ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold" style={{ color: MUTED }}>
          {product.category}
        </span>
        <h3 className="font-display text-[14px] leading-tight line-clamp-2" style={{ color: INK, fontWeight: 600 }}>
          {product.name}
        </h3>
        <p className="font-display text-[16px] tabular-nums mt-0.5" style={{ color: BLUE, fontWeight: 600 }}>
          {priceText}
        </p>
      </div>

      <button
        onClick={() => {
          if (isOutOfStock) return;
          if (isFamily) navigate(`/product/${product.slug}`);
          else handleAddToCart(product);
        }}
        disabled={isOutOfStock}
        className="step press w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 min-h-9 sm:min-h-11 rounded-lg text-[12px] sm:text-[14px] font-semibold"
        style={
          isOutOfStock
            ? { backgroundColor: "#EEF2F8", color: "#8695A5", cursor: "not-allowed" }
            : { backgroundColor: BLUE, color: "#ffffff" }
        }
      >
        <Icon name="cart" size={18} className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
        {isOutOfStock ? "Sold out" : isFamily ? "Choose options" : "Add to Cart"}
      </button>
    </article>
  );
}

export default function Home({ products, handleAddToCart, toggleFavorite, favorites }) {
  const navigate = useNavigate();
  const c = useSiteContent("home");
  const { categories, features, summerItems, offers, rangeCards, reasons, brands, seasons } = buildHomeContent(c);
  const latest = [...(products || [])]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  return (
    <div className="pb-16 lg:pb-0" style={{ backgroundColor: "#F4F6FA" }}>
      {/* Hero: full screen below the header */}
      <section className="relative overflow-hidden text-white">
        <img height="600" width="800"
          src={c.heroImage || ASSETS.hero}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "70% 50%" }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.82) 42%, rgba(8,24,46,0.45) 72%, rgba(8,24,46,0.25) 100%)",
          }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background:
              "linear-gradient(to top, rgba(8,24,46,0.85) 0%, rgba(8,24,46,0) 100%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex flex-col justify-center min-h-[calc(100svh-9.75rem)] lg:min-h-[calc(100svh-10.75rem)] py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end w-full">
              <div className="lg:col-span-7 flex flex-col items-start gap-4 sm:gap-5 max-w-2xl">
                <h1
                  className="enter enter-2 font-display text-[38px] sm:text-[52px] lg:text-[64px] leading-[1.08]"
                  style={{ fontWeight: 700, letterSpacing: "-0.5px" }}
                >
                  {c.heroTitle}
                </h1>

                <p className="enter enter-2 text-[16px] sm:text-[18px] leading-[26px] max-w-xl" style={{ color: "#C9D4E3" }}>
                  {c.heroSubtitle}
                </p>

                <div className="enter enter-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 w-full sm:w-auto">
                  <button
                    onClick={() => navigate("/products")}
                    className="step press inline-flex items-center justify-center gap-2 px-5 sm:px-7 min-h-10 sm:min-h-12 rounded-lg text-[14px] sm:text-[15px] font-semibold"
                    style={{ backgroundColor: GOLD, color: NAVY }}
                  >
                    {c.heroPrimaryCta}
                    <Icon name="arrow" size={18} />
                  </button>
                  <button
                    onClick={() => navigate("/contact")}
                    className="step press inline-flex items-center justify-center min-h-10 sm:min-h-12 px-5 sm:px-7 rounded-lg text-[14px] sm:text-[15px] font-semibold"
                    style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.45)", color: "#ffffff" }}
                  >
                    {c.heroSecondaryCta}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-5 mt-4 w-full" style={{ borderTop: "1px solid rgba(255,255,255,0.25)" }}>
                  {[
                    { value: "Same day", label: "Delivery in Swat" },
                    { value: "6", label: "Categories" },
                    { value: "Swat", label: "Location" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-[17px] sm:text-[20px] tabular-nums" style={{ fontWeight: 600 }}>
                        {stat.value}
                      </p>
                      <p className="text-[13px] sm:text-[14px]" style={{ color: "#C9D4E3" }}>
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 hidden md:grid grid-cols-2 gap-4 self-center lg:pl-4">
                {seasons.map((season) => {
                  const isSummer = season.theme === "summer";
                  return (
                    <button
                      key={season.title}
                      onClick={() => navigate(season.link)}
                      className="group relative block w-full h-52 lg:h-[18rem] rounded-xl overflow-hidden text-left press"
                      style={{
                        border: "1px solid rgba(255,255,255,0.28)",
                        boxShadow: "0 24px 44px -20px rgba(0,0,0,0.65)",
                      }}
                      aria-label={`${season.title}. ${season.cta}`}
                    >
                      <img height="600" width="800"
                        src={season.image}
                        alt={season.alt}
                        loading="eager"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        style={{ objectPosition: "0% 50%" }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background: isSummer
                            ? "radial-gradient(ellipse 90% 60% at 85% 0%, rgba(245,162,24,0.45) 0%, rgba(245,162,24,0) 62%)"
                            : "radial-gradient(ellipse 90% 60% at 85% 0%, rgba(165,216,255,0.38) 0%, rgba(165,216,255,0) 62%)",
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background: isSummer
                            ? "linear-gradient(to top, rgba(58,26,0,0.92) 0%, rgba(58,26,0,0.55) 46%, rgba(58,26,0,0) 100%)"
                            : "linear-gradient(to top, rgba(6,32,58,0.94) 0%, rgba(6,32,58,0.55) 46%, rgba(6,32,58,0) 100%)",
                        }}
                      />
                      <span
                        className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={
                          isSummer
                            ? { backgroundColor: GOLD, color: NAVY }
                            : { backgroundColor: "rgba(255,255,255,0.92)", color: INK }
                        }
                      >
                        <Icon name={isSummer ? "sun" : "snow"} size={14} />
                        {season.badge}
                      </span>
                      <span className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1.5 px-4 pb-4">
                        <span
                          className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                          style={{ color: isSummer ? GOLD : "#A5D8FF" }}
                        >
                          {season.line}
                        </span>
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className="font-display text-[17px] lg:text-[19px] leading-tight" style={{ color: "#ffffff", fontWeight: 600 }}>
                            {season.title}
                          </span>
                          <span
                            className="inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-white/45 text-white transition-colors group-hover:bg-[#F5A218] group-hover:text-[#08182E] group-hover:border-[#F5A218]"
                            aria-hidden="true"
                          >
                            <Icon name="corner" size={15} />
                          </span>
                        </span>
                        <span className="flex flex-wrap gap-1.5">
                          {season.items.split(",").map((part) => (
                            <span
                              key={part.trim()}
                              className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                              style={{ backgroundColor: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.28)", color: "#E8EEF6" }}
                            >
                              {part.trim()}
                            </span>
                          ))}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 pt-0.5 text-[13px] font-semibold"
                          style={{ color: "#ffffff" }}
                        >
                          {season.cta}
                          <Icon name="arrow" size={14} />
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section data-reveal id="categories" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            title={c.categoriesTitle}
            subtitle={c.categoriesSubtitle}
            action="View All"
            onAction={() => navigate("/products")}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className="lift zoom group relative rounded-xl overflow-hidden aspect-[4/3] lg:aspect-[4/5]" data-reveal
                style={{ border: `1px solid ${LINE}` }}
              >
                <img height="600" width="800"
                  src={cat.image}
                  alt={`${cat.name} sold at Sadaat Electrical Store`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                  style={{ objectPosition: "0% 50%" }}
                />
                <span
                  className="absolute inset-x-0 bottom-0 h-1/2 flex items-end p-3 lg:p-4 text-left"
                  style={{ background: `linear-gradient(to top, ${BLUE} 0%, rgba(14,38,71,0.94) 55%, rgba(14,38,71,0) 100%)` }}
                >
                  <span className="font-display text-[16px]" style={{ color: "#ffffff", fontWeight: 600 }}>
                    {cat.name}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What we sell */}
      <section data-reveal id="what-we-sell" className="bg-white section-y" aria-labelledby="what-we-sell-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            titleId="what-we-sell-title"
            title={c.sellTitle}
            subtitle={c.sellSubtitle}
            action="View All"
            onAction={() => navigate("/products")}
          />

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {features.map((f, fi) => (
              <article
                key={f.title}
                className={`lift bg-white rounded-xl overflow-hidden flex flex-col shrink-0 w-[68%] snap-start sm:w-auto sm:shrink ${fi === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`} data-reveal
                style={{ border: `1px solid ${LINE}` }}
              >
                <div className="zoom relative h-36 sm:h-28 lg:h-32 overflow-hidden" style={{ backgroundColor: LIGHT }}>
                  <img height="600" width="800"
                    src={f.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "0% 50%" }}
                  />
                  <span
                    className="absolute inset-0"
                    style={{ background: `linear-gradient(to top, rgba(8,24,46,0.72) 0%, rgba(8,24,46,0) 65%)` }}
                  />
                </div>

                <div className="p-4 sm:p-4 lg:p-5 flex flex-col gap-2 flex-1">
                  <h3 className="font-display text-[16px] sm:text-[18px] leading-snug" style={{ color: INK, fontWeight: 600 }}>
                    {f.title}
                  </h3>
                  <p className="text-[13px] sm:text-[14px] leading-[20px] sm:leading-[22px]" style={{ color: MUTED }}>
                    {f.desc}
                  </p>
                  <p dir="rtl" lang="ur" className="font-urdu text-[13px] lg:text-[14px] leading-relaxed text-right" style={{ color: BLUE }}>
                    {f.urdu}
                  </p>
                  <button
                    onClick={() => navigate(f.link)}
                    className="mt-auto pt-2 inline-flex items-center gap-1.5 self-start text-[13px] sm:text-[14px] font-semibold min-h-9 sm:min-h-11"
                    style={{ color: BLUE }}
                  >
                    {f.cta}
                    <span style={{ color: GOLD_DEEP }}>
                      <Icon name="arrow" size={16} />
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      {products && products.length > 0 && (
        <section data-reveal id="featured-products" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHead
              title="Featured Products"
              subtitle="Products selling now"
              action="View All"
              onAction={() => navigate("/products")}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 items-stretch">
              {products.slice(0, 4).map((product) => (
                <ProductTile
                  key={product.id}
                  product={product}
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                  handleAddToCart={handleAddToCart}
                  navigate={navigate}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Offers */}
      <section data-reveal id="offers" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {offers.map((promo) => (
                          <div
                key={promo.title}
                className="lift rounded-xl p-5 sm:p-6 flex items-center justify-between gap-5" data-reveal
                style={{ backgroundColor: LIGHT, border: `1px solid ${LINE}` }}
              >
              <div className="flex flex-col items-start gap-2 sm:gap-3">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-md text-[12px] font-semibold"
                  style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
                >
                  {promo.tag}
                </span>
                <h3 className="font-display text-[20px] sm:text-[24px]" style={{ color: INK, fontWeight: 600 }}>
                  {promo.title}
                </h3>
                <p className="text-[14px]" style={{ color: MUTED }}>
                  {promo.body}
                </p>
                <button
                  onClick={() => navigate(promo.link)}
                  className="step press inline-flex items-center justify-center px-4 sm:px-5 min-h-9 sm:min-h-11 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                  style={{ backgroundColor: BLUE, color: "#ffffff" }}
                >
                  {promo.cta}
                </button>
              </div>
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-lg overflow-hidden p-2 shrink-0"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}
              >
                <img height="600" width="800" src={promo.image} alt={promo.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Summer collection */}
      <section data-reveal id="summer-collection" className="py-6 lg:py-10" style={{ backgroundColor: LIGHT }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-3 lg:gap-4">
                        <h2 className="section-title" style={{ color: INK }}>
              {c.summerTitle}
            </h2>
            <p className="text-[16px] leading-[24px]" style={{ color: MUTED }}>
              {c.summerBody}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {summerItems.map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.link)}
                className="lift zoom bg-white rounded-xl p-3 flex flex-col gap-2 text-left" data-reveal
                style={{ border: `1px solid ${LINE}` }}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-[16px]" style={{ color: INK, fontWeight: 600 }}>
                    {item.name}
                  </span>
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-semibold"
                    style={{ backgroundColor: DISCOUNT, color: "#ffffff" }}
                  >
                    {item.discount}
                  </span>
                </span>
                <span
                  className="block rounded-lg p-2 overflow-hidden"
                  style={{ aspectRatio: "16 / 10", backgroundColor: WASH }}
                >
                  <img height="600" width="800"
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover rounded"
                    style={{ objectPosition: "0% 50%" }}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Explore our range */}
      <section data-reveal id="explore-range" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="section-title" style={{ color: INK }}>
              {c.rangeTitle}
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 lg:gap-6">
            {rangeCards.map((card, ci) => (
              <article
                key={card.title}
                className={`lift zoom bg-white rounded-xl overflow-hidden flex flex-col shrink-0 w-[68%] snap-start sm:w-auto sm:shrink ${ci === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`} data-reveal
                style={{ border: `1px solid ${LINE}` }}
              >
                <div style={{ aspectRatio: "16 / 10", backgroundColor: WASH }}>
                  <img height="600" width="800"
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "0% 50%" }}
                  />
                </div>
                <div className="p-3 sm:p-4 flex flex-col items-start gap-2 flex-1 justify-between">
                  <div>
                    <h3 className="font-display text-[18px]" style={{ color: INK, fontWeight: 600 }}>
                      {card.title}
                    </h3>
                    <p className="text-[14px] leading-[22px] mt-1" style={{ color: MUTED }}>
                      {card.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(card.link)}
                    className="inline-flex items-center gap-1 text-[13px] sm:text-[14px] font-semibold min-h-9 sm:min-h-11 mt-1"
                    style={{ color: BLUE }}
                  >
                    Shop {card.title.toLowerCase()}
                    <Icon name="arrow" size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Premium switches */}
      <section data-reveal id="premium-switches" className="py-6 lg:py-10" style={{ backgroundColor: NAVY }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-6">
            <div
              className="rounded-xl overflow-hidden bg-white"
              style={{ border: `1px solid rgba(255,255,255,0.14)`, boxShadow: "0 18px 40px -20px rgba(0,0,0,0.7)", aspectRatio: "16 / 10" }}
            >
              <img height="600" width="800"
                src={c.switchesImage || ASSETS.electricalPoster}
                alt="Premium switches and sockets"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                style={{ objectPosition: "0% 50%" }}
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-start gap-4">
            <span
              className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[12px] font-semibold"
              style={{ backgroundColor: "rgba(245,162,24,0.14)", border: `1px solid rgba(245,162,24,0.45)`, color: GOLD }}
            >
              Limited Time Offer
            </span>
            <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
              {c.switchesTitle}
            </h2>
            <p className="text-[16px] leading-[24px]" style={{ color: "rgba(255,255,255,0.72)" }}>
              {c.switchesBody}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => navigate("/products?category=switches")}
                className="step press inline-flex items-center justify-center px-5 sm:px-6 min-h-10 sm:min-h-12 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                style={{ backgroundColor: GOLD, color: NAVY, boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              >
                {c.switchesCta}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section data-reveal id="why-choose-us" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-2">
            <h2 className="section-title" style={{ color: INK }}>
              {c.whyTitle}
            </h2>
            <p className="text-[14px] mt-1" style={{ color: MUTED }}>
              {c.whySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10">
            {reasons.map((r) => (
              <div
                key={r.title}
                className="flex items-start gap-3 py-4"
                style={{ borderBottom: `1px solid ${LINE}` }}
              >
                <span
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: LIGHT, color: BLUE }}
                >
                  <Icon name={r.icon} size={22} />
                </span>
                <div>
                  <h3 className="font-display text-[16px]" style={{ color: INK, fontWeight: 600 }}>
                    {r.title}
                  </h3>
                  <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
                    {r.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit our store */}
      <section data-reveal id="visit-store" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-3 lg:gap-4">
                        <h2 className="section-title" style={{ color: INK }}>
              {c.visitTitle}
            </h2>
            <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
              {c.visitBody}
            </p>

            <div className="flex flex-col gap-3 w-full pt-1">
              {[
                { icon: "location", label: "Location", value: "Faizabad Rd, Saidu Sharif" },
                { icon: "phone", label: "Call Us", value: STORE.phoneLabel },
                { icon: "clock", label: "Store Hours", value: HOURS_TEXT },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-white"
                  style={{ border: `1px solid ${LINE}` }}
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: LIGHT, color: BLUE }}
                  >
                    <Icon name={row.icon} size={20} />
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold" style={{ color: MUTED }}>
                      {row.label}
                    </p>
                    <p className="text-[16px] font-semibold tabular-nums" style={{ color: INK }}>
                      {row.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <a
              href={`tel:${STORE.phone}`}
              className="step press inline-flex items-center justify-center gap-2 px-5 sm:px-6 min-h-10 sm:min-h-12 rounded-lg text-[13px] sm:text-[14px] font-semibold mt-2"
              style={{ backgroundColor: BLUE, color: "#ffffff", boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}
            >
              <Icon name="phone" size={18} />
              Call the store
            </a>
          </div>

          <div className="lg:col-span-7">
            <div
              className="map-frame rounded-xl overflow-hidden bg-white h-[260px] sm:h-[320px] lg:h-[340px]"
              style={{ border: `1px solid ${LINE}` }}
            >
              <iframe
                src={STORE.mapsEmbedUrl}
                title="Sadaat Electrical Store on Google Maps"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <a
              href={STORE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="press mt-3 inline-flex items-center justify-center gap-2 px-4 sm:px-5 min-h-9 sm:min-h-11 rounded-lg text-[13px] sm:text-[14px] font-semibold"
              style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
            >
              Open in Google Maps
              <Icon name="corner" size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Serving Swat */}
      <section data-reveal id="serving-swat" className="py-6 lg:py-10" style={{ backgroundColor: "#ffffff" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title" style={{ color: INK }}>
            Serving Mingora, Saidu Sharif and all of Swat
          </h2>
          <p className="text-[14px] leading-[22px] mt-2 max-w-3xl" style={{ color: MUTED }}>
            Sadaat Electrical Store is on Faizabad Road, Saidu Sharif — the administrative centre of Swat district.
            We supply lighting, switches, wiring, fans, home appliances and electrical accessories to homes, shops
            and contractors across Mingora, Saidu Sharif, Matta, Kabal, Khwaza Khela, Bahrain and Kalam. Order by
            phone or WhatsApp, or visit the shop. Cash on delivery and bank transfer accepted; delivery scope and
            warranty terms are confirmed with the store before ordering.
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {["Mingora", "Saidu Sharif", "Matta", "Kabal", "Khwaza Khela", "Bahrain", "Kalam"].map((area) => (
              <span
                key={area}
                className="px-3 py-1.5 rounded-full text-[12px] font-semibold"
                style={{ backgroundColor: LIGHT, color: BLUE, border: `1px solid ${LINE}` }}
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted brands */}
      <section data-reveal className="py-7 lg:py-8" style={{ backgroundColor: BLUE }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="font-display text-[14px] text-center mb-5"
            style={{ color: "#ffffff", fontWeight: 600 }}
          >
            Brands in Stock
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center justify-items-center">
            {brands.map((brand) => (
              <span
                key={brand}
                className="font-display text-[20px] select-none transition-colors hover:text-white"
                style={{ color: "rgba(255,255,255,0.72)", fontWeight: 600 }}
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Latest products */}
      {latest.length > 0 && (
        <section data-reveal id="latest-products" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHead title="Latest Products" action="View All" onAction={() => navigate("/products")} />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 items-stretch">
              {latest.map((product) => (
                <ProductTile
                  key={product.id}
                  product={product}
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                  handleAddToCart={handleAddToCart}
                  navigate={navigate}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section data-reveal className="py-10 lg:py-12" style={{ backgroundColor: NAVY }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-xl p-6 sm:p-8 text-center flex flex-col items-center gap-3"
            style={{ border: `1px solid rgba(255,255,255,0.14)` }}
          >
            <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
              {c.finalTitle}
            </h2>
            <p className="text-[16px] leading-[24px] max-w-xl" style={{ color: "rgba(255,255,255,0.72)" }}>
              {c.finalBody}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={`tel:${STORE.phone}`}
                className="press inline-flex items-center justify-center gap-2 px-5 sm:px-6 min-h-10 sm:min-h-12 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                style={{ backgroundColor: GOLD, color: NAVY, boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              >
                <Icon name="phone" size={18} />
                Call the store
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex items-center justify-center gap-2 px-5 sm:px-6 min-h-10 sm:min-h-12 rounded-lg text-[13px] sm:text-[14px] font-semibold"
                style={{ backgroundColor: WHATSAPP, color: "#ffffff", boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}
              >
                <Icon name="chat" size={18} />
                Message on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Desktop WhatsApp button (the mobile bar covers small screens) */}
      <a
        href={`https://wa.me/${STORE.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="hidden lg:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 px-4 min-h-12 rounded-full"
        style={{ backgroundColor: WHATSAPP, color: "#ffffff", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.2)" }}
      >
        <Icon name="chat" size={22} />
        <span className="text-[14px] font-semibold">WhatsApp</span>
      </a>

    </div>
  );
}
