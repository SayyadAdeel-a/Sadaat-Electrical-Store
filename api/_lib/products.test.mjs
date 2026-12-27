import test from "node:test";
import assert from "node:assert/strict";
import { parseVariants, toProduct } from "../products.js";

test("variants parse safely", () => {
  assert.deepEqual(parseVariants("[]"), []);
  assert.deepEqual(parseVariants("nope"), []);
  assert.deepEqual(parseVariants(undefined), []);
  assert.equal(parseVariants('[{"sku":"1","label":"6mm"}]').length, 1);
});

test("toProduct exposes sku and variants", () => {
  const p = toProduct({
    id: 7, name: "Hilti", slug: "hilti-1", price: 300, stock: 1,
    category: "accessories", main_image: null, thumbnails: "[]",
    variants: '[{"sku":"1","label":"6mm","price":300,"stock":1,"primary":true}]', sku: "1",
  });
  assert.equal(p.sku, "1");
  assert.equal(p.variants[0].label, "6mm");
  assert.equal(p._id, "7");
});

test("hidden-child markers are exposed for the admin list", () => {
  const p = toProduct({
    id: 8, name: "Hilti 10mm", slug: "hilti-2", price: 350, stock: 2,
    category: "accessories", thumbnails: "[]", is_variant_child: 1, merged_into_sku: "1",
  });
  assert.equal(p.isVariantChild, true);
  assert.equal(p.mergedInto, "1");
});
