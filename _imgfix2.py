import pathlib

def sub(p, old, new, count=1):
    t = pathlib.Path(p).read_text()
    if old not in t:
        print("MISS in", p)
        print(repr(old[:80]))
        return False
    t = t.replace(old, new, count)
    pathlib.Path(p).write_text(t)
    print("ok", p)
    return True

# AdPopup: add lazy/async to the img tag
p = "src/components/AdPopup.jsx"
t = pathlib.Path(p).read_text()
old = '          width={448} height={320}\r\n          className="w-full rounded-2xl shadow-2xl"\r\n        />'
new = '          width={448} height={320}\r\n          loading="lazy" decoding="async"\r\n          className="w-full rounded-2xl shadow-2xl"\r\n        />'
sub(p, old, new)

# About hero img: add decoding only (above the fold)
p = "src/pages/About.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={c.heroImage || ASSETS.shopFront} alt="" className="w-full h-full object-cover" />'
new = '<img src={c.heroImage || ASSETS.shopFront} alt="" loading="eager" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new)

# AdminDashboard: three single-line imgs
p = "src/pages/AdminDashboard.jsx"
t = pathlib.Path(p).read_text()
old1 = '<img src={formData.mainImage} alt="Preview" className="mt-3 w-20 h-20 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
new1 = '<img src={formData.mainImage} alt="Preview" loading="lazy" decoding="async" className="mt-3 w-20 h-20 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
sub(p, old1, new1)
old2 = '<img src={url} alt="" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
new2 = '<img src={url} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
sub(p, old2, new2)
old3 = '<img src={thumb.preview} alt="" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
new3 = '<img src={thumb.preview} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />'
sub(p, old3, new3)
old4 = '<img src={product.mainImage} alt="" className="w-full h-full object-contain" />'
new4 = '<img src={product.mainImage} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />'
sub(p, old4, new4)

# AdminLogin hero img
p = "src/pages/AdminLogin.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={ASSETS.hero} alt="" className="w-full h-full object-cover" />'
new = '<img src={ASSETS.hero} alt="" loading="eager" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new)

# Cart two imgs
p = "src/pages/Cart.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={ASSETS.luxuryLighting} alt="" className="w-full h-full object-cover" />'
new = '<img src={ASSETS.luxuryLighting} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new, count=2)

# Contact hero img
p = "src/pages/Contact.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={c.heroImage || ASSETS.electricalWires} alt="" className="w-full h-full object-cover" />'
new = '<img src={c.heroImage || ASSETS.electricalWires} alt="" loading="eager" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new)

# Favorites two imgs
p = "src/pages/Favorites.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={ASSETS.luxuryLighting} alt="" className="w-full h-full object-cover" />'
new = '<img src={ASSETS.luxuryLighting} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new, count=2)

# ProductDetail small thumbnails img
p = "src/pages/ProductDetail.jsx"
t = pathlib.Path(p).read_text()
old = '<img src={getOptimizedProductImage(img, 120)} alt="" className="w-full h-full object-cover" />'
new = '<img src={getOptimizedProductImage(img, 120)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />'
sub(p, old, new)

print("done")
