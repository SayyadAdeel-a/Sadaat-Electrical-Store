// One place for how prices are shown. Uses the browser number format for en-PK.
const priceFmt = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

export function formatPrice(value) {
  const n = Number(value);
  return Number.isFinite(n) ? priceFmt.format(n) : String(value ?? "");
}

export function priceLabel(value) {
  return `Rs. ${formatPrice(value)}`;
}
