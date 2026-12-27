import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeName, strictSignature, looseSignature, deriveLabel, buildFamilies, applyOverrides,
} from "./variant-groups.mjs";

const row = (sku, name, categorySlug = "accessories", price = 100, stock = 1) =>
  ({ sku, name, categorySlug, price, stock, imagePath: `images/${sku}.jpg` });

test("size and rating tokens are normalised out of the strict signature", () => {
  assert.equal(strictSignature('Zerox 7"'), strictSignature("Zerox 4 in"));
  assert.equal(strictSignature("Hilti Bit 6mm"), strictSignature("Hilti Bit 10 mm"));
  assert.equal(strictSignature("Opal Breaker 20A"), strictSignature("Opal Breaker 32 amp"));
});

test("colour words are removed from signatures", () => {
  assert.equal(strictSignature("Wire Red"), strictSignature("Wire Blue"));
  assert.equal(strictSignature("Fan White"), strictSignature("Fan Black"));
});

test("bare numbers separate strict signatures but not loose ones", () => {
  assert.notEqual(strictSignature("Cable Tie 4"), strictSignature("Cable Tie 6"));
  assert.equal(looseSignature("Cable Tie 4"), looseSignature("Cable Tie 6"));
});

test("colours are not mistaken for sizes", () => {
  assert.equal(looseSignature("Pipe 5/8"), looseSignature("Pipe 1/2"));
  assert.equal(normalizeName("  10in1  Switch "), "10in1 switch");
});

test("labels are the part of the name that differs from the family base", () => {
  assert.equal(deriveLabel("Hilti Bit", "Hilti Bit 6mm"), "6mm");
  assert.equal(deriveLabel("Zerox Tile Disc", 'Zerox 7" Tile disc'), '7"');
  assert.equal(deriveLabel("Hilti Bit", "Hilti Bit"), "Hilti Bit");
});

test("high-confidence families merge, banned generic bases do not", () => {
  const rows = [
    row(1, "Hilti Bit 6mm"), row(2, "Hilti Bit 10mm"), row(3, "Hilti Bit 14mm"),
    row(4, "Wire Red"), row(5, "Wire Blue"),
  ];
  const { families, excluded } = buildFamilies(rows, { banList: ["wire"] });
  const hilti = families.find((f) => f.baseName.toLowerCase() === "hilti bit");
  assert.equal(hilti.include, true);
  assert.equal(hilti.confidence, "high");
  assert.equal(hilti.members.length, 3);
  assert.equal(excluded.some((e) => e.key.includes("wire")), true);
  assert.equal(families.some((f) => f.baseName.toLowerCase() === "wire"), false);
});

test("duplicate labels and oversized families are excluded", () => {
  const dup = [row(11, 'Zerox 7"'), row(12, 'Zerox 7"')];
  const dupFamily = buildFamilies(dup).families.find((f) => f.baseName === "Zerox");
  assert.equal(dupFamily.include, false);
  assert.match(dupFamily.reason, /duplicate label/i);

  const many = Array.from({ length: 9 }, (_, i) => row(100 + i, `Bolt ${i}mm`));
  const big = buildFamilies(many).families.find((f) => f.baseName === "Bolt");
  assert.equal(big.include, false);
});

test("parent is the shortest-named member, ties broken by lowest numeric sku", () => {
  const rows = [row(30, "Clips Taiwan 100 pcs"), row(20, "Clips Taiwan")];
  const fam = buildFamilies(rows).families.find((f) => f.baseName === "Clips Taiwan");
  assert.equal(fam.parentSku, "20");
});

test("a bare base row is labelled Standard when the caller asks for it", () => {
  const rows = [row(1, "Lock Small"), row(2, "Lock Small black")];
  const plain = buildFamilies(rows).families.find((f) => f.baseName === "Lock Small");
  assert.equal(plain.include, false);
  const labelled = buildFamilies(rows, { unlabelledLabel: "Standard" })
    .families.find((f) => f.baseName === "Lock Small");
  assert.equal(labelled.include, true);
  assert.deepEqual(labelled.members.map((m) => m.label).sort(), ["Standard", "black"]);
});

test("an override pulls rows into one family with hand-written labels", () => {
  const rows = [
    row(1, 'Zerox 4"', "accessories", 900, 1),
    row(2, 'Zerox 7"', "accessories", 750, 4),
    row(3, 'Zerox 7" Tile disc', "accessories", 1600, 5),
  ];
  const base = buildFamilies(rows).families;
  const override = {
    key: "accessories|zerox",
    baseName: "Zerox",
    categorySlug: "accessories",
    parentSku: "1",
    skus: ["1", "2", "3"],
    labels: { 1: '4"', 2: '7"', 3: '7" Tile disc' },
  };
  const out = applyOverrides(base, rows, [override]);
  const fam = out.find((f) => f.key === "accessories|zerox");
  assert.equal(fam.include, true);
  assert.equal(fam.parentSku, "1");
  assert.deepEqual(fam.members.map((m) => `${m.sku}:${m.label}`), ['1:4"', '2:7"', '3:7" Tile disc']);
  assert.equal(out.filter((f) => f.members.some((m) => ["1", "2", "3"].includes(m.sku))).length, 1);
});

test("an override with a missing row is skipped", () => {
  const rows = [row(1, 'Zerox 4"'), row(2, 'Zerox 7"')];
  const out = applyOverrides([], rows, [{
    key: "accessories|zerox", baseName: "Zerox", categorySlug: "accessories",
    parentSku: "1", skus: ["1", "2", "404"], labels: {},
  }]);
  const fam = out.find((f) => f.key === "accessories|zerox");
  assert.equal(fam.members.length, 2);
  assert.equal(fam.include, true);
});
