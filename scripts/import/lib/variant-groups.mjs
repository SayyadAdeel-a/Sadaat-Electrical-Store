// Pure helpers for grouping supplier rows into size/colour/rating families.
// No file or database access here — the detector and tests both import this.

export const COLOR_WORDS = [
  "black", "white", "red", "blue", "green", "yellow", "grey", "gray",
  "silver", "gold", "brown", "pink", "purple", "orange",
];

// Units that describe a variation rather than the product itself.
const SIZE_UNIT = [
  "inches", "inch", "in", "mm", "cm", "ft", "feet", "gauge", "yards", "yard",
  "mah", "ah", "amps", "amp", "a", "watts", "watt", "w", "volts", "volt", "v",
  "kv", "kva", "kw", "hz", "hp", "va", "m",
  // capacitance / weight / volume on component rows
  "uf", "µf", "mfd", "pf", "nf", "kg", "litres", "litre", "liters", "liter",
  // package counts: "Clips 100 pcs" is a size choice, not a different product
  "pcs", "pc", "pieces", "piece", "packs", "pack", "sets", "set", "nos",
].join("|");

const SIZE_TOKEN = new RegExp(`\\b\\d+(?:\\.\\d+)?\\s*(?:${SIZE_UNIT})\\b`, "g");
const LONE_UNIT = new RegExp(
  `\\b(?:inches|inch|in|mm|cm|ft|feet|gauge|yards|yard|mah|ah|amps|amp|watts|watt|volts|volt|kv|kva|kw|hz|hp|va|uf|µf|mfd|pf|nf|kg|litres|litre|liters|liter|pcs|pc|pieces|piece|packs|pack|sets|set|nos)\\b`,
  "g",
);
const COLOR_TOKEN = new RegExp(`\\b(?:${COLOR_WORDS.join("|")})\\b`, "g");
const BARE_NUMBER = /\b\d+(?:\.\d+)?\b/g;

export function normalizeName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/["″”]/g, " in ")
    .replace(/\b\d+\s*\/\s*\d+\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function strictSignature(name) {
  let out = normalizeName(name);
  out = out.replace(SIZE_TOKEN, " ");
  out = out.replace(LONE_UNIT, " ");
  out = out.replace(COLOR_TOKEN, " ");
  return out.replace(/\s+/g, " ").trim();
}

export function looseSignature(name) {
  return strictSignature(name).replace(BARE_NUMBER, " ").replace(/\s+/g, " ").trim();
}

// Base name = the words left once variation tokens are gone, in the original
// casing of the shortest member ("Hilti bit 6mm" -> "Hilti bit").
function deriveBaseName(names) {
  const shortest = [...names].sort(
    (a, b) => a.length - b.length || a.localeCompare(b),
  )[0] || "";
  const words = String(shortest).split(/\s+/).filter(Boolean);
  const picked = looseSignature(shortest)
    .split(" ")
    .filter(Boolean)
    .map((token) => words.find((w) => normalizeName(w) === token) || token);
  return picked.join(" ") || shortest;
}

export function deriveLabel(baseName, memberName) {
  let out = String(memberName || "");
  for (const token of normalizeName(baseName).split(" ").filter(Boolean)) {
    out = out.replace(new RegExp(`\\b${token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), " ");
  }
  out = out.replace(/\s+/g, " ").trim();
  return out || String(memberName || "").trim();
}

function pickParent(members) {
  return [...members].sort(
    (a, b) =>
      String(a.name).length - String(b.name).length ||
      Number(a.sku) - Number(b.sku) ||
      String(a.sku).localeCompare(String(b.sku)),
  )[0];
}

function keyFor(categorySlug, baseName) {
  return `${categorySlug}|${normalizeName(baseName).replace(/\s+/g, "-")}`;
}

export function buildFamilies(rows, opts = {}) {
  const banList = (opts.banList || []).map(normalizeName).filter(Boolean);
  const holdList = (opts.holdList || []).map(normalizeName).filter(Boolean);
  const maxMembers = Number(opts.maxMembers) || 8;
  const unlabelledLabel = String(opts.unlabelledLabel || "").trim();

  const groups = new Map();
  for (const row of rows || []) {
    const sig = looseSignature(row.name);
    if (!sig) continue;
    const key = `${row.categorySlug}|${sig}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }

  const families = [];
  const excluded = [];
  let high = 0;
  let review = 0;
  let included = 0;
  let includedRows = 0;

  for (const members of groups.values()) {
    if (members.length < 2) continue;

    const baseName = deriveBaseName(members.map((m) => m.name));
    const normalizedBase = normalizeName(baseName);

    const banned = banList.find((word) => normalizedBase.includes(word));
    if (banned) {
      excluded.push({ key: keyFor(members[0].categorySlug, baseName), reason: `generic base name: ${banned}` });
      continue;
    }

    const strict = new Set(members.map((m) => strictSignature(m.name)));
    const confidence = strict.size === 1 ? "high" : "review";
    if (confidence === "high") high += 1;
    else review += 1;

    const labelled = members.map((m) => {
      let label = deriveLabel(baseName, m.name);
      // A row that is just the base name carries no variation of its own —
      // callers that want it merged choose the wording (e.g. "Standard").
      if (unlabelledLabel && normalizeName(label) === normalizedBase) label = unlabelledLabel;
      return {
        sku: String(m.sku),
        label,
        price: Number(m.price) || 0,
        stock: Number(m.stock) || 0,
        imagePath: m.imagePath,
      };
    });

    const labels = labelled.map((m) => m.label.toLowerCase());
    const duplicateLabel = labels.find((l, i) => labels.indexOf(l) !== i);
    const parent = pickParent(members);

    const held = holdList.find((word) => normalizedBase.includes(word));

    let include = true;
    let reason = "";
    if (duplicateLabel) {
      include = false;
      reason = `duplicate label: ${duplicateLabel}`;
    } else if (held) {
      include = false;
      reason = `held for owner: ${held}`;
    } else if (labelled.length > maxMembers) {
      include = false;
      reason = `family has ${labelled.length} members (max ${maxMembers})`;
    } else if (labelled.some((m) => !m.label)) {
      include = false;
      reason = "member without a usable label";
    } else if (
      labelled.some((m) => normalizeName(m.label) === normalizedBase)
    ) {
      include = false;
      reason = "unlabelled member: one row is the family with no variation";
    }

    families.push({
      key: keyFor(members[0].categorySlug, baseName),
      baseName,
      categorySlug: members[0].categorySlug,
      confidence,
      include,
      parentSku: String(parent.sku),
      reason,
      members: labelled,
    });

    if (include) {
      included += 1;
      includedRows += labelled.length;
    }
  }

  families.sort((a, b) => a.key.localeCompare(b.key));
  excluded.sort((a, b) => a.key.localeCompare(b.key));

  return {
    families,
    excluded,
    stats: {
      rows: (rows || []).length,
      families: families.length,
      high,
      review,
      included,
      includedRows,
      excluded: excluded.length,
    },
  };
}

// Hand-curated families whose loose signatures do not group them (a row with
// an extra word, a duplicate size that needs distinguishing). The override
// replaces every family that claims one of its rows.
export function applyOverrides(families, rows, overrides = []) {
  if (!overrides.length) return families;
  const bySku = new Map((rows || []).map((row) => [String(row.sku), row]));
  const claimed = new Set(overrides.flatMap((o) => (o.skus || []).map(String)));
  const out = families.filter((f) => !f.members.some((m) => claimed.has(String(m.sku))));

  for (const override of overrides) {
    const members = (override.skus || [])
      .map((sku) => {
        const row = bySku.get(String(sku));
        if (!row) return null;
        return {
          sku: String(row.sku),
          label: override.labels?.[String(sku)] || deriveLabel(override.baseName, row.name),
          price: Number(row.price) || 0,
          stock: Number(row.stock) || 0,
          imagePath: row.imagePath,
        };
      })
      .filter(Boolean);
    if (members.length < 2) continue;
    out.push({
      key: override.key || keyFor(override.categorySlug, override.baseName),
      baseName: override.baseName,
      categorySlug: override.categorySlug || "",
      confidence: "high",
      include: true,
      parentSku: String(override.parentSku || members[0].sku),
      reason: "",
      members,
    });
  }

  out.sort((a, b) => a.key.localeCompare(b.key));
  return out;
}
