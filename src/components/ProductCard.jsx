import { useState } from "react";
import { Link } from "react-router-dom";
import { getOptimizedProductImage } from "../lib/images";

const tagColors = {
  sale: { bg: "#7f1d1d", text: "#ffffff" },
  new: { bg: "#0A0A0A", text: "#0066B3" },
  bestseller: { bg: "#0066B3", text: "#0A0A0A" },
  hot: { bg: "#991b1b", text: "#ffffff" },
  lowstock: { bg: "#f59e0b", text: "#ffffff" },
  outofstock: { bg: "#ef4444", text: "#ffffff" },
};

function getTag(product) {
  const name = product.name?.toLowerCase() || "";
  if (name.includes("gold") || name.includes("premium")) return { label: "Bestseller", key: "bestseller" };
  if (product.price > 1000) return { label: "Premium", key: "new" };
  if (product.price < 500) return { label: "Sale", key: "sale" };
  return null;
}

function getStockTag(product) {
  const stock = product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  if (stock === 0) return { label: "Out of Stock", key: "outofstock" };
  if (stock !== null && stock <= 5) return { label: `Only ${stock} left`, key: "lowstock" };
  return null;
}

export default function ProductCard({ product, onAddToCart, isFavorite, onToggleFavorite }) {
  const [selectedImage, setSelectedImage] = useState(product.mainImage);
  const tag = getTag(product);
  const stockTag = getStockTag(product);
  const stock = product.stock !== undefined && product.stock !== null ? Number(product.stock) : null;
  const isOutOfStock = stock === 0;

  return (
    <div className="group">
      {/* Image */}
      <Link to={`/product/${product.slug}`} className="block relative aspect-square sm:aspect-[3/4] overflow-hidden mb-1.5 sm:mb-3 bg-gray-100">
        <img
          src={getOptimizedProductImage(selectedImage, 400)}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        {/* Tag Badge */}
        {(tag || stockTag) && (
          <span
            className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 px-1.5 py-0.5 sm:px-3 sm:py-1 text-[8px] sm:text-[10px] font-semibold tracking-wider uppercase"
            style={{ backgroundColor: (stockTag || tagColors[tag?.key])?.bg || tagColors[tag.key].bg, color: (stockTag || tagColors[tag?.key])?.text || tagColors[tag.key].text }}
          >
            {stockTag?.label || tag?.label}
          </span>
        )}
        {onToggleFavorite && (
          <button
            onClick={(e) => { e.preventDefault(); onToggleFavorite(product); }}
            className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-brand-cream/80 hover:bg-brand-cream rounded-full transition-colors"
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}>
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
              <button
                key={idx}
                onMouseEnter={() => setSelectedImage(img)}
                onClick={() => setSelectedImage(img)}
                className={`w-9 h-9 rounded overflow-hidden border transition-all ${
                  selectedImage === img
                    ? "border-brand-black"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <img src={getOptimizedProductImage(img, 80)} alt="" loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
        </div>
      )}

      {/* Info */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link to={`/product/${product.slug}`}>
            <h3 className="text-[11px] sm:text-sm font-medium leading-tight truncate hover:underline">
              {product.name}
            </h3>
          </Link>
          <p className="text-[11px] sm:text-sm text-gray-500">Rs. {product.price}</p>
        </div>
        <button
          onClick={() => (isOutOfStock ? undefined : onAddToCart(product))}
          disabled={isOutOfStock}
          className={`shrink-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full transition-all ${
            isOutOfStock
              ? "bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed"
              : "border border-gray-200 hover:bg-brand-black hover:text-brand-cream hover:border-brand-black"
          }`}
          title={isOutOfStock ? "Out of stock" : "Add to cart"}
        >
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
