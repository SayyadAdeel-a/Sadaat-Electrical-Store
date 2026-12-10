import { useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { fetchProducts } from "./lib/api";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import AdPopup from "./components/AdPopup";

const Home = lazy(() => import("./pages/Home"));
const AllProducts = lazy(() => import("./pages/AllProducts"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Favorites = lazy(() => import("./pages/Favorites"));
const Cart = lazy(() => import("./pages/Cart"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const saved = sessionStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [favorites, setFavorites] = useState(() => {
    const saved = sessionStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  // Load products from API (cached in localStorage for 5 minutes)
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Clear any stale/error cache from localStorage
        try {
          const oldProdCache = JSON.parse(localStorage.getItem('sadaat_products_cache'));
          if (oldProdCache && !Array.isArray(oldProdCache.data)) localStorage.removeItem('sadaat_products_cache');
        } catch { /* ignore parse errors */ }

        const cachedProducts = localStorage.getItem('sadaat_products_cache');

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
          createdAt: p.createdAt,
        }));
        setProducts(mappedProducts);

        localStorage.setItem('sadaat_products_cache', JSON.stringify({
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
    sessionStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    sessionStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const handleAddToCart = (product, quantity = 1) => {
    const stock = Number(product.stock || 0);
    if (stock === 0) return;

    const existingItem = cart.find((item) => item.id === product.id);
    const currentQty = existingItem ? (existingItem.quantity || 1) : 0;
    const newQty = currentQty + quantity;

    if (newQty > stock) return;

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: newQty }
            : item
        ),
      );
    } else {
      setCart([...cart, { ...product, quantity }]);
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

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const updateCartQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    const product = products.find(p => p.id === productId);
    const stock = Number(product?.stock || 0);
    if (stock > 0 && newQuantity > stock) return;
    setCart(
      cart.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen bg-brand-cream">
        <Navigation
          cartCount={cart.length}
          favCount={favorites.length}
        />

        <main>
          <Suspense fallback={<div className="flex justify-center items-center min-h-[60vh]"><div className="w-8 h-8 border-3 rounded-full animate-spin" style={{borderColor: '#e5e7eb', borderTopColor: '#0066B3'}} /></div>}>
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  products={products}
                  handleAddToCart={handleAddToCart}
                  toggleFavorite={toggleFavorite}
                  favorites={favorites}
                />
              }
            />
            <Route
              path="/product/:slug"
              element={
                <ProductDetail
                  products={products}
                  handleAddToCart={handleAddToCart}
                  toggleFavorite={toggleFavorite}
                  favorites={favorites}
                />
              }
            />
            <Route
              path="/products"
              element={
                <AllProducts
                  handleAddToCart={handleAddToCart}
                  toggleFavorite={toggleFavorite}
                  favorites={favorites}
                />
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/favorites"
              element={
                <Favorites
                  favorites={favorites}
                  addToCart={handleAddToCart}
                  removeFromFavorites={(id) =>
                    setFavorites(favorites.filter((f) => f.id !== id))
                  }
                />
              }
            />
            <Route
              path="/cart"
              element={
                <Cart
                  cart={cart}
                  products={products}
                  removeFromCart={removeFromCart}
                  updateQuantity={updateCartQuantity}
                />
              }
            />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Routes>
          </Suspense>
        </main>

        <Footer />
        <BackToTop />
        <AdPopup />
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
