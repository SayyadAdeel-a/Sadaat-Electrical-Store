import pathlib, re, json

ROOT = pathlib.Path(".")

# 1) Add Cloudinary delivery params to every image URL in:
#    src/lib/assets.json, index.html, src/data/preview-products.json
url_re = re.compile(r"https://res\.cloudinary\.com/\S+")
def fix_url(m):
    u = m.group(0)
    if "?" in u:
        return u
    return u + "?f_auto&q_auto"

files = [ROOT / "src/lib/assets.json", ROOT / "index.html", ROOT / "src/data/preview-products.json"]
for f in files:
    if not f.exists():
        print("missing:", f)
        continue
    t = f.read_text()
    t2 = url_re.sub(fix_url, t)
    f.write_text(t2)
    print("urls updated in", f)

# 2) src files that import ASSETS / AD_IMAGES get URLs from assets.json,
#    so they are covered. But some files may have literal Cloudinary URLs
#    (e.g. scripts, api). Handle src/**/*.js and *.jsx for img loading.

def tag_re(m):
    return m.group(0)

# Replace img tags without loading/decoding
img_re = re.compile(r"<img\b[^>]*>", re.S)
def process_tag(m):
    tag = m.group(0)
    if "loading=" in tag:
        # add decoding if missing
        if 'decoding=' not in tag:
            tag = tag.replace("<img", "<img", 1)
            # insert decoding before closing >
            idx = tag.rfind(">")
            tag = tag[:idx] + ' decoding="async"' + tag[idx:]
        return tag
    if 'fetchPriority=' in tag or 'fetchpriority=' in tag:
        # above-the-fold image: keep eager, add decoding only
        tag = tag.rstrip(">")
        return tag[:-1].rstrip() + ' decoding="async" />' if tag.endswith("/>") else tag[:-1] + ' decoding="async" >'
    # below the fold: add lazy + async
    idx = tag.rfind(">")
    inner = tag[:idx].rstrip()
    if not inner.endswith("/>"):
        pass
    return inner + ' loading="lazy" decoding="async" />' if tag.rstrip().endswith("/>") else inner + ' loading="lazy" decoding="async">'

count = 0
changed_files = []
for f in ROOT.glob("src/**/*.jsx"):
    t = f.read_text()
    if "<img" not in t:
        continue
    new = img_re.sub(process_tag, t)
    if new != t:
        f.write_text(new)
        changed_files.append(str(f))
        count += 1
print("jsx files changed:", changed_files)
