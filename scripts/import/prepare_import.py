#!/usr/bin/env python3
"""Prepare products_with_images.xlsx for store import. LOCAL ONLY.

Reads the imaged product sheet, normalizes price/stock, maps the 60 messy
supplier categories to storefront slugs, and writes (next to this script):
  - products.normalized.json   rows the Node importer reads
  - category-map.json          machine-readable category proposal
  - category-map.csv           spreadsheet review of the proposal

No network, no Cloudinary, no database. The Node scripts default to
--dry-run; upload / DB writes happen only with explicit --apply AFTER the
owner approves the category map.

Run:
  /home/spidey/.venvs/saddat-img/bin/python -I scripts/import/prepare_import.py
"""
from __future__ import annotations

import csv
import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
XLSX = ROOT / "products_with_images.xlsx"
OUT = ROOT / "scripts" / "import"

# Target slugs match the live storefront nav in src/components/Navigation.jsx:
#   lighting, switches, wiring, fans, appliances, accessories.
# src/lib/csv.js also carries legacy aliases (motors/tools/switchgear); the
# Turso `categories` table is the final authority and the importer verifies
# every slug against it at --apply time, aborting if one is missing.
def M(slug: str, conf: str = "high", review: bool = False, note: str = "") -> dict:
    return {"slug": slug, "confidence": conf, "review": review, "note": note}


# Explicit, hand-reviewed mapping for all 60 supplier labels.
# review=True means "owner should sanity-check this aisle" — it does not block
# dry-run, but the importer will not write until the map is approved/applied.
CATEGORY_MAP: dict[str, dict] = {
    "Appliances":        M("appliances", "medium", False, "Appliance spares & small appliances (geyser/fridge/gas)."),
    "Battery":           M("appliances", "low", True, "Batteries + stands/acid/terminals. No power/UPS aisle; confirm Appliances vs Accessories."),
    "Bell":              M("switches", "high", False, "Doorbells / buzzers (wiring fittings)."),
    "Blender":           M("appliances", "high", False, "Blenders, jugs & parts."),
    "Board":             M("switches", "medium", False, "Electrical switch/mounting & distribution boards."),
    "Cable TV":          M("wiring", "medium", False, "CATV splitters, jointers & connectors."),
    "Cable tie":         M("accessories", "high", False, "Cable ties (consumable fasteners)."),
    "Capacitor":         M("accessories", "medium", False, "Fan/motor capacitors & small components."),
    "Century Brown":     M("switches", "high", False, "Switch/dimmer finish series (brand)."),
    "Clip":              M("accessories", "high", False, "Cable/conduit clips."),
    "Cooler":            M("appliances", "medium", True, "Air-cooler parts (blade, swing, relay, motor). Mapped to Appliances; could sit in Fans."),
    "Curtain":           M("accessories", "medium", False, "Curtain brackets & hardware."),
    "DC":                M("accessories", "low", True, "Mixed DC/solar: charge controllers, DC breakers, car lights. Confirm aisle (switchgear vs power/accessories)."),
    "DC Fan":            M("fans", "low", True, "Label says DC Fan but rows are cooler/fan parts & screws. Mapped to Fans; review."),
    "Decore Light":      M("lighting", "high", False, "Decorative light strips, chains & fittings."),
    "Dimmer":            M("switches", "high", False, "Dimmers (Futina/Major/Olympic)."),
    "ECM":               M("switches", "high", False, "Switch/socket/dimmer series (ECM)."),
    "ECM White":         M("switches", "high", False, "ECM white finish switch/dimmer series."),
    "Electronic":        M("accessories", "medium", False, "Mixed electronics/tool parts: carbon brushes, chargers, circuits."),
    "Emergency Lights":  M("lighting", "high", False, "Emergency lights & supply leads."),
    "Extension":         M("wiring", "high", False, "Extension leads / reels."),
    "F20 Zalmi":         M("switches", "medium", False, "Switch/socket series (1 row: 'BP Double')."),
    "Fan":               M("fans", "high", False, "Ceiling/AC-DC fans + fan bearings/parts."),
    "Flood Light":       M("lighting", "high", False, "Flood / flash lights."),
    "Gas":               M("appliances", "low", True, "Gas appliance spares: clips, compressor/geyser parts. Confirm aisle."),
    "Geyser":            M("appliances", "high", False, "Geyser parts (thermostat, element, housing)."),
    "Hardware":          M("accessories", "medium", False, "Tools & general hardware: cutters, locks, fasteners."),
    "Heater":            M("appliances", "high", False, "Room heaters, electric stoves, stands & parts."),
    "Holder":            M("switches", "medium", True, "Mostly lamp/bulb holders & B22 adapters; some gate/pipe holders mixed in. Review."),
    "Iron":              M("appliances", "high", False, "Electric iron spares (adjustment, handle, thermostat)."),
    "King Sw & SO":      M("switches", "high", False, "King switches & sockets."),
    "LED Light":         M("lighting", "high", False, "LED chips, DOB, drivers, circuits & lights."),
    "Lintel":            M("wiring", "medium", False, "Flush/back boxes for wiring devices (King/Turkplast). Supplier label 'Lintel'."),
    "Main Switch":       M("switches", "high", False, "Main switches / changeover / breakers."),
    "Nail":              M("accessories", "high", False, "Steel nails."),
    "Olympic":           M("switches", "high", False, "Olympic/Major switch, socket, bell & board series."),
    "Opal Copper":       M("switches", "high", False, "Opal Copper switch/socket series."),
    "Opal Pearl White":  M("switches", "high", False, "Opal Pearl White switch/socket series."),
    "Opal Rose white":   M("switches", "high", False, "Opal Rose dimmer/switch finish (1 row)."),
    "Pak fitting":       M("lighting", "medium", False, "Installation fittings: ceiling rose, hole cover, channel."),
    "Panel box":         M("switches", "medium", True, "Distribution/switchgear: breakers, kWh meters, bus connectors, panel boxes. Closest nav is Switches & Sockets; owner may want a dedicated Distribution category."),
    "Power Plug":        M("switches", "medium", False, "Plugs, multi-plugs & protectors."),
    "Power supply":      M("accessories", "medium", False, "AC/DC adapters & power supplies."),
    "Pride G":           M("switches", "high", False, "Pride G switch/socket series."),
    "Rawal plug":        M("accessories", "high", False, "Wall plugs (rawl plugs) for screws."),
    "SMD":               M("lighting", "high", False, "SMD/COB/LED components & bulbs."),
    "Scale":             M("accessories", "low", True, "Single unclear row ('Scale wire'); confirm product/aisle."),
    "Screws":            M("accessories", "high", False, "Screws & wall plugs."),
    "Sewing machine":    M("appliances", "medium", False, "Sewing machine spares (belt, motor, lead)."),
    "Shoe":              M("accessories", "low", True, "'Computer shoe' (porcelain/terminal parts?) — unclear product; owner to confirm fittings vs wiring."),
    "Smart Orbit":       M("switches", "high", False, "Smart Orbit switch/dimmer series."),
    "Smart S1":          M("switches", "high", False, "Smart S1 switch/dimmer series."),
    "Solar":             M("appliances", "medium", False, "Supplier label 'Solar' but rows are hot-plate/stove parts (element, circuit, sensor)."),
    "Switch Socket":     M("switches", "high", False, "Switches & sockets (bed switches, fittings)."),
    "Telephone":         M("wiring", "medium", False, "Telephone wire & distribution points."),
    "Tools":             M("accessories", "medium", False, "Tools/hardware (goti/sizes)."),
    "Trust Magnum":      M("switches", "high", False, "Trust Magnum switch/dimmer series."),
    "Tube":              M("lighting", "high", False, "Tube & basin lights."),
    "Washing Machine":   M("appliances", "high", False, "Washer/dryer spares: motors, pipes, timers, metal parts."),
    "Wire":              M("wiring", "high", False, "Electrical wire/cable (7/29, 3/29; English/Opal)."),
}


def parse_price(raw) -> tuple[float | None, str | None]:
    s = str(raw if raw is not None else "").strip()
    s = s.replace(",", "")
    s = re.sub(r"₨|₹|Rs\.?|PKR|PRL|\$", "", s, flags=re.IGNORECASE)
    s = s.strip()
    m = re.search(r"\d+(?:\.\d+)?", s)
    if not m:
        return None, f"unparseable price: {raw!r}"
    return float(m.group()), None


def parse_stock(raw) -> tuple[int, str, str | None]:
    s = str(raw if raw is not None else "").strip()
    unit_m = re.search(r"[A-Za-z]+", s)
    unit = unit_m.group(0) if unit_m else ""
    qty_m = re.match(r"^\s*(\d+)", s)
    if not qty_m:
        return 0, unit, f"no leading quantity in {raw!r}; defaulted stock to 0"
    return int(qty_m.group(1)), unit, None


def main() -> int:
    if not XLSX.exists():
        print(f"ERROR: source workbook not found: {XLSX}")
        return 1
    OUT.mkdir(parents=True, exist_ok=True)

    df = pd.read_excel(XLSX)
    required = ["Product", "Selling Price", "Current stock", "Category", "SKU", "image"]
    missing_cols = [c for c in required if c not in df.columns]
    if missing_cols:
        print(f"ERROR: workbook missing columns: {missing_cols}; have {list(df.columns)}")
        return 1

    products: list[dict] = []
    price_errors: list[str] = []
    stock_notes: list[str] = []
    unmapped: set[str] = set()
    cat_counts: Counter = Counter()
    cat_examples: dict[str, list[str]] = {}

    for _, row in df.iterrows():
        name = str(row["Product"]).strip()
        cat_raw = str(row["Category"]).strip()
        image_path = str(row["image"]).strip()
        sku = int(row["SKU"])

        price, perr = parse_price(row["Selling Price"])
        if perr:
            price_errors.append(f"SKU {sku} ({name}): {perr}")

        stock, unit, snote = parse_stock(row["Current stock"])
        if snote:
            stock_notes.append(f"SKU {sku} ({name}): {snote}")

        cat_counts[cat_raw] += 1
        cat_examples.setdefault(cat_raw, [])
        if len(cat_examples[cat_raw]) < 5:
            cat_examples[cat_raw].append(name[:60])

        mapping = CATEGORY_MAP.get(cat_raw)
        if mapping is None:
            unmapped.add(cat_raw)
            slug, conf, review, note = None, "unmapped", True, "NO MAP ENTRY — add to CATEGORY_MAP"
        else:
            slug, conf, review, note = (
                mapping["slug"], mapping["confidence"], mapping["review"], mapping["note"]
            )

        products.append({
            "sku": sku,
            "name": name,
            "price": price,
            "stock": stock,
            "stockUnit": unit,
            "categoryRaw": cat_raw,
            "categorySlug": slug,
            "categoryConfidence": conf,
            "categoryReview": bool(review),
            "categoryNote": note,
            "imagePath": image_path,
        })

    # Keys in the map that never appear in the data = likely typo / stale label.
    data_cats = set(cat_counts)
    extra_map_keys = sorted(set(CATEGORY_MAP) - data_cats)

    # ---- products.normalized.json ----
    norm = {
        "source": XLSX.name,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "count": len(products),
        "products": products,
    }
    (OUT / "products.normalized.json").write_text(
        json.dumps(norm, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # ---- category-map.json ----
    categories_json = {}
    for cat in sorted(data_cats):
        m = CATEGORY_MAP.get(cat)
        categories_json[cat] = {
            "count": cat_counts[cat],
            "examples": cat_examples.get(cat, []),
            "proposedSlug": m["slug"] if m else None,
            "confidence": m["confidence"] if m else "unmapped",
            "review": bool(m["review"]) if m else True,
            "note": m["note"] if m else "NO MAP ENTRY",
        }
    (OUT / "category-map.json").write_text(
        json.dumps(
            {"generatedAt": norm["generatedAt"], "categories": categories_json},
            ensure_ascii=False, indent=2,
        ),
        encoding="utf-8",
    )

    # ---- category-map.csv (spreadsheet review) ----
    with (OUT / "category-map.csv").open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["raw_category", "row_count", "proposed_slug", "confidence",
                    "review", "example_products", "note"])
        for cat in sorted(data_cats, key=lambda c: (-cat_counts[c], c)):
            info = categories_json[cat]
            w.writerow([
                cat, info["count"], info["proposedSlug"] or "", info["confidence"],
                "YES" if info["review"] else "",
                " | ".join(info["examples"]), info["note"],
            ])

    # ---- console report ----
    slug_counts = Counter(p["categorySlug"] or "UNMAPPED" for p in products)
    review_cats = [c for c, i in categories_json.items() if i["review"]]

    print(f"Rows normalized: {len(products)}")
    print(f"Price parse errors: {len(price_errors)}")
    for e in price_errors[:10]:
        print("  PRICE", e)
    print(f"Stock defaulted-to-0 notes: {len(stock_notes)}")
    for n in stock_notes[:10]:
        print("  STOCK", n)
    print(f"Unmapped categories: {len(unmapped)} {sorted(unmapped) if unmapped else ''}")
    print(f"Map keys not present in data (typo/stale): {len(extra_map_keys)} {extra_map_keys if extra_map_keys else ''}")
    print("\nRows per target storefront slug:")
    for slug, n in slug_counts.most_common():
        print(f"  {slug:12} {n}")
    print(f"\nCategories flagged for owner review ({len(review_cats)}):")
    for c in sorted(review_cats, key=lambda x: -cat_counts[x]):
        print(f"  [{cat_counts[c]:3d}] {c:18} -> {categories_json[c]['proposedSlug']}  — {categories_json[c]['note']}")
    print("\nWrote:")
    for fn in ["products.normalized.json", "category-map.json", "category-map.csv"]:
        print("  ", OUT / fn)
    print("\nNext (after approval):")
    print("  node scripts/import/upload-product-images.mjs            # dry-run plan")
    print("  node scripts/import/upload-product-images.mjs --apply    # upload to Cloudinary")
    print("  node --env-file=.env scripts/import/import-products.mjs --dry-run")
    print("  node --env-file=.env scripts/import/import-products.mjs --apply")
    return 0 if not unmapped and not price_errors else 2


if __name__ == "__main__":
    sys.exit(main())
