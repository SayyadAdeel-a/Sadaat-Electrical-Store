import { useState, useEffect, useMemo } from "react";
import { priceLabel } from "../lib/format";
import { useParams, Link } from "react-router-dom";
import { fetchProductBySlug } from "../lib/api";
import { getOptimizedProductImage } from "../lib/images";
import { defaultVariant } from "../lib/variants";
import { STORE, absoluteUrl, STORE_ENTITY_ID } from "../lib/store";
import { usePageMeta } from "../lib/seo";
import { categoryLabel } from "../lib/categoryContent";
import { track } from "../lib/track";

const INK = "#0E2647";
const BLUE = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const WASH = "#F7F9FC";
const LIGHT = "#EEF2F8";
const WHATSAPP = "#15803D";
const GOLD_DEEP = "#B26A00";

function plainProductText(description) {
  if (!description) return "";
  return String(description)
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\u{FE0F}\u{200D}]/gu, "")
    .replace(/[*_#>•·–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanDetailLines(description) {
  if (!description) return [];
  return String(description)
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/\p{Extended_Pictographic}|[\u{FE0F}\u{200D}]/gu, "")
        .replace(/^[\s*_#>•·\-–—]+/, "")
        .replace(/\s*Pick the matching size.*$/i, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((line) => line && !/^available options\b/i.test(line))
    .filter((line) => !/^call or whatsapp sadaat electrical store/i.test(line));
}

function stockFor(product, variant) {
  if (variant) return Number(variant.stock || 0);
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  if (variants.length) return variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
  return Number(product?.stock || 0);
}

function metaDescriptionFor(product, activePrice) {
  const text = plainProductText(product.description);
  if (text) {
    const max = 155;
    if (text.length <= max) return text;
    const cut = text.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    const end = lastSpace > 80 ? cut.slice(0, lastSpace) : cut;
    return `${end.trimEnd()}…`;
  }
  return `${product.name} at Sadaat Electrical Store, Saidu Sharif, Swat. Rs ${priceLabel(activePrice).replace("Rs. ", "")}. Order by phone or WhatsApp ${STORE.phoneLabel}; availability confirmed before delivery.`;
}

const storeSeller = {
  "@id": STORE_ENTITY_ID,
  "@type": "ElectronicsStore",
  name: STORE.name,
  telephone: STORE.phone,
  url: absoluteUrl("/"),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Faizabad Rd",
    addressLocality: "Saidu Sharif",
    addressRegion: "Khyber Pakhtunkhwa",
    postalCode: "19130",
    addressCountry: "PK",
  },
};

export default function ProductDetail({ products, handleAddToCart, toggleFavorite, favorites }) {
  const { slug } = useParams();
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [pickedImage, setPickedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const propProduct = useMemo(
    () => (slug ? products.find((p) => p.slug === slug) || null : null),
    [products, slug]
  );
  const product = propProduct || fetchedProduct;
  const [selectedSku, setSelectedSku] = useState(null);
  const variants = useMemo(
    () => (Array.isArray(product?.variants) ? product.variants : []),
    [product],
  );
  const fallbackVariant = useMemo(() => defaultVariant(variants), [variants]);
  const activeVariant = useMemo(
    () => variants.find((v) => String(v.sku) === String(selectedSku)) || fallbackVariant,
    [variants, selectedSku, fallbackVariant],
  );

  const selectedImage = pickedImage ?? product?.mainImage ?? "";
  const detailLines = useMemo(() => cleanDetailLines(product?.description), [product]);
  const isFav = useMemo(() => product ? favorites.some(f => f.id === product.id) : false, [product, favorites]);
  const activePrice = activeVariant ? Number(activeVariant.price) : Number(product?.price || 0);
  const stock = activeVariant ? Number(activeVariant.stock || 0) : Number(product?.stock || 0);
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= 5;

  const productUrl = product ? absoluteUrl(`/product/${product.slug}`) : undefined;
  const categorySlug = product?.category ? String(product.category) : "all";
  const catLabel = categoryLabel(categorySlug);
  const variantPrices = variants.map((v) => Number(v.price)).filter(Number.isFinite);
  const lowPrice = variantPrices.length ? Math.min(...variantPrices) : activePrice;
  const highPrice = variantPrices.length ? Math.max(...variantPrices) : activePrice;
  const anyInStock = variants.length
    ? variants.some((v) => Number(v.stock || 0) > 0)
    : !isOutOfStock;

  usePageMeta({
    title: product ? product.name : "Product",
    description: product ? metaDescriptionFor(product, activePrice) : undefined,
    canonical: productUrl,
    ogImage: product?.mainImage || undefined,
    ogType: product ? "product" : undefined,
    robots: product ? "index, follow" : "noindex, follow",
    jsonLd: product
      ? [
          {
            "@context": "https://schema.org",
            "@type": "Product",
            "@id": `${productUrl}#product`,
            name: product.name,
            url: productUrl,
            image: product.mainImage ? [product.mainImage] : undefined,
            description: plainProductText(product.description) || `${product.name} available at ${STORE.name}.`,
            category: product.category,
            sku: product.sku ? String(product.sku) : undefined,
            itemCondition: "https://schema.org/NewCondition",
            offers: variants.length > 1
              ? {
                  "@type": "AggregateOffer",
                  priceCurrency: "PKR",
                  lowPrice: String(lowPrice),
                  highPrice: String(highPrice),
                  offerCount: variants.length,
                  availability: anyInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                  itemCondition: "https://schema.org/NewCondition",
                  url: productUrl,
                  seller: storeSeller,
                }
              : {
                  "@type": "Offer",
                  price: String(activePrice),
                  priceCurrency: "PKR",
                  availability: isOutOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
                  itemCondition: "https://schema.org/NewCondition",
                  url: productUrl,
                  sku: activeVariant?.sku ? String(activeVariant.sku) : (product.sku ? String(product.sku) : undefined),
                  seller: storeSeller,
                },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: catLabel, item: absoluteUrl(`/products?category=${encodeURIComponent(categorySlug)}`) },
              { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
            ],
          },
        ]
      : undefined,
  });

  useEffect(() => {
    if (propProduct || !slug) return undefined;
    let alive = true;
    fetchProductBySlug(slug)
      .then((data) => {
        if (alive && data && !data.error) setFetchedProduct(data);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [slug, propProduct]);

  if (!product) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] gap-4" role="status" aria-live="polite">
        <div aria-hidden="true" className="w-8 h-8 border-3 rounded-full animate-spin" style={{borderColor: '#DCE3EE', borderTopColor: '#0E2647'}} />
        <p className="text-sm" style={{color: '#4B5563'}}>Loading product…</p>
      </div>
    );
  }

  const handleWhatsAppOrder = () => {
    const cleanNumber = STORE.whatsapp;
    const variationLine = activeVariant
      ? `\nVariation: ${activeVariant.label} (SKU ${activeVariant.sku})`
      : "";
    const message = `Hello Sadaat Electrical Store. I want this product.

*${product.name}*${variationLine}
Rs. ${activePrice} x ${quantity} = Rs. ${activePrice * quantity}

Link: ${window.location.href}

Please confirm the price and delivery.`;
    const encodedMessage = encodeURIComponent(message);
    track("whatsapp_order", { item_name: product.name, value: activePrice * quantity, currency: "PKR" });
    window.location.assign(`https://wa.me/${cleanNumber}?text=${encodedMessage}`);
  };

  const related = products
    .filter((p) => p.id !== product.id && p.mainImage && stockFor(p) > 0)
    .sort((a, b) => {
      const sameCat = a.category === product.category ? 0 : 1;
      const bSameCat = b.category === product.category ? 0 : 1;
      return sameCat - bSameCat;
    })
    .slice(0, 4);
  const detailPoints = detailLines.slice(1);
  const visiblePoints = detailsOpen ? detailPoints : detailPoints.slice(0, 4);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#ffffff" }}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[13px]" style={{ color: MUTED }}>
            <li>
              <Link to="/" className="font-medium hover:underline" style={{ color: BLUE }}>Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="font-medium hover:underline" style={{ color: BLUE }}>{catLabel}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <span aria-current="page" className="font-medium" style={{ color: BLUE }}>{product.name}</span>
            </li>
          </ol>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 section-y">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
          {/* Images */}
          <div className="lg:sticky lg:top-[150px] lg:self-start">
            <div
              className="aspect-[16/10] sm:aspect-[4/3] overflow-hidden mb-3 rounded-xl p-4 sm:p-6"
              style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}` }}
            >
              <img
                src={getOptimizedProductImage(selectedImage, 800)}
                alt={product.name}
                width={800} height={600} fetchPriority="high" decoding="async"
                className="w-full h-full object-contain"
              />
            </div>
            {product.thumbnails && product.thumbnails.length > 0 && (
              <div className="grid grid-cols-5 gap-2">
                {[product.mainImage, ...product.thumbnails].filter(Boolean).map((img, idx) => (
                  <button type="button"
                    key={idx}
                    aria-label={`View photo ${idx + 1} of ${product.name}`}
                    aria-pressed={selectedImage === img}
                    onClick={() => setPickedImage(img)}
                    className={`step aspect-square overflow-hidden rounded-lg border-2 transition-[border-color,opacity] min-h-[44px] ${
                      selectedImage === img ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img width="400" height="300" src={getOptimizedProductImage(img, 120)} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain p-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <span className="text-[13px] font-semibold mb-2 block uppercase tracking-[0.08em]" style={{ color: BLUE }}>
              {catLabel}
            </span>

            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[26px] sm:text-[32px] leading-tight font-semibold mb-2" style={{ color: INK }}>{product.name}</h1>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-display text-[24px] font-semibold tabular-nums" style={{ color: BLUE }}>{priceLabel(activePrice)}</p>
                  {isOutOfStock && (
                    <span className="px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: "#fef2f2", color: "#DC2626" }}>Sold out</span>
                  )}
                  {isLowStock && (
                    <span className="px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: "#FDF1DE", color: GOLD_DEEP }}>Only {stock} left</span>
                  )}
                </div>
              </div>
              <button type="button"
                aria-label={isFav ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                aria-pressed={isFav}
                onClick={() => toggleFavorite(product)}
                className="step press shrink-0 w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center border rounded-lg"
                style={isFav ? { color: "#DC2626", borderColor: "#fecaca", backgroundColor: "#fef2f2" } : { borderColor: LINE, color: "#8695A5" }}
                title={isFav ? "Remove from wishlist" : "Add to wishlist"}>
                <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>

            <p className="mt-3 text-[13px] leading-[20px] font-medium" style={{ color: MUTED }}>
              Same-day delivery in Saidu Sharif &amp; Mingora · Cash on delivery · Sealed stock
            </p>

            {variants.length > 1 && (
              <div className="mt-4">
                <span id="pd-variant-label" className="text-[13px] font-semibold mb-2 block" style={{ color: MUTED }}>
                  Choose variation
                </span>
                <div role="group" aria-labelledby="pd-variant-label" className="flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const out = Number(variant.stock || 0) === 0;
                    const active = String(variant.sku) === String(activeVariant?.sku);
                    return (
                      <button
                        type="button"
                        key={variant.sku}
                        aria-pressed={active}
                        disabled={out}
                        onClick={() => { setSelectedSku(String(variant.sku)); setQuantity(1); }}
                        className={`step press px-3.5 py-2 rounded-lg text-[14px] font-semibold transition-colors min-h-11 ${
                          out ? "cursor-not-allowed opacity-50" : ""
                        }`}
                        style={active
                          ? { backgroundColor: BLUE, color: "#ffffff", border: `1px solid ${BLUE}` }
                          : { backgroundColor: "#ffffff", color: BLUE, border: `1px solid ${LINE}` }}
                        title={out ? `${variant.label} — out of stock` : variant.label}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!isOutOfStock && (
              <div className="mt-4">
                <span id="pd-qty-label" className="text-[13px] font-semibold mb-2 block" style={{ color: MUTED }}>
                  Quantity
                </span>
                <div role="group" aria-labelledby="pd-qty-label" className="inline-flex items-center rounded-lg" style={{ border: `1px solid ${LINE}` }}>
                  <button type="button" aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="step press w-11 h-11 flex items-center justify-center hover:bg-wash transition-colors rounded-l-lg"
                  >
                    -
                  </button>
                  <span aria-live="polite" className="w-11 text-center text-[14px] font-semibold tabular-nums" style={{ color: INK, borderLeft: `1px solid ${LINE}`, borderRight: `1px solid ${LINE}` }}>{quantity}</span>
                  <button type="button" aria-label="Increase quantity"
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    disabled={quantity >= stock}
                    className={`step press w-11 h-11 flex items-center justify-center transition-colors rounded-r-lg ${quantity >= stock ? "opacity-50 cursor-not-allowed" : "hover:bg-wash"}`}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col min-[420px]:flex-row gap-3 mt-4">
              <button
                onClick={() => !isOutOfStock && handleAddToCart(
                  product,
                  quantity,
                  activeVariant
                    ? { sku: activeVariant.sku, label: activeVariant.label, price: activeVariant.price, stock: activeVariant.stock }
                    : null,
                )}
                disabled={isOutOfStock}
                className={`btn-cta flex-1 gap-2 whitespace-nowrap order-2 min-[420px]:order-1 ${isOutOfStock ? "opacity-50 cursor-not-allowed" : "hover:brightness-110"}`}
                style={isOutOfStock ? { backgroundColor: "#4B5563", color: "#ffffff" } : { backgroundColor: BLUE, color: "#ffffff" }}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {isOutOfStock ? "Sold out" : "Add to cart"}
              </button>
              <button
                onClick={isOutOfStock ? undefined : handleWhatsAppOrder}
                disabled={isOutOfStock}
                className={`btn-cta flex-1 gap-2 whitespace-nowrap order-1 min-[420px]:order-2 ${isOutOfStock ? "opacity-50 cursor-not-allowed" : "hover:brightness-110"}`}
                style={isOutOfStock ? { backgroundColor: "#4B5563", color: "#ffffff" } : { backgroundColor: WHATSAPP, color: "#ffffff" }}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Order on WhatsApp
              </button>
            </div>

            {/* Product details */}
            {detailLines.length > 0 && (
              <div className="mt-5 pt-4" style={{ borderTop: `1px solid ${LINE}` }}>
                <h2 className="font-display text-[18px] font-semibold mb-2" style={{ color: INK }}>Product details</h2>
                <p className="text-[15px] leading-[24px]" style={{ color: MUTED }}>{detailLines[0]}</p>
                {detailPoints.length > 0 && (
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {visiblePoints.map((line, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[15px] leading-[24px]" style={{ color: MUTED }}>
                        <span className="mt-[10px] w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: BLUE }} />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {detailPoints.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((open) => !open)}
                    className="mt-2 inline-flex items-center min-h-9 text-[14px] font-semibold"
                    style={{ color: BLUE }}
                  >
                    {detailsOpen ? "Show less" : `Show ${detailPoints.length - 4} more`}
                  </button>
                )}
              </div>
            )}

            {/* Store contact */}
            <div className="mt-5 p-4 rounded-xl" style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}>
              <p className="text-[14px] leading-[22px] mb-3" style={{ color: MUTED }}>
                Available at Sadaat Electrical Store, Faizabad Rd, Saidu Sharif. Same-day delivery in Swat, cash on delivery and bank transfer accepted. Price and availability are confirmed before delivery.
              </p>
              <a href={`tel:${STORE.phone}`} className="step press inline-flex items-center gap-3 min-h-11" onClick={() => track("call_click", { place: "product_page" })}>
                <span className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: LIGHT }}>
                  <svg aria-hidden="true" className="w-5 h-5" style={{ color: BLUE }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                <span>
                  <span className="block text-[13px] font-semibold" style={{ color: MUTED }}>Call to order</span>
                  <span className="block text-[15px] font-semibold tabular-nums" style={{ color: INK }}>{STORE.phoneLabel}</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-8 lg:mt-10 pt-8 lg:pt-10" style={{ borderTop: `1px solid ${LINE}` }}>
            <h2 className="section-title mb-4" style={{ color: INK }}>More products</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  aria-label={`${p.name}, ${priceLabel(p.price)}`}
                  className="zoom group block rounded-xl bg-white p-3 sm:p-3.5 h-full"
                  style={{ border: `1px solid ${LINE}` }}
                >
                  <div className="aspect-[4/3] overflow-hidden mb-2 rounded-lg p-1.5" style={{ backgroundColor: WASH }}>
                    <img src={getOptimizedProductImage(p.mainImage, 300)} alt={p.name} width={300} height={225} loading="lazy" decoding="async" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-[12px] font-semibold mb-0.5" style={{ color: MUTED }}>
                    {categoryLabel(p.category)}
                  </p>
                  <h3 className="font-display text-[15px] font-semibold leading-tight line-clamp-2" style={{ color: INK }}>{p.name}</h3>
                  <p className="mt-1.5 text-[16px] font-semibold tabular-nums" style={{ color: BLUE }}>{priceLabel(p.price)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
