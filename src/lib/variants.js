// Which variation a product page opens on. The primary variant is the
// family's representative, but a sold-out primary would greet every visitor
// with "Sold out" while the other sizes sit in stock, so prefer any in-stock
// variant when the primary has none.
export function defaultVariant(variants) {
  const list = Array.isArray(variants) ? variants : [];
  const primary = list.find((v) => v.primary) || list[0] || null;
  if (primary && Number(primary.stock || 0) > 0) return primary;
  return list.find((v) => Number(v.stock || 0) > 0) || primary;
}
