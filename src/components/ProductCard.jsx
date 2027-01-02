import { Link, useNavigate } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";
import { priceLabel } from "../lib/format";
import { categoryLabel } from "../lib/categoryContent";

const BLUE = "#0E2647";
const MUTED = "#4B5563";
const LINE = "#DCE3EE";
const WASH = "#F7F9FC";
const LIGHT = "#EEF2F8";
const DISCOUNT = "#DC2626";
const LOW_STOCK = "#A35F00";

export default function ProductCard({ product, onAddToCart, isFavorite, onToggleFavorite }) {
  const navigate = useNavigate();
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const isFamily = variants.length > 1;

  const stock = isFamily
    ? variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
    : product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  const isOutOfStock = stock === 0;
  const isLowStock = !isFamily && stock !== null && stock > 0 && stock <= 5;

  const prices = variants.map((v) => Number(v.price)).filter(Number.isFinite);
  const minPrice = prices.length ? Math.min(...prices) : Number(product.price);
  const maxPrice = prices.length ? Math.max(...prices) : Number(product.price);
  const priceText = minPrice === maxPrice
    ? priceLabel(minPrice)
    : `${priceLabel(minPrice)} – ${priceLabel(maxPrice).replace("Rs. ", "")}`;

  const handleAction = () => {
    if (isOutOfStock) return;
    if (isFamily) navigate(`/product/${product.slug}`);
    else onAddToCart(product);
  };

  return (
    <article
      className="zoom bg-white rounded-xl p-3 sm:p-3.5 flex flex-col gap-2 h-full"
      style={{ border: `1px solid ${LINE}` }}
    >
      <div className="relative">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full rounded-lg overflow-hidden p-2 aspect-square"
          style={{ backgroundColor: WASH }}
          aria-label={product.name}
        >
          <img
            src={getOptimizedProductImage(product.mainImage, 400)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width="400"
            height="300"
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
        {isLowStock && (
          <span
            className="absolute top-2 left-2 px-2.5 py-1 rounded-md text-[12px] font-semibold"
            style={{ backgroundColor: "#FDF1DE", color: LOW_STOCK }}
          >
            Only {stock} left
          </span>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            aria-label={isFavorite ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={Boolean(isFavorite)}
            onClick={() => onToggleFavorite(product)}
            className="step press absolute top-2 right-2 w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "#ffffff",
              border: `1px solid ${LINE}`,
              color: isFavorite ? BLUE : MUTED,
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill={isFavorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {product.category && (
          <span className="text-[12px] font-semibold" style={{ color: MUTED }}>
            {categoryLabel(product.category)}
          </span>
        )}
        <h3 className="font-display text-[15px] leading-tight line-clamp-2" style={{ color: BLUE, fontWeight: 600 }}>
          <Link to={`/product/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="font-display text-[17px] tabular-nums mt-0.5" style={{ color: BLUE, fontWeight: 600 }}>
          {priceText}
        </p>
        {isFamily && (
          <p className="text-[12px]" style={{ color: MUTED }}>
            {variants.length} options
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleAction}
        disabled={isOutOfStock}
        aria-label={
          isOutOfStock
            ? `${product.name} is out of stock`
            : isFamily
              ? `Choose options for ${product.name}`
              : `Add ${product.name} to cart`
        }
        className="step press w-full inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 min-h-10 sm:min-h-11 rounded-lg text-[13px] sm:text-[14px] font-semibold whitespace-nowrap"
        style={
          isOutOfStock
            ? { backgroundColor: LIGHT, color: "#8695A5", cursor: "not-allowed" }
            : { backgroundColor: BLUE, color: "#ffffff" }
        }
      >
        <svg
          aria-hidden="true"
          className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
        {isOutOfStock ? "Sold out" : isFamily ? "Choose options" : "Add to cart"}
      </button>
    </article>
  );
}
