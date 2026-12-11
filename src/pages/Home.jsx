import { useNavigate } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";
import { STORE, HOURS_TEXT } from "../lib/store";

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

const categories = [
  { name: "Lighting", slug: "lighting", image: "/images/led_split_screen_poster.webp" },
  { name: "Switches", slug: "switches", image: "/images/switches_bedroom_split_screen.webp" },
  { name: "Wiring", slug: "wiring", image: "/images/copper_wire_split_screen.webp" },
  { name: "Fans", slug: "fans", image: "/images/split_screen_fan_poster.webp" },
  { name: "Appliances", slug: "appliances", image: "/images/split_screen_heating_appliances_bathroom.webp" },
  { name: "Accessories", slug: "accessories", image: "/images/pvc_conduit_split_screen.webp" },
];

const features = [
  {
    icon: "bolt",
    title: "Electrical Goods",
    desc: "Bulbs, cables, sockets, breakers and hand tools for a home or a shop. Tell us the job and we find the right part.",
    urdu: "اعلیٰ معیار کے الیکٹریکل پروڈکٹس",
    image: "/images/electrical_components_ceiling_split.webp",
    link: "/products",
    cta: "Shop electrical goods",
  },
  {
    icon: "bulb",
    title: "LED Lighting",
    desc: "Ceiling lights, panel lights, tube lights and outdoor lamps. Warm light for rooms, bright light for shops and yards.",
    urdu: "ایل ای ڈی لائٹنگ حل",
    image: "/images/led_split_screen_poster.webp",
    link: "/products?category=lighting",
    cta: "See lighting",
  },
  {
    icon: "toggle",
    title: "Switches and Wiring",
    desc: "Switches, sockets, plugs and copper wire for new wiring or a repair. We help you size the load for each room.",
    urdu: "سمارٹ سوئچ اور وائرنگ",
    image: "/images/switches_bedroom_split_screen.webp",
    link: "/products?category=switches",
    cta: "See switches",
  },
];

const summerItems = [
  { name: "Ceiling Fans", image: "/images/split_screen_fan_poster.webp", discount: "15% Off", link: "/products?category=fans" },
  { name: "Water Heaters", image: "/images/split_screen_heating_appliances_bathroom.webp", discount: "10% Off", link: "/products?category=appliances" },
  { name: "LED Lights", image: "/images/led_split_screen_poster.webp", discount: "20% Off", link: "/products?category=lighting" },
  { name: "Smart Switches", image: "/images/switches_bedroom_split_screen.webp", discount: "12% Off", link: "/products?category=switches" },
];

const rangeCards = [
  {
    title: "Solar Solutions",
    desc: "Hybrid inverters, solar panels and DC breakers for reliable backup power.",
    image: "/images/solar_split_screen.webp",
    link: "/products?category=appliances",
  },
  {
    title: "Luxury Lighting",
    desc: "Modern chandeliers, wall sconces and warm architectural LED fixtures.",
    image: "/images/luxury_lighting_split_screen.webp",
    link: "/products?category=lighting",
  },
  {
    title: "Electrical Components",
    desc: "Distribution boards, circuit breakers and industrial grade switchgear.",
    image: "/images/electrical_components_ceiling_split.webp",
    link: "/products?category=accessories",
  },
];

const reasons = [
  {
    icon: "shield",
    title: "Genuine Products",
    desc: "100% original factory sealed items with official brand warranty.",
  },
  {
    icon: "tag",
    title: "Best Prices",
    desc: "Fair wholesale and retail rates for homes and contractors. Pay by cash or card in the shop.",
  },
  {
    icon: "truck",
    title: "Fast Delivery",
    desc: "Same day dispatch across Saidu Sharif, Mingora and Swat.",
  },
  {
    icon: "support",
    title: "Expert Support",
    desc: "Friendly guidance on load sizing, wiring and lighting layout.",
  },
];

const brands = ["PHILIPS", "OSRAM", "Schneider", "HAVELLS", "ORIENT", "PAK FAN"];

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
          className="inline-flex items-center gap-1 px-4 min-h-11 rounded-full text-[14px] font-semibold hover:bg-brand-blue-light"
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
  const stock = product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  const isOutOfStock = stock === 0;
  const fav = favorites?.some((f) => f.id === product.id);

  return (
    <article
      className="lift zoom bg-white rounded-xl p-3 flex flex-col justify-between gap-2 h-full"
      style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
    >
      <div className="relative">
        <button
          onClick={() => navigate(`/product/${product.slug}`)}
          className="block w-full rounded-lg overflow-hidden p-1.5"
          style={{ backgroundColor: WASH, aspectRatio: "4 / 3" }}
          aria-label={product.name}
        >
          <img
            src={getOptimizedProductImage(product.mainImage, 500)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain"
          />
        </button>

        {isOutOfStock && (
          <span
            className="absolute top-2 left-2 px-2.5 py-1 rounded-full text-[12px] font-semibold"
            style={{ backgroundColor: DISCOUNT, color: "#ffffff" }}
          >
            Sold out
          </span>
        )}

        <button
          onClick={() => toggleFavorite(product)}
          aria-label="Add to wishlist"
          className="absolute top-2 right-2 w-11 h-11 rounded-full flex items-center justify-center"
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
          Rs {product.price}
        </p>
      </div>

      <button
        onClick={() => !isOutOfStock && handleAddToCart(product)}
        disabled={isOutOfStock}
        className="press w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-11 rounded-lg text-[14px] font-semibold"
        style={
          isOutOfStock
            ? { backgroundColor: "#EEF2F8", color: "#8695A5", cursor: "not-allowed" }
            : { backgroundColor: BLUE, color: "#ffffff" }
        }
      >
        <Icon name="cart" size={18} />
        {isOutOfStock ? "Sold out" : "Add to Cart"}
      </button>
    </article>
  );
}

export default function Home({ products, handleAddToCart, toggleFavorite, favorites }) {
  const navigate = useNavigate();
  const latest = [...(products || [])]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  return (
    <div className="pb-16 lg:pb-0" style={{ backgroundColor: "#F4F6FA" }}>
      {/* Hero */}
      <section className="bg-white py-5 lg:py-6">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 max-lg:[&>*:nth-child(3)]:hidden"
            style={{ border: `1px solid ${LINE}`, backgroundColor: LIGHT, boxShadow: SOFT }}
          >
            <div className="lg:col-span-5 p-5 sm:p-8 lg:p-8 flex flex-col justify-center items-start gap-3 sm:gap-4">
              <span
                className="enter inline-flex items-center px-3.5 py-1.5 rounded-full text-[12px] font-semibold tracking-wide"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
              >
                SADAAT ELECTRICAL STORE
              </span>

              <h1
                className="enter enter-2 font-display text-[30px] lg:text-[44px] leading-[1.18] lg:leading-[1.18]"
                style={{ color: INK, fontWeight: 700, letterSpacing: "-0.5px" }}
              >
                Electrical Products for Your Home and Business
              </h1>

              <p className="enter enter-2 text-[16px] leading-[24px]" style={{ color: MUTED }}>
                Lighting, wiring and appliances for homes and shops across Swat.
              </p>

              <div className="enter enter-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 pt-1 w-full sm:w-auto">
                <button
                  onClick={() => navigate("/products")}
                  className="press inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold"
                  style={{ backgroundColor: BLUE, color: "#ffffff", boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}
                >
                  Shop all products
                  <Icon name="arrow" size={18} />
                </button>
                <button
                  onClick={() => navigate("/contact")}
                  className="inline-flex items-center justify-center min-h-12 px-6 rounded-lg text-[14px] font-semibold"
                  style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
                >
                  Visit the store
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-3 sm:pt-4 w-full" style={{ borderTop: `1px solid ${LINE}` }}>
                {[
                  { value: "500+", label: "Products" },
                  { value: "6", label: "Categories" },
                  { value: "Swat", label: "Location" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display text-[15px] sm:text-[18px] tabular-nums" style={{ color: INK, fontWeight: 600 }}>
                      {stat.value}
                    </p>
                    <p className="text-[14px]" style={{ color: MUTED }}>
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => navigate("/products?category=lighting")}
              className="lg:col-span-3 relative min-h-[150px] sm:min-h-[220px] lg:min-h-[400px] overflow-hidden group"
              style={{ borderTop: `1px solid ${LINE}`, backgroundColor: "#ffffff" }}
            >
              <img
                src="/images/split_screen_hero.webp"
                alt="Living room lit by a modern chandelier"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ objectPosition: "100% 50%" }}
              />
              <span
                className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
              >
                Shop lighting
                <span style={{ color: BLUE }}>
                  <Icon name="corner" size={16} />
                </span>
              </span>
            </button>

            <button
              onClick={() => navigate("/products?category=switches")}
              className="lg:col-span-4 relative min-h-[150px] sm:min-h-[220px] lg:min-h-[400px] overflow-hidden group"
              style={{ borderTop: `1px solid ${LINE}`, backgroundColor: "#ffffff" }}
            >
              <img
                src="/images/switches_bedroom_split_screen.webp"
                alt="Touch switches and sockets on a wall"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ objectPosition: "0% 50%" }}
              />
              <span
                className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
              >
                Shop switches
                <span style={{ color: BLUE }}>
                  <Icon name="corner" size={16} />
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section id="categories" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            title="Shop by Category"
            subtitle="Browse our wide range of electrical products"
            action="View All"
            onAction={() => navigate("/products")}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => navigate(`/products?category=${cat.slug}`)}
                className="lift zoom group relative rounded-xl overflow-hidden aspect-[4/3] lg:aspect-[4/5]"
                style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
                <img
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
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* What we sell */}
      <section id="what-we-sell" className="bg-white section-y" aria-labelledby="what-we-sell-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHead
            titleId="what-we-sell-title"
            title="What We Sell"
            subtitle="Electrical goods, lighting and wiring for homes, shops and contractors in Swat."
            action="View All"
            onAction={() => navigate("/products")}
          />

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {features.map((f, fi) => (
              <article
                key={f.title}
                className={`lift bg-white rounded-xl overflow-hidden flex flex-col ${fi === 2 ? "max-lg:hidden" : ""}`}
                style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
                <div className="zoom relative max-lg:hidden lg:block lg:h-32 overflow-hidden" style={{ backgroundColor: LIGHT }}>
                  <img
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
                  <span
                    className="absolute left-3 bottom-3 sm:left-5 sm:bottom-5 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#ffffff", color: GOLD_DEEP, boxShadow: "0 2px 8px rgba(8,24,46,0.2)" }}
                  >
                    <Icon name={f.icon} size={20} />
                  </span>
                </div>

                <div className="p-3 sm:p-4 flex flex-col gap-1.5 sm:gap-2 flex-1">
                  <h3 className="font-display text-[18px]" style={{ color: INK, fontWeight: 600 }}>
                    {f.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] line-clamp-2 lg:line-clamp-none" style={{ color: MUTED }}>
                    {f.desc}
                  </p>
                  <p dir="rtl" lang="ur" className="font-urdu text-[12px] lg:text-[14px] text-right max-lg:hidden lg:block" style={{ color: BLUE }}>
                    {f.urdu}
                  </p>
                  <button
                    onClick={() => navigate(f.link)}
                    className="mt-auto pt-2 inline-flex items-center gap-1.5 self-start text-[14px] font-semibold min-h-11"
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
        <section id="featured-products" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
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
      <section id="offers" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            {
              tag: "Lighting",
              title: "Up to 20% Off",
              body: "On selected lighting",
              cta: "Shop Lighting",
              image: "/images/led_split_screen_poster.webp",
              link: "/products?category=lighting",
            },
            {
              tag: "Wiring",
              title: "Copper Wiring",
              body: "For home and shop wiring",
              cta: "Shop wiring",
              image: "/images/copper_wire_split_screen.webp",
              link: "/products?category=wiring",
            },
          ].map((promo) => (
                          <div
                key={promo.title}
                className="lift rounded-xl p-5 sm:p-6 flex items-center justify-between gap-5"
                style={{ backgroundColor: LIGHT, border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
              <div className="flex flex-col items-start gap-2 sm:gap-3">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold"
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
                  className="press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold"
                  style={{ backgroundColor: BLUE, color: "#ffffff" }}
                >
                  {promo.cta}
                </button>
              </div>
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-lg overflow-hidden p-2 shrink-0"
                style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}
              >
                <img src={promo.image} alt={promo.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Summer collection */}
      <section id="summer-collection" className="py-6 lg:py-10" style={{ backgroundColor: LIGHT }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-3 lg:gap-4">
            <span
              className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[12px] font-semibold"
              style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
            >
              Summer Collection 2026
            </span>
            <h2 className="section-title" style={{ color: INK }}>
              Beat the Heat This Summer
            </h2>
            <p className="text-[16px] leading-[24px]" style={{ color: MUTED }}>
              Stay cool with energy efficient ceiling fans, high speed exhaust fans and
              inverter friendly cooling appliances built for Swat summers.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            {summerItems.map((item) => (
              <button
                key={item.name}
                onClick={() => navigate(item.link)}
                className="lift zoom bg-white rounded-xl p-3 flex flex-col gap-2 text-left"
                style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-[16px]" style={{ color: INK, fontWeight: 600 }}>
                    {item.name}
                  </span>
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold"
                    style={{ backgroundColor: DISCOUNT, color: "#ffffff" }}
                  >
                    {item.discount}
                  </span>
                </span>
                <span
                  className="block rounded-lg p-2 overflow-hidden"
                  style={{ aspectRatio: "16 / 10", backgroundColor: WASH }}
                >
                  <img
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
      <section id="explore-range" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h2 className="section-title" style={{ color: INK }}>
              Explore Our Range
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {rangeCards.map((card, ci) => (
              <article
                key={card.title}
                className={`lift zoom bg-white rounded-xl overflow-hidden flex flex-col ${ci === 2 ? "col-span-2 lg:col-span-1" : ""}`}
                style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
                <div style={{ aspectRatio: "16 / 10", backgroundColor: WASH }}>
                  <img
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
                    className="inline-flex items-center gap-1 text-[14px] font-semibold min-h-11 mt-1"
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
      <section id="premium-switches" className="py-6 lg:py-10" style={{ backgroundColor: NAVY }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-6">
            <div
              className="rounded-xl overflow-hidden bg-white"
              style={{ border: `1px solid rgba(255,255,255,0.14)`, boxShadow: "0 18px 40px -20px rgba(0,0,0,0.7)", aspectRatio: "16 / 10" }}
            >
              <img
                src="/images/split_screen_electrical_poster.webp"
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
              Premium Switches and Sockets
            </h2>
            <p className="text-[16px] leading-[24px]" style={{ color: "rgba(255,255,255,0.72)" }}>
              Upgrade your walls with modern touch sensitive glass switches, fire retardant
              polycarbonate plates and universal power sockets for homes and shops.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => navigate("/products?category=switches")}
                className="press inline-flex items-center justify-center px-6 min-h-12 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: GOLD, color: NAVY, boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              >
                Shop switches
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section id="why-choose-us" className="bg-white py-6 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="section-title" style={{ color: INK }}>
              Why Choose Us
            </h2>
            <p className="text-[14px] mt-1" style={{ color: MUTED }}>
              What you get when you shop with us
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {reasons.map((r) => (
              <article
                key={r.title}
                className="lift bg-white rounded-xl p-4 flex flex-col items-start gap-2"
                style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: LIGHT, color: BLUE }}
                >
                  <Icon name={r.icon} size={24} />
                </span>
                <h3 className="font-display text-[16px]" style={{ color: INK, fontWeight: 600 }}>
                  {r.title}
                </h3>
                <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
                  {r.desc}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Visit our store */}
      <section id="visit-store" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col items-start gap-3 lg:gap-4">
            <span
              className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[12px] font-semibold"
              style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
            >
              Visit Us
            </span>
            <h2 className="section-title" style={{ color: INK }}>
              Come Visit Our Store
            </h2>
            <p className="text-[14px] leading-[22px]" style={{ color: MUTED }}>
              Drop by our showroom in Saidu Sharif to inspect lighting fixtures, switches and
              cables in person.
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
              className="press inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold mt-2"
              style={{ backgroundColor: BLUE, color: "#ffffff", boxShadow: "0 1px 2px rgba(0,0,0,0.06)" }}
            >
              <Icon name="phone" size={18} />
              Call the store
            </a>
          </div>

          <div className="lg:col-span-7">
            <div
              className="rounded-xl overflow-hidden bg-white h-[200px] sm:h-[260px] lg:h-[340px]"
              style={{ border: `1px solid ${LINE}`, boxShadow: SOFT }}
            >
              <a
                href={STORE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="zoom block relative w-full h-full"
                aria-label="Open the store location in Google Maps"
              >
                <img
                  src="/shop-front.webp"
                  alt="Sadaat Electrical Store storefront in Saidu Sharif"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 px-4 min-h-11 rounded-lg text-[14px] font-semibold"
                  style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK, boxShadow: SOFT }}
                >
                  Open in Google Maps
                  <Icon name="corner" size={16} />
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted brands */}
      <section className="py-7 lg:py-8" style={{ backgroundColor: BLUE }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="font-display text-[14px] text-center mb-5 uppercase"
            style={{ color: GOLD, fontWeight: 600, letterSpacing: "0.16em" }}
          >
            Brands in Stock
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center justify-items-center">
            {brands.map((brand) => (
              <span
                key={brand}
                className="font-display text-[20px] tracking-wider uppercase select-none transition-colors hover:text-white"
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
        <section id="latest-products" className="py-6 lg:py-10" style={{ backgroundColor: WASH }}>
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
      <section className="py-10 lg:py-12" style={{ backgroundColor: NAVY }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-xl p-6 sm:p-8 text-center flex flex-col items-center gap-3"
            style={{ border: `1px solid rgba(255,255,255,0.14)` }}
          >
            <h2 className="font-display text-[26px] sm:text-[32px] leading-[1.2]" style={{ color: "#ffffff", fontWeight: 700 }}>
              Ready to Power Up?
            </h2>
            <p className="text-[16px] leading-[24px] max-w-xl" style={{ color: "rgba(255,255,255,0.72)" }}>
              Whether you are renovating your home, wiring a new office or upgrading your
              lighting, our team is ready to help you pick the right parts.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={`tel:${STORE.phone}`}
                className="press inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: GOLD, color: NAVY, boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
              >
                <Icon name="phone" size={18} />
                Call the store
              </a>
              <a
                href={`https://wa.me/${STORE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold"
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
