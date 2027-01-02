import { useNavigate, Link } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";
import { STORE, HOURS_TEXT } from "../lib/store";
import { ASSETS } from "../lib/assets";
import { priceLabel } from "../lib/format";
import { track } from "../lib/track";
import { useSiteContent } from "../lib/siteContent";

const BLUE = "#0E2647";
const NAVY = "#08182E";
const INK = "#0E2647";
const MUTED = "#4B5563";
const LIGHT = "#EEF2F8";
const WASH = "#F7F9FC";
const LINE = "#DCE3EE";
const GOLD = "#F5A218";
const WHATSAPP = "#15803D";
const DISCOUNT = "#DC2626";
const WHATSAPP_HERO_HREF = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(
  "Assalam o Alaikum, I need help with an order from your website."
)}`;
const WHATSAPP_BULK_HREF = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(
  "Assalam o Alaikum, I would like a bulk / wholesale quote."
)}`;

function buildHomeContent(c) {
  return {
    categories: [
      { name: "Lighting", slug: "lighting", image: c.catLightingImage || ASSETS.ledLights },
      { name: "Switches", slug: "switches", image: c.catSwitchesImage || ASSETS.switchesBedroom },
      { name: "Wiring", slug: "wiring", image: c.catWiringImage || ASSETS.copperWire },
      { name: "Fans", slug: "fans", image: c.catFansImage || ASSETS.fanPoster },
      { name: "Appliances", slug: "appliances", image: c.catAppliancesImage || ASSETS.heatingAppliances },
      { name: "Accessories", slug: "accessories", image: c.catAccessoriesImage || ASSETS.pvcConduit },
    ],
    reasons: [
      { icon: "shield", title: c.reason1Title, desc: c.reason1Desc },
      { icon: "tag", title: c.reason2Title, desc: c.reason2Desc },
      { icon: "truck", title: c.reason3Title, desc: c.reason3Desc },
      { icon: "support", title: c.reason4Title, desc: c.reason4Desc },
    ],
    arrivalsTitle: c.arrivalsTitle || "New Arrivals",
    arrivalsSubtitle: c.arrivalsSubtitle || "Fresh stock at in-store prices, delivered across Swat.",
  };
}

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    arrow: "M17 8l4 4m0 0l-4 4m4-4H3",
    corner: "M7 17L17 7M17 7H8M17 7v9",
    shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    tag: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
    support: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    truck: "M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1M5 17a2 2 0 104 0m-4 0a2 2 0 014 0m10 0a2 2 0 10-4 0m4 0a2 2 0 01-4 0",
    location: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
    cart: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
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
          <p className="text-[15px] mt-1.5" style={{ color: MUTED }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <button
          onClick={onAction}
          className="step press inline-flex items-center gap-1 px-4 min-h-10 rounded-lg text-[14px] font-semibold"
          style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: BLUE }}
        >
          {action}
          <Icon name="arrow" size={18} />
        </button>
      )}
    </div>
  );
}

function totalStock(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length) return variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
  return product.stock === undefined || product.stock === null ? null : Number(product.stock);
}

function ProductTile({ product, favorites, toggleFavorite, handleAddToCart, navigate }) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const isFamily = variants.length > 1;
  const stock = totalStock(product);
  const isOutOfStock = stock === 0;
  const fav = favorites?.some((f) => f.id === product.id);
  const prices = variants.map((v) => Number(v.price)).filter(Number.isFinite);
  const priceText = prices.length && Math.min(...prices) !== Math.max(...prices)
    ? `${priceLabel(Math.min(...prices))} – ${priceLabel(Math.max(...prices)).replace("Rs. ", "")}`
    : priceLabel(product.price);

  return (
    <article
      className="zoom bg-white rounded-xl p-3 sm:p-3.5 flex flex-col justify-between gap-2 h-full"
      style={{ border: `1px solid ${LINE}` }}
    >
      <div className="relative">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full rounded-lg overflow-hidden p-1.5 aspect-[4/3]"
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
          className="step press absolute top-2 right-2 w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: fav ? BLUE : MUTED }}
        >
          <svg
            width="17"
            height="17"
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
        <span className="text-[12px] font-semibold capitalize" style={{ color: MUTED }}>
          {product.category}
        </span>
        <h3 className="font-display text-[15px] leading-tight line-clamp-2" style={{ color: INK, fontWeight: 600 }}>
          {product.name}
        </h3>
        <p className="font-display text-[17px] tabular-nums mt-0.5" style={{ color: BLUE, fontWeight: 600 }}>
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
        className="step press w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 min-h-10 sm:min-h-11 rounded-lg text-[13px] sm:text-[14px] font-semibold whitespace-nowrap"
        style={
          isOutOfStock
            ? { backgroundColor: LIGHT, color: "#8695A5", cursor: "not-allowed" }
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
  const { categories, reasons, arrivalsTitle, arrivalsSubtitle } = buildHomeContent(c);

  const withPhotos = (products || []).filter((p) => p && p.mainImage && Number(p.price) > 0);
  const inStock = withPhotos.filter((p) => totalStock(p) !== 0);
  const pool = inStock.length >= 15 ? inStock : withPhotos;
  const arrivals = [...pool]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 15);

  return (
    <div className="pb-16 lg:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ backgroundColor: NAVY }}>
        <span
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 85% 0%, rgba(245,162,24,0.16) 0%, rgba(245,162,24,0) 62%)",
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-10 sm:py-12 lg:py-16 lg:min-h-[calc(100svh-7.5rem)]">
            <div className="lg:col-span-7 flex flex-col items-start gap-4 sm:gap-5 max-w-2xl">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#E8EEF6" }}
              >
                <Icon name="location" size={14} />
                Faizabad Rd, Saidu Sharif
              </span>

              <h1
                className="font-display text-[34px] sm:text-[46px] lg:text-[56px] leading-[1.08]"
                style={{ fontWeight: 700, letterSpacing: "-0.5px", color: "#ffffff" }}
              >
                {c.heroTitle}
              </h1>

              <p className="text-[16px] sm:text-[18px] leading-[26px] max-w-xl" style={{ color: "#C9D4E3" }}>
                {c.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1 w-full sm:w-auto">
                <a
                  href={WHATSAPP_HERO_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("whatsapp_click", { place: "hero" })}
                  className="step press inline-flex items-center justify-center gap-2 px-5 sm:px-7 min-h-11 sm:min-h-12 rounded-lg text-[15px] font-semibold"
                  style={{ backgroundColor: GOLD, color: NAVY }}
                >
                  <Icon name="chat" size={19} />
                  Order on WhatsApp
                </a>
                <a
                  href={`tel:${STORE.phone}`}
                  onClick={() => track("call_click", { place: "hero" })}
                  className="step press inline-flex items-center justify-center gap-2 min-h-11 sm:min-h-12 px-5 sm:px-7 rounded-lg text-[15px] font-semibold tabular-nums"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.45)", color: "#ffffff" }}
                >
                  <Icon name="phone" size={18} />
                  Call {STORE.phoneLabel}
                </a>
              </div>

              <button
                type="button"
                onClick={() => navigate("/products")}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold min-h-9 underline decoration-white/40 underline-offset-4"
                style={{ color: "#E8EEF6" }}
              >
                Or browse all products
                <Icon name="arrow" size={16} />
              </button>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3 pt-5 mt-1 w-full" style={{ borderTop: "1px solid rgba(255,255,255,0.2)" }}>
                {[
                  { icon: "location", label: "Visit the shop", value: "Faizabad Rd, Saidu Sharif" },
                  { icon: "clock", label: "Open hours", value: HOURS_TEXT },
                  { icon: "phone", label: "Call or WhatsApp", value: STORE.phoneLabel },
                ].map((row) => (
                  <div key={row.label} className="flex items-start gap-2.5">
                    <span className="mt-0.5 shrink-0" style={{ color: GOLD }}>
                      <Icon name={row.icon} size={18} />
                    </span>
                    <div>
                      <dt className="text-[12px] font-semibold uppercase tracking-[0.08em]" style={{ color: "#93A4BB" }}>
                        {row.label}
                      </dt>
                      <dd className="text-[14px] font-semibold tabular-nums" style={{ color: "#ffffff" }}>
                        {row.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5 w-full">
              <figure
                className="relative rounded-xl overflow-hidden"
                style={{ border: "1px solid rgba(255,255,255,0.16)", boxShadow: "0 24px 44px -20px rgba(0,0,0,0.65)" }}
              >
                <img
                  src={c.heroImage || ASSETS.shopFront}
                  alt="Sadaat Electrical Store on Faizabad Road, Saidu Sharif"
                  width="900"
                  height="507"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-[190px] sm:h-[260px] lg:h-[340px] object-cover"
                />
                <figcaption
                  className="absolute inset-x-0 bottom-0 p-4 text-[14px] font-semibold"
                  style={{ color: "#ffffff", background: "linear-gradient(to top, rgba(8,24,46,0.92) 0%, rgba(8,24,46,0) 100%)" }}
                >
                  Our shop on Faizabad Road, Saidu Sharif
                </figcaption>
              </figure>
              <p className="mt-3 text-[13px] leading-[20px]" style={{ color: "#93A4BB" }}>
                Cash on delivery · Same-day delivery across Swat · Sealed products with maker warranty
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section id="categories" className="section-y" style={{ backgroundColor: WASH }}>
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
                className="zoom group relative rounded-xl overflow-hidden aspect-[4/3] lg:aspect-[4/5]"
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

      {/* New arrivals */}
      {arrivals.length > 0 && (
        <section id="new-arrivals" className="section-y" style={{ backgroundColor: "#ffffff" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHead
              title={arrivalsTitle}
              subtitle={arrivalsSubtitle}
              action="View All"
              onAction={() => navigate("/products")}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-stretch">
              {arrivals.map((product) => (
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

      {/* How ordering works */}
      <section id="how-it-works" className="section-y" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <h2 className="section-title" style={{ color: INK }}>
              {c.howTitle}
            </h2>
            <p className="text-[15px] mt-1.5" style={{ color: MUTED }}>
              {c.howSubtitle}
            </p>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { n: "1", title: c.step1Title, desc: c.step1Desc },
              { n: "2", title: c.step2Title, desc: c.step2Desc },
              { n: "3", title: c.step3Title, desc: c.step3Desc },
            ].map((step) => (
              <li
                key={step.n}
                className="rounded-xl bg-white p-5 flex flex-col items-start gap-2"
                style={{ border: `1px solid ${LINE}` }}
              >
                <span
                  className="inline-flex w-9 h-9 items-center justify-center rounded-full text-[15px] font-bold tabular-nums"
                  style={{ backgroundColor: LIGHT, color: BLUE }}
                >
                  {step.n}
                </span>
                <h3 className="font-display text-[17px]" style={{ color: INK, fontWeight: 600 }}>
                  {step.title}
                </h3>
                <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Store gallery */}
      <section id="store-gallery" className="section-y" style={{ backgroundColor: "#ffffff" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <h2 className="section-title" style={{ color: INK }}>
              {c.storeTitle}
            </h2>
            <p className="text-[15px] mt-1.5" style={{ color: MUTED }}>
              {c.storeSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {[
              { src: ASSETS.shopFront, alt: "Sadaat Electrical Store front on Faizabad Road, Saidu Sharif", caption: "Shop front, Faizabad Rd" },
              { src: ASSETS.shopInterior1, alt: "Shelves of switches, sockets and electrical fittings inside the store", caption: "Shelves in the shop" },
              { src: ASSETS.shopInterior2, alt: "Boxes of bulbs and electrical accessories on the shelves", caption: "Stock on the shelves" },
              { src: ASSETS.shopFans, alt: "Fan light fittings on display at Sadaat Electrical Store", caption: "Fan light fittings" },
            ].map((shot) => (
              <figure
                key={shot.caption}
                className="relative rounded-xl overflow-hidden aspect-[4/3] lg:aspect-square"
                style={{ border: `1px solid ${LINE}` }}
              >
                <img height="600" width="800"
                  src={shot.src}
                  alt={shot.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <figcaption
                  className="absolute inset-x-0 bottom-0 p-3 text-[13px] font-semibold"
                  style={{ color: "#ffffff", background: "linear-gradient(to top, rgba(8,24,46,0.88) 0%, rgba(8,24,46,0) 100%)" }}
                >
                  {shot.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Bulk supply */}
      <section id="bulk-supply" className="section-y" style={{ backgroundColor: NAVY }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col items-start gap-4">
            <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
              {c.bulkTitle}
            </h2>
            <p className="text-[16px] leading-[25px]" style={{ color: "rgba(255,255,255,0.76)" }}>
              {c.bulkBody}
            </p>
            <a
              href={WHATSAPP_BULK_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "bulk" })}
              className="step press inline-flex items-center justify-center gap-2 px-5 sm:px-6 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: GOLD, color: NAVY }}
            >
              <Icon name="chat" size={18} />
              {c.bulkCta}
            </a>
          </div>
          <div className="lg:col-span-6">
            <div
              className="rounded-xl overflow-hidden aspect-[16/9]"
              style={{ border: "1px solid rgba(255,255,255,0.16)" }}
            >
              <img height="600" width="800"
                src={c.bulkImage || ASSETS.shopFans}
                alt="Shop stock on display at Sadaat Electrical Store"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why choose us + visit the store */}
      <section id="visit-store" className="section-y" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <h2 className="section-title" style={{ color: INK }}>
              {c.whyTitle}
            </h2>
            <p className="text-[15px] mt-1.5" style={{ color: MUTED }}>
              {c.whySubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-5 flex flex-col gap-3">
              {reasons.map((r) => (
                <div
                  key={r.title}
                  className="flex items-start gap-3 rounded-xl bg-white p-4"
                  style={{ border: `1px solid ${LINE}` }}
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
              <p className="text-[13px] leading-[20px] px-1" style={{ color: MUTED }}>
                Serving homes and shops in Swat since 2021. Cash on delivery and bank transfer accepted.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div
                className="rounded-xl bg-white p-4 sm:p-6"
                style={{ border: `1px solid ${LINE}` }}
              >
                <h3 className="font-display text-[20px]" style={{ color: INK, fontWeight: 600 }}>
                  {c.visitTitle}
                </h3>
                <p className="text-[14px] leading-[22px] mt-1.5" style={{ color: MUTED }}>
                  {c.visitBody}
                </p>

                <div className="rounded-lg overflow-hidden mt-4 h-[240px] sm:h-[300px]" style={{ border: `1px solid ${LINE}` }}>
                  <iframe
                    src={STORE.mapsEmbedUrl}
                    title="Sadaat Electrical Store on Google Maps"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                  {[
                    { icon: "location", label: "Location", value: "Faizabad Rd, Saidu Sharif" },
                    { icon: "clock", label: "Store hours", value: HOURS_TEXT },
                    { icon: "phone", label: "Call Us", value: STORE.phoneLabel },
                  ].map((row) => (
                    <div key={row.label} className="flex items-start gap-2.5 rounded-lg p-3" style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}>
                      <span className="shrink-0" style={{ color: BLUE }}>
                        <Icon name={row.icon} size={18} />
                      </span>
                      <div>
                        <p className="text-[12px] font-semibold" style={{ color: MUTED }}>
                          {row.label}
                        </p>
                        <p className="text-[14px] font-semibold tabular-nums" style={{ color: INK }}>
                          {row.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4">
                  <a
                    href={`tel:${STORE.phone}`}
                    onClick={() => track("call_click", { place: "visit_store" })}
                    className="step press inline-flex items-center justify-center gap-2 px-5 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
                    style={{ backgroundColor: BLUE, color: "#ffffff" }}
                  >
                    <Icon name="phone" size={18} />
                    Call {STORE.phoneLabel}
                  </a>
                  <a
                    href={`https://wa.me/${STORE.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("whatsapp_click", { place: "visit_store" })}
                    className="step press inline-flex items-center justify-center gap-2 px-5 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
                    style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
                  >
                    <Icon name="chat" size={18} />
                    WhatsApp us
                  </a>
                  <a
                    href={STORE.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-11 text-[14px] font-semibold"
                    style={{ color: BLUE }}
                  >
                    Open in Google Maps
                    <Icon name="corner" size={16} />
                  </a>
                </div>

                <p className="text-[13px] leading-[20px] mt-4" style={{ color: MUTED }}>
                  Also delivering to Mingora, Matta, Kabal, Khwaza Khela, Bahrain and Kalam across Swat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section-y" style={{ backgroundColor: NAVY }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-4">
          <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
            {c.finalTitle}
          </h2>
          <p className="text-[16px] leading-[24px] max-w-xl" style={{ color: "rgba(255,255,255,0.75)" }}>
            {c.finalBody}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1 w-full sm:w-auto">
            <a
              href={`tel:${STORE.phone}`}
              onClick={() => track("call_click", { place: "final_cta" })}
              className="step press inline-flex items-center justify-center gap-2 px-6 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: GOLD, color: NAVY }}
            >
              <Icon name="phone" size={18} />
              Call {STORE.phoneLabel}
            </a>
            <a
              href={`https://wa.me/${STORE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "final_cta" })}
              className="step press inline-flex items-center justify-center gap-2 px-6 min-h-11 sm:min-h-12 rounded-lg text-[14px] font-semibold"
              style={{ backgroundColor: WHATSAPP, color: "#ffffff" }}
            >
              <Icon name="chat" size={18} />
              Message on WhatsApp
            </a>
          </div>
          <p className="text-[13px]" style={{ color: "#93A4BB" }}>
            Faizabad Rd, Saidu Sharif · {HOURS_TEXT}
          </p>
        </div>
      </section>

    </div>
  );
}
