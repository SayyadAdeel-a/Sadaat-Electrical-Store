import test from "node:test";
import assert from "node:assert/strict";
import { defaultVariant } from "./variants.js";

const v = (sku, price, stock, primary = false) => ({ sku, label: `size ${sku}`, price, stock, primary });

test("keeps the primary variant when it is in stock", () => {
  const variants = [v("a", 100, 0), v("b", 120, 5, true)];
  assert.equal(defaultVariant(variants).sku, "b");
});

test("falls back to an in-stock variant when the primary is out of stock", () => {
  const variants = [v("a", 100, 3), v("b", 120, 0, true)];
  assert.equal(defaultVariant(variants).sku, "a");
});

test("keeps the primary when every variant is out of stock", () => {
  const variants = [v("a", 100, 0), v("b", 120, 0, true)];
  assert.equal(defaultVariant(variants).sku, "b");
});

test("returns null for no variants and malformed input", () => {
  assert.equal(defaultVariant([]), null);
  assert.equal(defaultVariant(null), null);
  assert.equal(defaultVariant("nope"), null);
});
