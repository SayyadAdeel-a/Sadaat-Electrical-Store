// A cart line is a product plus a chosen variation. Legacy lines (no
// variantSku) keep working: their key ends with an empty suffix.
export function lineKey(item) {
  return `${item.id}:${item.variantSku || ""}`;
}

export function itemUnitPrice(item) {
  const n = Number(item.price);
  return Number.isFinite(n) ? n : 0;
}

export function itemStock(item, products) {
  const product = (products || []).find(
    (p) => String(p.id) === String(item.id),
  );
  if (item.variantSku && product) {
    const variant = (product.variants || []).find(
      (v) => String(v.sku) === String(item.variantSku),
    );
    if (variant) return Number(variant.stock || 0);
  }
  if (product) return Number(product.stock || 0);
  // The product list only holds the first page; the line's own snapshot is
  // better than reporting zero stock for everything further down the catalogue.
  return Number(item.stock || 0);
}
