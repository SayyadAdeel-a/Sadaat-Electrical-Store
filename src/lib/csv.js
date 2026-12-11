// Turns a products CSV file into rows that match the Add Product form.
// Supported columns (extra columns are ignored, missing ones fall back to defaults):
//   name (required), price (required), stock (default 0), category (default lighting),
//   description, mainImage, thumbnails (semicolon-separated image URLs)
const CATEGORY_ALIASES = {
  lighting: "lighting",
  light: "lighting",
  fans: "fans",
  fan: "fans",
  motors: "motors",
  motor: "motors",
  wiring: "wiring",
  wire: "wiring",
  tools: "tools",
  tool: "tools",
  switchgear: "switchgear",
  "switch gear": "switchgear",
  accessories: "accessories",
  accessory: "accessories",
};

const PRICE_PATTERN = /^-?\d+(\.\d+)?$/;

function parseCsvLine(line) {
  const cells = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      cells.push(cell);
      cell = "";
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

export function parseCsv(text) {
  const lines = String(text || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((line) => line.trim() !== "");
  if (!lines.length) return { rows: [], errors: ["The file is empty."] };

  const header = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const index = {};
  header.forEach((name, i) => { if (name) index[name] = i; });

  if (index.name === undefined) {
    return { rows: [], errors: ["The first row must have a name column."] };
  }

  const rows = [];
  const errors = [];

  lines.slice(1).forEach((line, lineNumber) => {
    const cells = parseCsvLine(line);
    const cell = (key) => (index[key] === undefined ? "" : cells[index[key]] || "").trim();
    const rowNumber = lineNumber + 1;

    const name = cell("name");
    if (!name) {
      errors.push(`Line ${rowNumber}: name is empty.`);
      return;
    }

    const priceRaw = cell("price").replace(/[\s,]/g, "").replace(/^Rs\.?\s*/i, "");
    if (!PRICE_PATTERN.test(priceRaw) || Number(priceRaw) < 0) {
      errors.push(`Line ${rowNumber}: price must be a positive number.`);
      return;
    }

    const stockRaw = cell("stock");
    if (stockRaw !== "" && !/^\d+$/.test(stockRaw.replace(/[\s,]/g, ""))) {
      errors.push(`Line ${rowNumber}: stock must be a whole number.`);
      return;
    }

    const categoryRaw = cell("category").toLowerCase();
    const category = CATEGORY_ALIASES[categoryRaw] || categoryRaw || "lighting";
    if (!category) {
      errors.push(`Line ${rowNumber}: category is empty.`);
      return;
    }

    const images = cell("mainImage") || cell("mainimage");
    if (images && !/^https?:\/\//i.test(images) && !images.startsWith("/")) {
      errors.push(`Line ${rowNumber}: mainImage must be an http(s) image URL.`);
      return;
    }
    const thumbRaw = cell("thumbnails");
    const thumbnails = thumbRaw
      ? thumbRaw.split(";").map((t) => t.trim()).filter(Boolean)
      : [];
    for (const url of [...(images ? [images] : []), ...thumbnails]) {
      if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) {
        errors.push(`Line ${rowNumber}: image URLs must be http(s) links.`);
        return;
      }
    }

    rows.push({
      line: rowNumber,
      name,
      price: Number(priceRaw),
      stock: stockRaw ? Number(stockRaw.replace(/[\s,]/g, "")) : 0,
      category,
      description: cell("description"),
      mainImage: images || null,
      thumbnails,
    });
  });

  return { rows, errors };
}