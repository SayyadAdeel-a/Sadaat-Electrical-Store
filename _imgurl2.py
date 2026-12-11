import pathlib, re

def fix_url(u):
    # strip any existing query (from the earlier wrong approach)
    base = u.split("?", 1)[0]
    if "/image/upload/" not in base:
        return base
    # insert f_auto/q_auto as path components after /image/upload/
    base = base.replace("/image/upload/", "/image/upload/f_auto/q_auto/", 1)
    return base

url_re = re.compile(r"https://res\.cloudinary\.com/[^\s\"'<>]+")

files = [
    "src/lib/assets.json",
    "index.html",
    "src/data/preview-products.json",
]
for f in files:
    p = pathlib.Path(f)
    t = p.read_text()
    t2 = url_re.sub(lambda m: fix_url(m.group(0)), t)
    p.write_text(t2)
    print("fixed", f)
