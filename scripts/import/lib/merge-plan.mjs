// Turns reviewed variant families into a validated merge plan.
// Pure: the merge script supplies the product rows, this decides what to write.

export function validateFamily(family, bySku) {
  const errors = [];
  if (!family) return { ok: false, errors: ["missing family"] };

  const members = family.members || [];
  if (members.length < 2) errors.push("family needs at least 2 members");

  const labels = new Set();
  for (const member of members) {
    const sku = String(member.sku || "");
    if (!sku) errors.push("member without sku");
    else if (!bySku.has(sku)) errors.push(`member sku ${sku} not found`);

    const label = String(member.label || "").trim();
    if (!label) errors.push(`member ${sku || "?"} without label`);
    else if (labels.has(label.toLowerCase())) errors.push(`duplicate label: ${label}`);
    labels.add(label.toLowerCase());
  }

  const parentSku = String(family.parentSku || "");
  if (!members.some((m) => String(m.sku) === parentSku)) {
    errors.push(`parent ${parentSku || "(none)"} not in members`);
  }

  return { ok: errors.length === 0, errors };
}

export function planMerge(families, bySku) {
  const parents = [];
  const skipped = [];
  const claimed = new Map();

  for (const family of families || []) {
    if (!family?.include) {
      skipped.push({ key: family?.key || "?", reason: "include: false" });
      continue;
    }

    const check = validateFamily(family, bySku);
    if (!check.ok) {
      skipped.push({ key: family.key, reason: check.errors.join("; ") });
      continue;
    }

    const skus = family.members.map((m) => String(m.sku));
    const clash = skus.find((sku) => claimed.has(sku));
    if (clash) {
      skipped.push({ key: family.key, reason: `sku ${clash} already planned in ${claimed.get(clash)}` });
      continue;
    }

    const parentSku = String(family.parentSku);
    const parentRow = bySku.get(parentSku);

    const variants = [...family.members]
      .sort((a, b) => Number(String(b.sku) === parentSku) - Number(String(a.sku) === parentSku))
      .map((member) => {
        const sku = String(member.sku);
        const row = bySku.get(sku);
        return {
          sku,
          label: String(member.label),
          price: Number(row?.price ?? member.price ?? 0),
          stock: Number(row?.stock ?? member.stock ?? 0),
          primary: sku === parentSku,
        };
      });

    for (const sku of skus) claimed.set(sku, family.key);

    parents.push({
      parentSku,
      name: family.baseName,
      imagePath: parentRow?.imagePath || null,
      price: Number(parentRow?.price ?? 0),
      stock: Number(parentRow?.stock ?? 0),
      variants,
      childSkus: skus.filter((sku) => sku !== parentSku),
    });
  }

  return { parents, skipped };
}
