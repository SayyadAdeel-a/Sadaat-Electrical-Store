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

function plainProductText(description) {
  if (!description) return "";
  return String(description)
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\u{FE0F}\u{200D}]/gu, "")
    .replace(/[*_#>•·–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
        <p className="text-sm" style={{color: '#4B5563'}}>Loading product�</p>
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
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const sameCat = a.category === product.category ? 0 : 1;
      const bSameCat = b.category === product.category ? 0 : 1;
      return sameCat - bSameCat;
    })
    .slice(0, 4);

  return (
    <div className="min-h-screen" style={{backgroundColor: '#F4F6FA'}}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="py-3" style={{borderBottom: '1px solid #EEF2F8'}}>
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm" style={{color: '#4B5563'}}>
            <li>
              <Link to="/" className="font-medium hover:underline" style={{color: '#0E2647'}}>Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="font-medium hover:underline" style={{color: '#0E2647'}}>{catLabel}</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <span aria-current="page" className="font-medium" style={{color: '#0E2647'}}>{product.name}</span>
            </li>
          </ol>
        </div>
      </nav>

      <div data-reveal className="max-w-7xl mx-auto px-4 lg:px-6 section-y">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
          {/* Images */}
          <div>
            <div className="zoom aspect-[4/3] overflow-hidden mb-3 rounded-xl" style={{backgroundColor: '#EEF2F8'}}>
              <img
                src={getOptimizedProductImage(selectedImage, 800)}
                alt={product.name}
                width={800} height={600} fetchPriority="high" decoding="async"
                className="w-full h-full object-cover"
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
                    <img width="400" height="300" src={getOptimizedProductImage(img, 120)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <span className="text-xs font-semibold mb-3 block" style={{color: '#0E2647'}}>
              {product.category}
            </span>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl lg:text-3xl font-semibold mb-2" style={{color: '#0E2647'}}>{product.name}</h1>
                <div className="flex items-center gap-3">
                  <p className="text-xl font-semibold" style={{color: '#0E2647'}}>{priceLabel(activePrice)}</p>
                  {isOutOfStock && (
                    <span className="px-3 py-1 text-xs font-semibold rounded-md" style={{backgroundColor: '#fef2f2', color: '#DC2626'}}>Sold out</span>
                  )}
                  {isLowStock && (
                    <span className="px-3 py-1 text-xs font-semibold rounded-md" style={{backgroundColor: '#FDF1DE', color: '#B26A00'}}>Only {stock} left</span>
                  )}
                </div>
              </div>
              <button type="button"
                aria-label={isFav ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
                aria-pressed={isFav}
                onClick={() => toggleFavorite(product)}
                className={`step press shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center border rounded-lg ${
                  isFav ? 'bg-error-light border-error-line' : 'hover:bg-wash'
                }`}
                style={isFav ? {color: '#DC2626'} : {borderColor: '#DCE3EE', color: '#8695A5'}}
                title={isFav ? 'Remove from wishlist' : 'Add to wishlist'}>
                <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>

            {variants.length > 1 && (
              <div className="my-4 sm:my-5">
                <span id="pd-variant-label" className="text-xs font-semibold mb-2.5 block" style={{ color: '#4B5563' }}>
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
                        className={`step press px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-11 ${
                          out ? 'cursor-not-allowed opacity-50' : ''
                        }`}
                        style={active
                          ? { backgroundColor: '#0E2647', color: '#ffffff', border: '1px solid #0E2647' }
                          : { backgroundColor: '#ffffff', color: '#0E2647', border: '1px solid #DCE3EE' }}
                        title={out ? `${variant.label} — out of stock` : variant.label}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.description && (
              <div className="my-4 sm:my-6">
                <h2 className="text-sm font-semibold mb-2" style={{color: '#0E2647'}}>Product details</h2>
                <div
                  className="text-sm leading-relaxed whitespace-pre-line"
                  style={{color: '#4B5563'}}
                >
                  {product.description}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!isOutOfStock && (
              <div className="mb-4 sm:mb-6">
                <span id="pd-qty-label" className="text-xs font-semibold mb-3 block" style={{color: '#4B5563'}}>
                  Quantity
                </span>
                <div role="group" aria-labelledby="pd-qty-label" className="inline-flex items-center rounded-lg" style={{border: '1px solid #DCE3EE'}}>
                  <button type="button" aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="step press w-12 h-12 flex items-center justify-center hover:bg-wash transition-colors rounded-l-lg"
                  >
                    -
                  </button>
                  <span aria-live="polite" className="w-12 text-center text-sm font-semibold tabular-nums" style={{color: '#0E2647', borderLeft: '1px solid #DCE3EE', borderRight: '1px solid #DCE3EE'}}>{quantity}</span>
                  <button type="button" aria-label="Increase quantity"
                    onClick={() => setQuantity(Math.min(stock, quantity + 1))}
                    disabled={quantity >= stock}
                    className={`step press w-12 h-12 flex items-center justify-center transition-colors rounded-r-lg ${quantity >= stock ? 'opacity-50 cursor-not-allowed' : 'hover:bg-wash'}`}
                  >
                    +
                  </button>
                </div>
                {isLowStock && <p className="text-xs mt-2" style={{color: '#B26A00'}}>Maximum {stock} per order</p>}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col min-[420px]:flex-row gap-3 mb-4 sm:mb-6">
              <button
                onClick={() => !isOutOfStock && handleAddToCart(
                  product,
                  quantity,
                  activeVariant
                    ? { sku: activeVariant.sku, label: activeVariant.label, price: activeVariant.price, stock: activeVariant.stock }
                    : null,
                )}
                disabled={isOutOfStock}
                className={`btn-cta flex-1 gap-2 ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-110'}`}
                style={isOutOfStock ? {backgroundColor: '#4B5563', color: '#ffffff'} : {backgroundColor: '#0E2647', color: '#ffffff'}}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {isOutOfStock ? 'Sold out' : 'Add to cart'}
              </button>
              <button
                onClick={isOutOfStock ? undefined : handleWhatsAppOrder}
                disabled={isOutOfStock}
                className={`btn-cta flex-1 gap-2 ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:brightness-110'}`}
                style={isOutOfStock ? {backgroundColor: '#4B5563', color: '#ffffff'} : {backgroundColor: '#15803D', color: '#ffffff'}}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Order
              </button>
            </div>

            {/* Store contact */}
            <div className="p-4 rounded-xl" style={{backgroundColor: '#F7F9FC', border: '1px solid #DCE3EE'}}>
              <p className="text-xs mb-2" style={{color: '#4B5563'}}>Available at Sadaat Electrical Store, Saidu Sharif, Swat. Price and availability confirmed before delivery. Cash on delivery and bank transfer accepted.</p>
              <a href={`tel:${STORE.phone}`} className="step press flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{backgroundColor: 'rgba(14,38,71,0.1)'}}>
                  <svg aria-hidden="true" className="w-5 h-5" style={{color: '#0E2647'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{color: '#0E2647'}}>Call to order</p>
                  <p className="text-xs font-medium" style={{color: '#0E2647'}}>{STORE.phoneLabel}</p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-8 lg:mt-10 pt-8 lg:pt-10" style={{borderTop: '1px solid #DCE3EE'}}>
            <h2 className="section-title mb-4" style={{color: '#0E2647'}}>More products</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  aria-label={`${p.name}, ${priceLabel(p.price)}`}
                  className="lift zoom group block"
                >
                  <div className="aspect-[4/3] overflow-hidden mb-2 rounded-lg" style={{backgroundColor: '#EEF2F8'}}>
                    <img src={getOptimizedProductImage(p.mainImage, 300)} alt={p.name} width={300} height={225} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="text-[13px] font-medium leading-tight truncate" style={{color: '#0E2647'}}>{p.name}</h3>
                  <p className="text-[13px] font-semibold tabular-nums" style={{color: '#0E2647'}}>{priceLabel(p.price)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
