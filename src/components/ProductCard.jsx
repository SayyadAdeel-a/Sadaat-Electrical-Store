import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";
import { priceLabel } from "../lib/format";

export default function ProductCard({ product, onAddToCart, isFavorite, onToggleFavorite }) {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(product.mainImage);
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const isFamily = variants.length > 1;

  const stock = isFamily
    ? variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
    : product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  const isOutOfStock = stock === 0;
  const stockTag = isOutOfStock
    ? { label: "Out of Stock", key: "outofstock" }
    : !isFamily && stock !== null && stock <= 5
      ? { label: `Only ${stock} left`, key: "lowstock" }
      : null;

  const prices = variants.map((v) => Number(v.price)).filter(Number.isFinite);
  const minPrice = prices.length ? Math.min(...prices) : Number(product.price);
  const maxPrice = prices.length ? Math.max(...prices) : Number(product.price);
  const priceText = minPrice === maxPrice
    ? priceLabel(minPrice)
    : `${priceLabel(minPrice)} – ${priceLabel(maxPrice).replace("Rs. ", "")}`;

  return (
    <div className="lift zoom group relative flex h-full flex-col rounded-xl bg-white p-2.5 sm:p-3" style={{border: '1px solid #DCE3EE'}}
>
      {/* Image */}
      <Link to={`/product/${product.slug}`} className="block relative aspect-square sm:aspect-[4/3] overflow-hidden mb-2 sm:mb-2 rounded-lg bg-brand-blue-light">
        <img
          src={getOptimizedProductImage(selectedImage, 400)}
          alt={product.name}
          loading="lazy" decoding="async" width={400} height={300}
          className="w-full h-full object-cover"
        />
        {stockTag && (
          <span
            className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 px-1.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold rounded"
            style={{ backgroundColor: stockTag.key === "outofstock" ? "#DC2626" : "#A35F00", color: "#ffffff" }}
          >
            {stockTag.label}
          </span>
        )}
        {onToggleFavorite && (
          <button type="button"
            aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={Boolean(isFavorite)}
            onClick={(e) => { e.preventDefault(); onToggleFavorite(product); }}
            className="step press absolute top-1.5 right-1.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center bg-white/90 hover:bg-white rounded-full transition-colors"
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        )}
      </Link>

      {/* Thumbnails */}
      {product.thumbnails && product.thumbnails.length > 0 && (
        <div className="hidden sm:flex gap-1.5 mb-3">
          {[product.mainImage, ...product.thumbnails]
            .filter(Boolean)
            .slice(0, 4)
            .map((img, idx) => (
              <button type="button"
                key={idx}
                aria-label={`View photo ${idx + 1} of ${product.name}`}
                aria-pressed={selectedImage === img}
                onMouseEnter={() => setSelectedImage(img)}
                onClick={() => setSelectedImage(img)}
                className={`step w-8 h-8 rounded overflow-hidden border transition-[border-color,opacity] ${
                  selectedImage === img
                    ? "border-ink"
                    : "border-outline hover:border-ink"
                }`}
              >
                <img src={getOptimizedProductImage(img, 80)} alt="" loading="lazy" decoding="async" width={80} height={80} className="w-full h-full object-cover" />
              </button>
            ))}
        </div>
      )}

      {/* Info */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link to={`/product/${product.slug}`}>
            <h3 className="text-xs sm:text-[13px] font-medium leading-tight line-clamp-2 sm:truncate hover:underline">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs sm:text-[13px] font-semibold tabular-nums">{priceText}</p>
          {isFamily && (
            <p className="text-[10px] sm:text-[11px]" style={{ color: "#8695A5" }}>
              {variants.length} variations
            </p>
          )}
        </div>
        <button type="button"
          aria-label={isOutOfStock
            ? `${product.name} is out of stock`
            : isFamily
              ? `Choose options for ${product.name}`
              : `Add ${product.name} to cart`}
          onClick={() => {
            if (isOutOfStock) return;
            if (isFamily) navigate(`/product/${product.slug}`);
            else onAddToCart(product);
          }}
          disabled={isOutOfStock}
          className={`step press shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-lg ${
            isOutOfStock
              ? "bg-brand-blue-light border border-outline text-subtle cursor-not-allowed"
              : "border border-outline hover:bg-ink hover:text-white hover:border-ink"
          }`}
          title={isOutOfStock ? "Out of stock" : isFamily ? "Choose options" : "Add to cart"}
        >
          {isFamily ? (
            <svg aria-hidden="true" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <svg aria-hidden="true" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
