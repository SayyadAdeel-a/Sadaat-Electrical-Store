import test from "node:test";
import assert from "node:assert/strict";
import { validateFamily, planMerge } from "./merge-plan.mjs";

const bySku = new Map([
  ["1", { sku: "1", name: "Hilti Bit 6mm", price: 300, stock: 4, imagePath: "a.jpg" }],
  ["2", { sku: "2", name: "Hilti Bit 10mm", price: 350, stock: 2, imagePath: "b.jpg" }],
]);

const family = {
  key: "accessories|hilti bit", baseName: "Hilti Bit", categorySlug: "accessories",
  confidence: "high", include: true, parentSku: "1", reason: "",
  members: [
    { sku: "1", label: "6mm" }, { sku: "2", label: "10mm" },
  ],
};

test("a valid family plans one parent with all variants", () => {
  const { parents, skipped } = planMerge([family], bySku);
  assert.equal(skipped.length, 0);
  assert.equal(parents.length, 1);
  assert.equal(parents[0].parentSku, "1");
  assert.equal(parents[0].childSkus.join(","), "2");
  assert.deepEqual(parents[0].variants.map((v) => v.sku), ["1", "2"]);
  assert.equal(parents[0].variants.find((v) => v.primary).sku, "1");
});

test("missing member or parent is rejected", () => {
  assert.equal(validateFamily({ ...family, parentSku: "9" }, bySku).ok, false);
  const missing = { ...family, members: [{ sku: "1", label: "6mm" }, { sku: "404", label: "x" }] };
  assert.equal(validateFamily(missing, bySku).ok, false);
});

test("duplicate labels and single-member families are rejected", () => {
  assert.equal(validateFamily({ ...family, members: [{ sku: "1", label: "x" }, { sku: "2", label: "x" }] }, bySku).ok, false);
  assert.equal(validateFamily({ ...family, members: [{ sku: "1", label: "6mm" }] }, bySku).ok, false);
});

test("include:false families are skipped, never merged", () => {
  const { parents, skipped } = planMerge([{ ...family, include: false }], bySku);
  assert.equal(parents.length, 0);
  assert.match(skipped[0].reason, /include/i);
});

test("a sku can appear in only one planned parent", () => {
  const second = { ...family, key: "accessories|hilti bit 2", parentSku: "2" };
  const { parents } = planMerge([family, second], bySku);
  assert.equal(parents.length, 1);
});
