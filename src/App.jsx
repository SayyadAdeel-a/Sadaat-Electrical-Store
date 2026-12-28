import { useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { fetchProducts } from "./lib/api";
import { useLocation } from "react-router-dom";
import { isAdminRoute } from "./lib/admin";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import AdPopup from "./components/AdPopup";
import MobileActionBar from "./components/MobileActionBar";
import { initScrollReveal } from "./lib/scrollReveal";
import { lineKey, itemStock } from "./lib/cartLines";
import { useRobots } from "./lib/seo";

const Home = lazy(() => import("./pages/Home"));
const AllProducts = lazy(() => import("./pages/AllProducts"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Cart = lazy(() => import("./pages/Cart"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminContent = lazy(() => import("./pages/AdminContent"));
const AdminMedia = lazy(() => import("./pages/AdminMedia"));
const AdminAds = lazy(() => import("./pages/AdminAds"));
import AdminShell from "./components/AdminShell";
const NotFound = lazy(() => import("./pages/NotFound"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));

// Cart and favorites survive a closed tab now. Old session copies still load once.
function readStoredList(key) {
  const saved = localStorage.getItem(key) ?? sessionStorage.getItem(key);
  if (!saved) return [];
  try {
    const value = JSON.parse(saved);
    if (!Array.isArray(value)) return [];
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    sessionStorage.removeItem(key);
    return value;
  } catch {
    return [];
  }
}

function WithAdminShell({ children }) {
  // Admin areas must stay out of the index. The shell covers /admin and all
  // /admin/* routes in both the storefront and admin route blocks.
  useRobots("noindex, follow");
  return <AdminShell>{children}</AdminShell>;
}

// Standalone non-indexed route wrapper for pages that render without
// AdminShell (login, cart, favorites). Renders children unchanged while
// applying the noindex robots tag through the shared seo manager.
function NoIndex({ children }) {
  useRobots("noindex, follow");
  return children;
}

function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12" aria-busy="true" aria-label="Loading page">
      <div className="skeleton h-3 w-28 rounded mb-5" />
      <div className="skeleton h-7 w-64 max-w-full rounded mb-3" />
      <div className="skeleton h-4 w-80 max-w-full rounded mb-10" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl p-3 bg-white" style={{ border: "1px solid #DCE3EE" }}>
            <div className="skeleton rounded-lg mb-3" style={{ aspectRatio: "1 / 1" }} />
            <div className="skeleton h-3 w-16 rounded mb-2" />
            <div className="skeleton h-4 w-full rounded mb-2" />
            <div className="skeleton h-4 w-20 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const location = useLocation();
  const adminPage = isAdminRoute(location.pathname);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => readStoredList("cart"));
  const [favorites, setFavorites] = useState(() => readStoredList("favorites"));

  // Load products from API (cached in localStorage for 5 minutes)
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Clear any stale/error cache from localStorage
        try {
          const oldProdCache = JSON.parse(localStorage.getItem('sadaat_products_cache_v2'));
          if (oldProdCache && !Array.isArray(oldProdCache.data)) localStorage.removeItem('sadaat_products_cache_v2');
        } catch { /* ignore parse errors */ }

        const cachedProducts = localStorage.getItem('sadaat_products_cache_v2');

        if (cachedProducts) {
          const prodCache = JSON.parse(cachedProducts);
          if (Date.now() - prodCache.timestamp < 300000) {
            setProducts(prodCache.data);
            return;
          }
        }

        const productsData = await fetchProducts({ limit: 50 });

        const rawProducts = Array.isArray(productsData) ? productsData : (productsData?.products || []);
        const mappedProducts = rawProducts.map(p => ({
          id: p._id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          stock: p.stock,
          category: p.category,
          mainImage: p.mainImage,
          thumbnails: Array.isArray(p.thumbnails) ? p.thumbnails : [],
          description: p.description,
          sku: p.sku,
          variants: Array.isArray(p.variants) ? p.variants : [],
          createdAt: p.createdAt,
        }));
        setProducts(mappedProducts);

        localStorage.setItem('sadaat_products_cache_v2', JSON.stringify({
          data: mappedProducts,
          timestamp: Date.now()
        }));
      } catch (err) {
        console.error("Error loading data from API:", err);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Scroll reveal: observe new sections after each route renders and settles
  useEffect(() => {
    let frame;
    const run = () => { frame = requestAnimationFrame(() => initScrollReveal()); };
    run();
    const t1 = setTimeout(initScrollReveal, 300);
    const t2 = setTimeout(initScrollReveal, 900);
    return () => { cancelAnimationFrame(frame); clearTimeout(t1); clearTimeout(t2); };
  }, [location.pathname]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const handleAddToCart = (product, quantity = 1, variant = null) => {
    const unitPrice = variant ? Number(variant.price) : Number(product.price);
    const stock = Number(variant ? variant.stock : product.stock || 0);
    if (stock === 0) return;

    const variantSku = variant?.sku ? String(variant.sku) : "";
    const key = `${product.id}:${variantSku}`;
    const existingItem = cart.find((item) => lineKey(item) === key);
    const currentQty = existingItem ? (existingItem.quantity || 1) : 0;
    const newQty = currentQty + quantity;

    if (newQty > stock) return;

    const line = {
      ...product,
      price: unitPrice,
      stock,
      variantSku: variantSku || undefined,
      variantLabel: variant?.label || undefined,
    };

    if (existingItem) {
      setCart(
        cart.map((item) =>
          lineKey(item) === key
            ? { ...item, quantity: newQty }
            : item
        ),
      );
    } else {
      setCart([...cart, { ...line, quantity }]);
    }
  };

  const toggleFavorite = (product) => {
    const exists = favorites.find((f) => f.id === product.id);
    if (exists) {
      setFavorites(favorites.filter((f) => f.id !== product.id));
    } else {
      setFavorites([...favorites, product]);
    }
  };

  const removeFromCart = (key) => {
    setCart(cart.filter((item) => lineKey(item) !== key));
  };

  const updateCartQuantity = (key, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cart.find((line) => lineKey(line) === key);
    if (!item) return;
    const stock = itemStock(item, products);
    if (stock > 0 && newQuantity > stock) return;
    setCart(
      cart.map((line) =>
        lineKey(line) === key ? { ...line, quantity: newQuantity } : line,
      ),
    );
  };

  return (
    <>
      <ScrollToTop />
      <div className={`min-h-screen ${adminPage ? "" : "bg-[#F4F6FA]"}`}>
        {!adminPage && (
          <>
            <Navigation cartCount={cart.length} favCount={favorites.length} />

            <main id="main">
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/" element={<Home products={products} handleAddToCart={handleAddToCart} toggleFavorite={toggleFavorite} favorites={favorites} />} />
                  <Route path="/product/:slug" element={<ProductDetail products={products} handleAddToCart={handleAddToCart} toggleFavorite={toggleFavorite} favorites={favorites} />} />
                  <Route path="/products" element={<AllProducts handleAddToCart={handleAddToCart} toggleFavorite={toggleFavorite} favorites={favorites} />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/favorites" element={<NoIndex><Favorites favorites={favorites} addToCart={handleAddToCart} removeFromFavorites={(id) => setFavorites(favorites.filter((f) => f.id !== id))} /></NoIndex>} />
                  <Route path="/cart" element={<NoIndex><Cart cart={cart} products={products} removeFromCart={removeFromCart} updateQuantity={updateCartQuantity} /></NoIndex>} />
                  <Route path="/admin/login" element={<NoIndex><AdminLogin /></NoIndex>} />
                  <Route path="/admin/dashboard" element={<WithAdminShell><AdminDashboard /></WithAdminShell>} />
                  <Route path="/admin/content" element={<WithAdminShell><AdminContent /></WithAdminShell>} />
                  <Route path="/admin/media" element={<WithAdminShell><AdminMedia /></WithAdminShell>} />
                  <Route path="/admin/ads" element={<WithAdminShell><AdminAds /></WithAdminShell>} />
                  <Route path="/admin" element={<WithAdminShell><AdminDashboard /></WithAdminShell>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />
            <MobileActionBar />
            <BackToTop />
            <AdPopup />
          </>
        )}

        {adminPage && (
          <main id="main">
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                <Route path="/admin/login" element={<NoIndex><AdminLogin /></NoIndex>} />
                <Route path="/admin/dashboard" element={<WithAdminShell><AdminDashboard /></WithAdminShell>} />
                  <Route path="/admin/content" element={<WithAdminShell><AdminContent /></WithAdminShell>} />
                  <Route path="/admin/media" element={<WithAdminShell><AdminMedia /></WithAdminShell>} />
                  <Route path="/admin/ads" element={<WithAdminShell><AdminAds /></WithAdminShell>} />
                <Route path="/admin" element={<WithAdminShell><AdminDashboard /></WithAdminShell>} />
                <Route path="*" element={<NotFound />} />
                <Route path="/" element={<Home products={products} handleAddToCart={handleAddToCart} toggleFavorite={toggleFavorite} favorites={favorites} />} />
              </Routes>
            </Suspense>
          </main>
        )}
      </div>
    </>
  );
}

function AppWithRouter() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWithRouter;
