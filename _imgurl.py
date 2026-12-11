import pathlib, re

url_re = re.compile(r"https://res\.cloudinary\.com/[^\s\"'<>]+")

def fix_url(m):
    u = m.group(0)
    if "?" in u:
        return u
    return u + "?f_auto&q_auto"

files = [
    "src/lib/assets.json",
    "index.html",
    "src/data/preview-products.json",
]
for f in files:
    p = pathlib.Path(f)
    if not p.exists():
        print("missing", f)
        continue
    t = p.read_text()
    t2 = url_re.sub(fix_url, t)
    p.write_text(t2)
    print("updated", f, url_re.findall(t2).__len__())
