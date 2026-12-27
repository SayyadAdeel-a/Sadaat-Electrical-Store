#!/usr/bin/env python3
"""
fetch_product_images.py

Download a product image for every base product in the Sadaat Electrical Store
inventory spreadsheet.

Pipeline
--------
1. Read the Excel file with pandas (auto-detects Product/Category or name/category).
2. Detect a color word in each product name, strip it to obtain the "base product",
   and group rows by base product so each base is searched only once.
3. Search for images with the `ddgs` / `duckduckgo_search` library (DDGS().images),
   falling back to icrawler's BingImageCrawler. Base query:
       "<base> <category> product white background"
   Color variants additionally try:
       "<base> <color> <category> product white background"
4. From the top 5 results, download the first valid image that is >= 300x300.
   Broken/slow URLs are skipped; requests use timeouts; a random 1-2 s delay is
   inserted between searches; rate-limit errors use exponential backoff plus a
   circuit breaker that switches the rest of the run to Bing.
5. Convert to RGB, fit inside 800x800, save as JPEG to images/<slug>.jpg.
6. Resumable: existing image files are skipped; progress is written to
   fetch_images.log.
7. Rows sharing a base share images/<slug>.jpg. Color variants are saved as
   images/<slug>_<color>.jpg when available, otherwise the base image is used.
8. products_with_images.xlsx gets an "image" column; products with no image use
   images/placeholder.jpg and are listed in failed.csv.
9. review.html shows a thumbnail next to every product for quick visual QA.

Usage
-----
    python fetch_product_images.py --limit 10   # pilot: first 10 rows only
    python fetch_product_images.py              # full run (resumable)
"""

from __future__ import annotations

import argparse
import datetime as _dt
import hashlib
import html
import io
import logging
import os
import random
import re
import shutil
import signal
import sys
import tempfile
import time
from collections import Counter
from pathlib import Path

import pandas as pd
import requests
from PIL import Image, ImageDraw, ImageFont

# --------------------------------------------------------------------------- #
# Paths / constants
# --------------------------------------------------------------------------- #
SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_INPUT = SCRIPT_DIR / "Products - Sadaat Electrical Store.xlsx"
IMAGES_DIR = SCRIPT_DIR / "images"
LOG_FILE = SCRIPT_DIR / "fetch_images.log"
OUT_XLSX = SCRIPT_DIR / "products_with_images.xlsx"
OUT_FAILED = SCRIPT_DIR / "failed.csv"
OUT_REVIEW = SCRIPT_DIR / "review.html"
PLACEHOLDER = IMAGES_DIR / "placeholder.jpg"

COLORS = [
    "white", "black", "brown", "red", "blue", "green", "grey",
    "silver", "gold", "yellow", "orange", "pink", "ivory", "cream",
]
COLOR_RE = re.compile(r"\b(" + "|".join(COLORS) + r")\b", re.IGNORECASE)

MIN_PX = 300
MAX_BOX = (800, 800)
JPEG_QUALITY = 88
MAX_DOWNLOAD_BYTES = 20 * 1024 * 1024
SEARCH_RESULTS = 5
POLITE_DELAY = (1.0, 2.0)
RATE_LIMIT_BACKOFF = [4, 9, 18]
MAX_DDGS_FAIL_STREAK = 5
CHECKPOINT_EVERY = 25  # flush partial xlsx/review.html every N bases (long, resumable run)

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)
HEADERS = {
    "User-Agent": USER_AGENT,
    "Accept": "image/avif,image/webp,image/png,image/*,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

FAIL_COLS = ["Product", "Category", "base", "color", "query", "reason", "timestamp"]

logger = logging.getLogger("fetch_images")

# DDGS circuit-breaker / backend cache
_DDGS_CLASS_CACHE = None
DDGS_DISABLED = False
DDGS_FAIL_STREAK = 0
STOP_REQUESTED = False


# --------------------------------------------------------------------------- #
# Logging
# --------------------------------------------------------------------------- #
def setup_logging() -> None:
    logger.setLevel(logging.DEBUG)
    logger.handlers.clear()
    fmt = logging.Formatter("%(asctime)s %(levelname)-7s %(message)s")

    fh = logging.FileHandler(LOG_FILE, mode="a", encoding="utf-8")
    fh.setLevel(logging.DEBUG)
    fh.setFormatter(fmt)
    logger.addHandler(fh)

    ch = logging.StreamHandler(sys.stdout)
    ch.setLevel(logging.INFO)
    ch.setFormatter(fmt)
    logger.addHandler(ch)

    for noisy in ("icrawler", "duckduckgo_search", "ddgs", "primp", "urllib3"):
        logging.getLogger(noisy).setLevel(logging.ERROR)


# --------------------------------------------------------------------------- #
# Names, colors, slugs, queries
# --------------------------------------------------------------------------- #
def split_color(name: object) -> tuple[str, str]:
    """Return (base product name with color stripped, detected color or '')."""
    s = str(name)
    matches = list(COLOR_RE.finditer(s))
    colors = [m.group(1).lower() for m in matches]
    distinct = list(dict.fromkeys(colors))

    base = COLOR_RE.sub(" ", s)
    base = re.sub(r"\s+", " ", base)
    base = re.sub(r"^[\s\-_/,.()]+|[\s\-_/,.()]+$", "", base).strip()
    if not base:
        base = s.strip()

    color = distinct[0] if len(distinct) == 1 else ""
    return base, color


def norm_color(c) -> str:
    """Normalize a color cell.

    pandas converts an all-None color column to NaN, and bool(float('nan')) is
    True, which would add a bogus 'nan' variant and create '<slug>_nan.jpg'.
    Treat every missing value (None / NaN / literal 'nan'/'none') as '' (no color).
    """
    if c is None:
        return ""
    try:
        if pd.isna(c):
            return ""
    except (TypeError, ValueError):
        pass
    s = str(c).strip().lower()
    if s in ("nan", "none", "nat", "null"):
        return ""
    return s


def slugify(text: str) -> str:
    s = str(text).lower().strip()
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s or "product"


def build_query(base: str, category: str | None, color: str | None = None) -> str:
    parts: list[str] = [base, color] if color else [base]
    if category and str(category).strip():
        parts.append(str(category).strip())
    parts += ["product", "white", "background"]
    return re.sub(r"\s+", " ", " ".join(str(p) for p in parts if p)).strip()


def resolve_column(cols, exact_names, fuzzy_keys):
    norm = {str(c).strip().lower(): c for c in cols}
    for name in exact_names:
        if name in norm:
            return norm[name]
    for c in cols:
        cl = str(c).strip().lower()
        if any(k in cl for k in fuzzy_keys):
            return c
    return None


# --------------------------------------------------------------------------- #
# Download / validate / process images
# --------------------------------------------------------------------------- #
def download_bytes(url: str, timeout=(8, 15)) -> bytes:
    with requests.get(url, headers=HEADERS, timeout=timeout, stream=True) as r:
        r.raise_for_status()
        buf = io.BytesIO()
        total = 0
        for chunk in r.iter_content(64 * 1024):
            if not chunk:
                continue
            total += len(chunk)
            if total > MAX_DOWNLOAD_BYTES:
                raise ValueError("download exceeds 20 MB cap")
            buf.write(chunk)
        data = buf.getvalue()
    if not data:
        raise ValueError("empty response body")
    return data


def save_processed_image(data: bytes, target_path: Path) -> tuple[int, int]:
    if not data:
        raise ValueError("empty image data")
    img = Image.open(io.BytesIO(data))
    img.load()  # fully decode -> raises on truncated/corrupt files
    w, h = img.size
    if w < MIN_PX or h < MIN_PX:
        raise ValueError(f"image too small {w}x{h}")
    if img.mode != "RGB":
        img = img.convert("RGB")
    img.thumbnail(MAX_BOX, Image.Resampling.LANCZOS)

    target_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = target_path.parent / (target_path.name + ".tmp")
    img.save(tmp_out, "JPEG", quality=JPEG_QUALITY)
    tmp_out.replace(target_path)  # atomic: resume never sees a half-written file
    return img.size


def ensure_placeholder() -> None:
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    if PLACEHOLDER.exists():
        return
    img = Image.new("RGB", (600, 600), (238, 238, 238))
    d = ImageDraw.Draw(img)
    d.rectangle([12, 12, 588, 588], outline=(205, 205, 205), width=3)
    font = None
    for fp in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
        "/Library/Fonts/Arial.ttf",
    ):
        if os.path.exists(fp):
            try:
                font = ImageFont.truetype(fp, 40)
                break
            except Exception:
                font = None
    if font is None:
        font = ImageFont.load_default()
    text = "No image"
    try:
        bbox = d.textbbox((0, 0), text, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    except Exception:
        tw, th = 160, 24
    d.text(((600 - tw) / 2, (600 - th) / 2 - 12), text, fill=(150, 150, 150), font=font)
    img.save(PLACEHOLDER, "JPEG", quality=85)
    logger.info("created placeholder %s", PLACEHOLDER)


# --------------------------------------------------------------------------- #
# DDGS search (renamed `ddgs` package preferred; `duckduckgo_search` fallback)
# --------------------------------------------------------------------------- #
def get_ddgs_class():
    global _DDGS_CLASS_CACHE
    if _DDGS_CLASS_CACHE is not None:
        return _DDGS_CLASS_CACHE
    try:
        from ddgs import DDGS  # type: ignore

        _DDGS_CLASS_CACHE = (DDGS, "ddgs")
        return _DDGS_CLASS_CACHE
    except Exception:
        pass
    try:
        from duckduckgo_search import DDGS  # type: ignore

        _DDGS_CLASS_CACHE = (DDGS, "duckduckgo_search")
        return _DDGS_CLASS_CACHE
    except Exception:
        _DDGS_CLASS_CACHE = (None, None)
        return _DDGS_CLASS_CACHE


def is_rate_limit(exc: BaseException) -> bool:
    msg = (type(exc).__name__ + " " + str(exc)).lower()
    return any(
        m in msg
        for m in ("ratelimit", "rate limit", "too many requests", "429", "202 ratelimit", "blocked", "anomaly")
    )


def ddgs_images(query: str, max_results: int = SEARCH_RESULTS):
    """Return (results_list_or_None, status_str). A None result means 'use Bing'."""
    global DDGS_DISABLED, DDGS_FAIL_STREAK
    if DDGS_DISABLED:
        return None, "circuit_open"

    DDGS, backend = get_ddgs_class()
    if DDGS is None:
        DDGS_DISABLED = True
        return None, "no_ddgs_package"

    last = "unknown"
    for attempt in range(4):
        try:
            with DDGS() as client:
                res = list(client.images(query, max_results=max_results))
            DDGS_FAIL_STREAK = 0
            return (res or []), ("ok" if res else "empty")
        except Exception as e:  # noqa: BLE001 - any DDG failure must allow fallback
            last = f"{type(e).__name__}:{str(e)[:140]}"
            rl = is_rate_limit(e)
            logger.warning(
                "DDGS[%s] error attempt %d/4 rate_limit=%s: %s",
                backend, attempt + 1, rl, last,
            )
            if rl and attempt < 3:
                wait = RATE_LIMIT_BACKOFF[attempt] + random.uniform(0, 2)
                logger.info("rate-limit backoff: sleeping %.1fs", wait)
                time.sleep(wait)
                continue
            if rl:
                DDGS_DISABLED = True
                logger.warning("DDGS rate-limited repeatedly; opening circuit -> Bing for remaining searches this run.")
            else:
                DDGS_FAIL_STREAK += 1
                if DDGS_FAIL_STREAK >= MAX_DDGS_FAIL_STREAK:
                    DDGS_DISABLED = True
                    logger.warning("DDGS failed %d times in a row; opening circuit -> Bing.", DDGS_FAIL_STREAK)
            return None, ("ratelimit" if rl else "error") + ":" + last
    return None, "ratelimit_exhausted"


def try_ddgs(query: str, target_path: Path) -> str:
    results, status = ddgs_images(query)
    if results is None:
        return status  # circuit_open / ratelimit / error / no_ddgs_package
    if not results:
        return "no_results"

    for r in results[:SEARCH_RESULTS]:
        url = r.get("image") or r.get("image_url") or r.get("thumbnail")
        if not url or not isinstance(url, str) or not url.startswith("http"):
            continue
        try:
            data = download_bytes(url)
            size = save_processed_image(data, target_path)
            logger.info(
                "  DDGS saved %s (%sx%s) <- %s",
                target_path.name, size[0], size[1], url[:80],
            )
            return "saved"
        except Exception as e:  # noqa: BLE001 - skip broken URL, try next result
            logger.debug("  DDGS candidate failed %s: %s", url[:70], str(e)[:110])
            continue
    return "all_invalid"


# --------------------------------------------------------------------------- #
# Bing fallback via icrawler (downloads into an isolated temp dir, re-encodes)
# --------------------------------------------------------------------------- #
def bing_fetch(query: str, target_path: Path, max_num: int = SEARCH_RESULTS):
    from icrawler.builtin import BingImageCrawler

    tmp = tempfile.mkdtemp(prefix="bing_", dir="/tmp")
    try:
        crawler = BingImageCrawler(storage={"root_dir": tmp}, log_level=logging.ERROR)
        crawler.crawl(keyword=query, max_num=max_num, max_idle_time=25)

        files: list[str] = []
        for root, _dirs, fs in os.walk(tmp):
            for f in fs:
                files.append(os.path.join(root, f))
        files.sort()

        if not files:
            return False, "bing:0_files"

        last_err = "no_valid_file"
        for fp in files:
            try:
                data = Path(fp).read_bytes()
                size = save_processed_image(data, target_path)
                logger.info(
                    "  Bing saved %s (%sx%s) from %s",
                    target_path.name, size[0], size[1], query[:60],
                )
                return True, f"bing:{len(files)}_files"
            except Exception as e:  # noqa: BLE001 - try next downloaded file
                last_err = f"{type(e).__name__}:{str(e)[:80]}"
                continue
        return False, f"bing:{len(files)}_files_all_invalid({last_err})"
    except Exception as e:  # noqa: BLE001
        logger.warning("Bing crawl error for %r: %s", query, str(e)[:180])
        return False, f"bing_crawl_error:{type(e).__name__}"
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def fetch_and_save(query: str, target_path: Path):
    """DDGS first, then Bing. Returns (via, detail); via in {ddgs, bing, failed}."""
    ddgs_status = try_ddgs(query, target_path)
    if target_path.exists():
        return "ddgs", ddgs_status

    _ok, bing_detail = bing_fetch(query, target_path)
    if target_path.exists():
        return "bing", f"ddgs={ddgs_status}; {bing_detail}"
    return "failed", f"ddgs={ddgs_status}; {bing_detail}"


# --------------------------------------------------------------------------- #
# Grouping / slugs
# --------------------------------------------------------------------------- #
def build_groups(df: pd.DataFrame, name_c: str, cat_c: str | None):
    groups: dict[str, dict] = {}
    order: list[str] = []
    for idx, row in df.iterrows():
        base = row["_base"]
        color = norm_color(row["_color"])
        if base not in groups:
            groups[base] = {
                "cat": str(row[cat_c]).strip() if cat_c else "",
                "colors": set(),
                "indices": [],
            }
            order.append(base)
        if color:
            groups[base]["colors"].add(color)
        groups[base]["indices"].append(idx)
    return groups, order


def assign_slugs(order: list[str]) -> dict[str, str]:
    slug_map: dict[str, str] = {}
    seen: dict[str, str] = {}
    for base in order:
        sl = slugify(base)
        if sl in seen and seen[sl] != base:
            h = hashlib.md5(base.encode("utf-8")).hexdigest()[:6]
            sl = f"{sl}_{h}"
        seen[sl] = base
        slug_map[base] = sl
    return slug_map


# --------------------------------------------------------------------------- #
# Outputs: failures.csv + review.html
# --------------------------------------------------------------------------- #
def now_iso() -> str:
    return _dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def write_failures(failures: list[dict]) -> None:
    try:
        fdf = pd.DataFrame(failures, columns=FAIL_COLS)
        fdf.to_csv(OUT_FAILED, index=False)
    except Exception as e:  # noqa: BLE001
        logger.error("could not write %s: %s", OUT_FAILED, e)


def assign_image_paths(df: pd.DataFrame, slug_map: dict[str, str],
                       processed_slugs: set[str]) -> int:
    """Set df['image'] for every row; return the count left pending.

    Existing variant/base files always win. A base that was attempted and still
    has no image gets the shared placeholder. A base not yet processed (periodic
    checkpoint or early stop) gets '' so the review shows it as pending rather
    than as a failure. File-existence is checked first, so images downloaded by
    an earlier interrupted run are picked up even before that base is re-visited.
    """
    rels: list[str] = []
    n_pending = 0
    for _, row in df.iterrows():
        base = row["_base"]
        color = norm_color(row["_color"])
        slug = slug_map[base]
        rel = ""
        if color:
            vf = IMAGES_DIR / f"{slug}_{color}.jpg"
            if vf.exists():
                rel = f"images/{vf.name}"
        if not rel:
            bf = IMAGES_DIR / f"{slug}.jpg"
            if bf.exists():
                rel = f"images/{bf.name}"
            elif slug in processed_slugs:
                rel = "images/placeholder.jpg"  # attempted, nothing usable
            else:
                rel = ""  # not fetched yet (checkpoint / early stop)
                n_pending += 1
        rels.append(rel)
    df["image"] = rels
    return n_pending


def write_review(df: pd.DataFrame, name_c: str, cat_c: str | None,
                 stats: Counter, total_bases: int, limit: int | None,
                 processed_count: int | None = None, final: bool = True) -> None:
    rows_html: list[str] = []
    n_found = 0
    n_missing = 0
    n_pending = 0

    for i, (_, row) in enumerate(df.iterrows(), 1):
        name = html.escape(str(row[name_c]))
        base = html.escape(str(row["_base"]))
        color = html.escape(str(row["_color"] or ""))
        cat = html.escape(str(row[cat_c])) if cat_c else ""
        raw_rel = row.get("image", "")
        rel = "" if pd.isna(raw_rel) else str(raw_rel)
        rel_esc = html.escape(rel, quote=True)

        if rel == "" or rel.lower() == "nan":
            n_pending += 1
            status = '<span class="pend">pending</span>'
            cls = ' class="pending"'
            thumb_cell = '<td class="thumb"><span class="pendbox">&hellip;</span></td>'
            path_cell = '<td class="path">&mdash;</td>'
        elif rel.endswith("placeholder.jpg"):
            n_missing += 1
            status = '<span class="miss">NOT FOUND</span>'
            cls = ' class="missing"'
            thumb_cell = (
                f'<td class="thumb"><a href="{rel_esc}" target="_blank">'
                f'<img loading="lazy" src="{rel_esc}" alt="{name}" width="72"></a></td>'
            )
            path_cell = f'<td class="path">{html.escape(rel)}</td>'
        else:
            n_found += 1
            status = '<span class="ok">ok</span>'
            cls = ""
            thumb_cell = (
                f'<td class="thumb"><a href="{rel_esc}" target="_blank">'
                f'<img loading="lazy" src="{rel_esc}" alt="{name}" width="72"></a></td>'
            )
            path_cell = f'<td class="path">{html.escape(rel)}</td>'

        rows_html.append(
            f'<tr{cls}>'
            f'<td class="num">{i}</td>'
            f'{thumb_cell}'
            f'<td class="pname">{name}</td>'
            f'<td>{base}</td>'
            f'<td>{color}</td>'
            f'<td>{cat}</td>'
            f'{path_cell}'
            f'<td>{status}</td>'
            f'</tr>'
        )

    if _DDGS_CLASS_CACHE and _DDGS_CLASS_CACHE[0]:
        ddgs_backend = _DDGS_CLASS_CACHE[1]
    else:
        ddgs_backend = "none"
    circuit = "OPEN (Bing used)" if DDGS_DISABLED else "closed"
    scope = f"pilot: first {limit} rows" if limit else "full run"
    generated = now_iso()
    stats_str = html.escape(str(dict(stats)))

    if processed_count is not None:
        if final and processed_count >= total_bases:
            pstate = "complete"
        elif not final:
            pstate = "partial checkpoint"
        else:
            pstate = "stopped early"
        processed_str = (
            f" &nbsp;|&nbsp; Processed: {processed_count}/{total_bases} ({pstate})"
        )
    else:
        processed_str = ""

    if n_pending:
        pending_hint = (
            '<div class="pendnote">Grey <b>pending</b> rows have not been fetched yet '
            "(partial checkpoint / early stop) &mdash; they are not failures. "
            "Re-run the same command to resume; existing images are skipped.</div>"
        )
    else:
        pending_hint = ""

    html_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Product image review - Sadaat Electrical Store</title>
<style>
  body {{ font-family: -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 20px; background: #fafafa; color: #222; }}
  h1 {{ font-size: 20px; margin-bottom: 4px; }}
  .summary {{ background: #fff; border: 1px solid #e2e2e2; border-radius: 8px; padding: 12px 16px; margin: 12px 0 18px; font-size: 13px; line-height: 1.7; }}
  .summary b {{ display: inline-block; min-width: 150px; }}
  table {{ border-collapse: collapse; width: 100%; background: #fff; font-size: 13px; }}
  th, td {{ border: 1px solid #e6e6e6; padding: 6px 8px; text-align: left; vertical-align: middle; }}
  th {{ background: #f2f4f7; position: sticky; top: 0; z-index: 1; }}
  td.num {{ color: #999; text-align: right; width: 40px; }}
  td.thumb {{ width: 90px; text-align: center; }}
  td.thumb img {{ border: 1px solid #ddd; border-radius: 4px; background: #fff; object-fit: contain; height: 72px; width: 72px; }}
  td.pname {{ font-weight: 600; min-width: 180px; }}
  td.path {{ color: #666; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11px; }}
  tr.missing {{ background: #fff3f3; }}
  tr.missing td.thumb img {{ border: 2px solid #e05555; }}
  tr.pending {{ background: #f6f6f8; color: #9a9a9a; }}
  tr.pending td.pname, tr.pending td.path {{ color: #a5a5a5; }}
  .miss {{ color: #c0392b; font-weight: 700; font-size: 11px; }}
  .ok {{ color: #1e8e4e; font-size: 11px; }}
  .pend {{ color: #8a8a8a; font-weight: 600; font-size: 11px; }}
  .pendbox {{ display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 72px; border: 1px dashed #cfcfcf; border-radius: 4px; color: #c0c0c0; font-size: 26px; background: #fbfbfb; }}
  .pendnote {{ margin-top: 8px; color: #777; font-size: 12px; }}
  tr:hover {{ background: #f7faff; }}
</style>
</head>
<body>
<h1>Product image review</h1>
<div class="summary">
  <div><b>Scope:</b> {html.escape(scope)} &nbsp;|&nbsp; Generated: {generated}</div>
  <div><b>Rows shown:</b> {len(df)} &nbsp;|&nbsp; Images found: {n_found} &nbsp;|&nbsp; Placeholders: {n_missing} &nbsp;|&nbsp; Pending: {n_pending}</div>
  <div><b>Base products:</b> {total_bases}{processed_str} &nbsp;|&nbsp; DDGS backend: {html.escape(str(ddgs_backend))} &nbsp;|&nbsp; DDGS circuit: {circuit}</div>
  <div><b>Stats:</b> {stats_str}</div>
  <div>Thumbnails link to the full image. Red rows / red borders = no image found (placeholder). If an image is wrong, delete or replace <code>images/&lt;file&gt;</code> and re-run the script to re-fetch it (existing files are skipped).</div>
  {pending_hint}
</div>
<table>
<thead><tr>
  <th>#</th><th>Thumb</th><th>Product</th><th>Base</th><th>Color</th><th>Category</th><th>Image file</th><th>Status</th>
</tr></thead>
<tbody>
{''.join(rows_html)}
</tbody>
</table>
</body>
</html>
"""
    OUT_REVIEW.write_text(html_doc, encoding="utf-8")
    logger.info("wrote review %s (%d rows, %d found, %d missing)",
                OUT_REVIEW, len(df), n_found, n_missing)


def _handle_stop(signum, frame):  # noqa: ARG001
    global STOP_REQUESTED
    if STOP_REQUESTED:
        logger.warning("second stop signal; forcing exit (a checkpoint may be mid-write).")
        raise SystemExit(130)
    STOP_REQUESTED = True
    logger.warning(
        "stop signal received; finishing the current product then writing a checkpoint. "
        "Send the signal again to force quit."
    )


# --------------------------------------------------------------------------- #
# Main
# --------------------------------------------------------------------------- #
def main() -> int:
    setup_logging()
    parser = argparse.ArgumentParser(description="Fetch product images (DDGS + Bing fallback).")
    parser.add_argument("--input", default=str(DEFAULT_INPUT), help="Path to the products .xlsx file")
    parser.add_argument("--limit", type=int, default=None, help="Pilot: process only the first N rows")
    args = parser.parse_args()

    input_path = Path(args.input)
    if not input_path.exists():
        cands = sorted(f for f in SCRIPT_DIR.glob("*.xlsx") if f.name != OUT_XLSX.name)
        prod = [f for f in cands if f.name.lower().startswith("product")]
        if prod:
            input_path = prod[0]
        elif cands:
            input_path = cands[0]
        else:
            logger.error("Input file not found: %s", args.input)
            return 2
    logger.info("input: %s", input_path)

    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    ensure_placeholder()

    df_full = pd.read_excel(input_path, sheet_name=0)
    orig_cols = list(df_full.columns)
    cols = list(df_full.columns)

    name_c = resolve_column(
        cols,
        ["name", "product", "product name", "title"],
        ["product", "name", "title", "item"],
    )
    cat_c = resolve_column(
        cols,
        ["category", "categ", "cat"],
        ["categ", "group", "department", "type", "cat"],
    )
    if name_c is None:
        logger.error("Could not find a product/name column in: %s", cols)
        return 2
    if cat_c is None:
        logger.warning("No category column found; continuing without category.")
    logger.info("columns: name=%r category=%r | all=%s", name_c, cat_c, cols)

    split = df_full[name_c].map(split_color)
    df_full["_base"] = [bc[0] for bc in split]
    df_full["_color"] = [bc[1] for bc in split]
    # Guarantee no NaN/None survives as a color (NaN is truthy -> bogus _nan variants).
    df_full["_color"] = df_full["_color"].map(norm_color)

    if args.limit:
        df_work = df_full.head(args.limit).copy()
        logger.info("PILOT mode: first %d rows (of %d)", len(df_work), len(df_full))
    else:
        df_work = df_full.copy()
        logger.info("FULL run: %d rows", len(df_work))

    groups, order = build_groups(df_work, name_c, cat_c)
    slug_map = assign_slugs(order)
    logger.info("unique base products to process: %d", len(order))

    failures: list[dict] = []
    stats: Counter = Counter()
    processed_slugs: set[str] = set()

    def emit(*, final: bool) -> int:
        """Assign image paths and flush xlsx/review (failures only on final)."""
        n_pending = assign_image_paths(df_work, slug_map, processed_slugs)
        if final:
            write_failures(failures)
        out_df = df_work[orig_cols + ["image"]].copy()
        out_df.to_excel(OUT_XLSX, index=False)
        logger.info("wrote %s (%d rows, pending=%d, final=%s)",
                    OUT_XLSX, len(out_df), n_pending, final)
        write_review(
            df_work, name_c, cat_c, stats, len(order), args.limit,
            processed_count=len(processed_slugs), final=final,
        )
        return n_pending

    signal.signal(signal.SIGINT, _handle_stop)
    signal.signal(signal.SIGTERM, _handle_stop)

    for i, base in enumerate(order, 1):
        if STOP_REQUESTED:
            logger.warning("stop requested; halting before base %d/%d.", i - 1, len(order))
            break
        g = groups[base]
        cat = g["cat"]
        slug = slug_map[base]
        colors = sorted(g["colors"])
        base_target = IMAGES_DIR / f"{slug}.jpg"
        detail = "cached"

        logger.info("[%d/%d] %r | cat=%r | colors=%s", i, len(order), base, cat, colors)

        base_ok = base_target.exists()
        if base_ok:
            stats["base_skipped"] += 1
            logger.info("  base exists, skip: %s", base_target.name)
        else:
            query = build_query(base, cat)
            via, detail = fetch_and_save(query, base_target)
            time.sleep(random.uniform(*POLITE_DELAY))
            if base_target.exists():
                base_ok = True
                stats[f"base_{via}"] += 1
                logger.info("  base via %s -> %s | %s", via, base_target.name, detail)
            else:
                base_ok = False
                stats["base_failed"] += 1
                logger.error("  base FAILED: %s | %s", query, detail)

        # color variants: <slug>_<color>.jpg, falling back to the shared base image
        if base_ok and colors:
            for color in colors:
                vt = IMAGES_DIR / f"{slug}_{color}.jpg"
                if vt.exists():
                    stats["variant_skipped"] += 1
                    continue
                vq = build_query(base, cat, color=color)
                via, detail = fetch_and_save(vq, vt)
                time.sleep(random.uniform(*POLITE_DELAY))
                if vt.exists():
                    stats[f"variant_{via}"] += 1
                    logger.info("  variant %s via %s -> %s", color, via, vt.name)
                else:
                    stats["variant_failed"] += 1
                    logger.warning("  variant %s unavailable; rows use base image | %s", color, detail)

        if not base_ok:
            fail_query = build_query(base, cat)
            for idx in g["indices"]:
                row = df_work.loc[idx]
                failures.append({
                    "Product": row[name_c],
                    "Category": row[cat_c] if cat_c else "",
                    "base": base,
                    "color": norm_color(row["_color"]),
                    "query": fail_query,
                    "reason": detail,
                    "timestamp": now_iso(),
                })
            write_failures(failures)

        processed_slugs.add(slug)

        if i % CHECKPOINT_EVERY == 0:
            n_on_disk = len(list(IMAGES_DIR.glob("*.jpg")))
            logger.info("checkpoint %d/%d bases (%d jpgs on disk); writing partial outputs...",
                        i, len(order), n_on_disk)
            try:
                emit(final=False)
            except Exception as e:  # noqa: BLE001 - a bad checkpoint must not kill the run
                logger.error("checkpoint emit failed: %s", e)

    # ---- final outputs (complete run, or graceful stop -> pending rows left blank) ----
    all_done = len(processed_slugs) >= len(order)
    try:
        emit(final=all_done)
    except Exception as e:  # noqa: BLE001
        logger.error("final emit failed: %s", e)

    if STOP_REQUESTED and not all_done:
        logger.warning(
            "Stopped early after %d/%d bases. Re-run the same command to resume; "
            "existing images are skipped and outputs are regenerated.",
            len(processed_slugs), len(order),
        )
        return 130

    logger.info(
        "DONE. bases=%d processed=%d stats=%s failures=%d ddgs_circuit=%s",
        len(order), len(processed_slugs), dict(stats), len(failures), DDGS_DISABLED,
    )
    logger.info("outputs: %s | %s | %s | %s", OUT_XLSX, OUT_FAILED, OUT_REVIEW, IMAGES_DIR)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
