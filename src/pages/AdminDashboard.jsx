import { useState, useEffect, useRef } from "react";
import { formatPrice } from "../lib/format";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct, uploadImage, uploadProductsCsv } from "../lib/api";
import { parseCsv } from "../lib/csv";
import { categoryLabel } from "../lib/categoryContent";

const ITEMS_PER_PAGE = 20;
const SEARCH_DEBOUNCE_MS = 350;

const INK = "#0E2647";
const BLUE = "#0E2647";
const MUTED = "#4B5563";
const WASH = "#F7F9FC";
const LIGHT = "#EEF2F8";
const LINE = "#DCE3EE";
const GOLD_DEEP = "#A35F00";

const isCloudinaryUrl = (url) => typeof url === "string" && /^https?:\/\/res\.cloudinary\.com\//.test(url);

const inputClass = "w-full px-3.5 py-2.5 rounded-lg text-[15px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00] focus:border-transparent";
const inputStyle = { borderColor: LINE, backgroundColor: "#ffffff", color: INK };
const fieldLabelClass = "block text-[13px] font-semibold mb-1.5";

function stockFor(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length > 1) return variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
  return Number(product.stock || 0);
}

function StockBadge({ product }) {
  const stock = stockFor(product);
  if (stock <= 0) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md whitespace-nowrap" style={{ backgroundColor: "#FEE2E2", color: "#B91C1C" }}>
        Out of stock
      </span>
    );
  }
  if (stock <= 5) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md whitespace-nowrap" style={{ backgroundColor: "#FDF1DE", color: GOLD_DEEP }}>
        Low · {stock}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md whitespace-nowrap" style={{ backgroundColor: "#DCFCE7", color: "#166534" }}>
      In stock · {stock}
    </span>
  );
}

function ProductMeta({ product }) {
  const isFamily = Array.isArray(product.variants) && product.variants.length > 1;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]" style={{ color: MUTED }}>
      {product.sku && <span className="tabular-nums">SKU {product.sku}</span>}
      {product.sku && <span aria-hidden="true">·</span>}
      <span>{categoryLabel(product.category)}</span>
      {isFamily && <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: "#FDF1DE", color: GOLD_DEEP }}>{product.variants.length} options</span>}
      {Boolean(product.isVariantChild) && <span className="px-1.5 py-0.5 rounded" style={{ backgroundColor: LIGHT, color: MUTED }}>variant</span>}
    </div>
  );
}

function ProductThumb({ product, size = "md" }) {
  const dims = size === "sm" ? "w-12 h-12" : "w-12 h-12 sm:w-14 sm:h-14";
  return (
    <span className={`${dims} shrink-0 rounded-lg overflow-hidden p-1 flex items-center justify-center`} style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}>
      {product.mainImage ? (
        <img src={product.mainImage} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
      ) : (
        <svg aria-hidden="true" className="w-5 h-5" style={{ color: "#9AA7B6" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )}
    </span>
  );
}

function ImagePickers({ onMain, onMore, uploading, variant = "main" }) {
  const btnClass = "press inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold cursor-pointer";
  return (
    <div className="flex flex-wrap gap-2">
      <label className={`${btnClass} sm:hidden`} style={{ backgroundColor: BLUE, color: "#ffffff", opacity: uploading ? 0.6 : 1 }}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <path d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Take photo
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={variant === "main" ? onMain : onMore} disabled={uploading} />
      </label>
      <label className={btnClass} style={{ backgroundColor: LIGHT, color: INK, opacity: uploading ? 0.6 : 1 }}>
        {variant === "main" ? "Choose photo" : "Add photos"}
        <input type="file" accept="image/*" multiple={variant !== "main"} className="sr-only" onChange={variant === "main" ? onMain : onMore} disabled={uploading} />
      </label>
    </div>
  );
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [apiCategories, setApiCategories] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [csvBusy, setCsvBusy] = useState(false);
  const [csvStatus, setCsvStatus] = useState(null);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    name: "", sku: "", price: "", stock: "", category: "lighting", description: "", mainImage: "", thumbnails: [],
  });
  const [mainImageFile, setMainImageFile] = useState(null);
  const [thumbnailFiles, setThumbnailFiles] = useState([]);
  const [existingThumbnails, setExistingThumbnails] = useState([]);
  const [showNewCategory, setShowNewCategory] = useState(false);

  const nameRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    getCurrentUser()
      .then((userData) => {
        if (userData.error || !userData._id) { navigate("/admin/login"); return; }
        setUser(userData);
      })
      .catch(() => navigate("/admin/login"));
  }, [navigate]);

  useEffect(() => {
    fetchCategories()
      .then((data) => { if (Array.isArray(data)) setApiCategories(data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    setLoading(true);
    setLoadError("");
    const params = { admin: true, page, limit: ITEMS_PER_PAGE };
    if (searchQuery) params.search = searchQuery;
    if (categoryFilter !== "all") params.category = categoryFilter;
    if (sortBy !== "latest") params.sort = sortBy;
    fetchProducts(params)
      .then((data) => {
        if (!alive) return;
        setProducts((data.products || []).map((p) => ({ ...p, id: p._id })));
        setTotal(Number(data.total || 0));
        setTotalPages(Math.max(1, Number(data.totalPages || 1)));
        if (data.summary) setSummary(data.summary);
        if (page > 1 && page > Number(data.totalPages || 1)) setPage(Math.max(1, Number(data.totalPages || 1)));
      })
      .catch((err) => {
        if (!alive) return;
        setLoadError(err.message || "Could not load products.");
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [user, page, searchQuery, categoryFilter, sortBy, reloadKey]);

  useEffect(() => {
    const id = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!showForm) return undefined;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape" && !saving && !uploading) closeForm(); };
    document.addEventListener("keydown", onKey);
    const id = setTimeout(() => nameRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm, saving, uploading]);

  const reload = () => setReloadKey((k) => k + 1);
  const showToast = (kind, message) => setToast({ kind, message });

  const closeForm = () => {
    setShowForm(false);
    setEditingProduct(null);
    setShowNewCategory(false);
    setMainImageFile(null);
    setThumbnailFiles([]);
    setExistingThumbnails([]);
    setFormData({ name: "", sku: "", price: "", stock: "", category: apiCategories[0]?.slug || "lighting", description: "", mainImage: "", thumbnails: [] });
  };

  const openNewForm = () => {
    setEditingProduct(null);
    setShowNewCategory(false);
    setMainImageFile(null);
    setThumbnailFiles([]);
    setExistingThumbnails([]);
    setFormData({ name: "", sku: "", price: "", stock: "", category: apiCategories[0]?.slug || "lighting", description: "", mainImage: "", thumbnails: [] });
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (file) => {
    if (!file) return null;
    setUploading(true);
    try {
      const result = await uploadImage(file);
      return result.url;
    } catch (err) {
      showToast("error", "Photo upload failed. " + (err.message || "Try again."));
      return null;
    } finally { setUploading(false); }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      setFormData((prev) => ({ ...prev, mainImage: URL.createObjectURL(file) }));
    }
  };

  const handleThumbnailChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) { showToast("error", "You can add up to 5 photos."); return; }
    const readers = files.map((file) => Promise.resolve({ file, preview: URL.createObjectURL(file) }));
    Promise.all(readers).then((results) => {
      setThumbnailFiles((prev) => [...prev, ...results].slice(0, 5));
    });
  };

  const removeThumbnail = (index) => {
    setThumbnailFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || uploading) return;
    setSaving(true);
    let mainImageUrl = isCloudinaryUrl(formData.mainImage) ? formData.mainImage : "";
    if (mainImageFile && mainImageFile instanceof File) {
      const uploadedUrl = await handleFileUpload(mainImageFile);
      if (!uploadedUrl) { setSaving(false); return; }
      mainImageUrl = uploadedUrl;
    }
    if (!mainImageUrl) {
      showToast("error", "Add a main photo before saving.");
      setSaving(false);
      return;
    }

    const newThumbUrls = [];
    for (const thumb of thumbnailFiles) {
      if (thumb.file && thumb.file instanceof File) {
        const url = await handleFileUpload(thumb.file);
        if (url) newThumbUrls.push(url);
      }
    }
    const stockValue = parseInt(formData.stock, 10) || 0;
    const productData = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      price: parseInt(formData.price, 10),
      stock: stockValue,
      category: formData.category,
      description: formData.description,
      mainImage: mainImageUrl,
      thumbnails: [...existingThumbnails, ...newThumbUrls].filter(isCloudinaryUrl),
    };

    try {
      if (editingProduct) {
        const result = await updateProduct(editingProduct.id, productData);
        if (result.error) throw new Error(result.error);
      } else {
        const result = await createProduct(productData);
        if (result.error) throw new Error(result.error);
      }
      closeForm();
      showToast("success", editingProduct ? "Product updated." : "Product created.");
      if (!editingProduct) { setPage(1); }
      reload();
    } catch (err) {
      showToast("error", err.message || "Could not save the product.");
    } finally { setSaving(false); }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setCsvBusy(true);
    setCsvStatus(null);
    try {
      const { rows, errors } = parseCsv(await file.text());
      if (errors.length) {
        setCsvStatus({ ok: false, message: errors.slice(0, 3).join(" ") + (errors.length > 3 ? ` and ${errors.length - 3} more.` : "") });
        return;
      }
      if (!rows.length) {
        setCsvStatus({ ok: false, message: "The file has no valid product rows." });
        return;
      }
      const result = await uploadProductsCsv(file);
      if (result.error) { setCsvStatus({ ok: false, message: result.error }); return; }
      setCsvStatus({
        ok: true,
        message: `Added ${result.created} product${result.created === 1 ? "" : "s"}` +
          (result.failed ? `, ${result.failed} failed. ${(result.errors || []).slice(0, 2).join("; ")}` : "."),
      });
      setPage(1);
      reload();
    } catch (err) {
      setCsvStatus({ ok: false, message: err.message || "Could not read the CSV file." });
    } finally { setCsvBusy(false); }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    const thumbs = Array.isArray(product.thumbnails) ? product.thumbnails : [];
    setFormData({
      name: product.name,
      sku: product.sku || "",
      price: product.price != null ? String(product.price) : "",
      stock: product.stock != null ? String(product.stock) : "",
      category: product.category || apiCategories[0]?.slug || "lighting",
      description: product.description || "",
      mainImage: product.mainImage || "",
      thumbnails: [],
    });
    setExistingThumbnails(thumbs);
    setMainImageFile(null);
    setThumbnailFiles([]);
    setShowNewCategory(false);
    setShowForm(true);
  };

  const handleDelete = async (product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      const result = await deleteProduct(product.id);
      if (result.error) throw new Error(result.error);
      showToast("success", "Product deleted.");
      reload();
    } catch (err) {
      showToast("error", "Could not delete the product. " + (err.message || ""));
    }
  };

  if (!user) return null;

  const categories = apiCategories.length
    ? apiCategories
    : [
        { slug: "lighting", name: "lighting" },
        { slug: "switches", name: "switches" },
        { slug: "wiring", name: "wiring" },
        { slug: "fans", name: "fans" },
        { slug: "appliances", name: "appliances" },
        { slug: "accessories", name: "accessories" },
      ];

  const rangeStart = total === 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = Math.min(page * ITEMS_PER_PAGE, total);
  const pageNumbers = (() => {
    const count = Math.min(5, totalPages);
    return Array.from({ length: count }, (_, i) => {
      if (totalPages <= 5) return i + 1;
      if (page <= 3) return i + 1;
      if (page >= totalPages - 2) return totalPages - 4 + i;
      return page - 2 + i;
    });
  })();

  const hasFilters = Boolean(searchQuery) || categoryFilter !== "all";

  return (
    <div>
      {/* Page head */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-[28px] sm:text-[32px] font-bold" style={{ color: INK }}>Products</h1>
          <p className="text-[14px] mt-1" style={{ color: MUTED }}>
            {summary ? (
              <>
                {summary.total} products
                {summary.outOfStock > 0 && <> · <span style={{ color: "#B91C1C", fontWeight: 600 }}>{summary.outOfStock} out of stock</span></>}
                {summary.lowStock > 0 && <> · <span style={{ color: GOLD_DEEP, fontWeight: 600 }}>{summary.lowStock} low stock</span></>}
              </>
            ) : "Products in the shop catalogue."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={openNewForm}
            className="press inline-flex items-center justify-center gap-2 px-5 min-h-11 rounded-lg text-[14px] font-semibold w-full sm:w-auto"
            style={{ backgroundColor: BLUE, color: "#ffffff" }}
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round">
              <path d="M12 4v16m8-8H4" />
            </svg>
            Add product
          </button>
          <label
            className={`press inline-flex items-center justify-center gap-2 px-5 min-h-11 rounded-lg text-[14px] font-semibold cursor-pointer w-full sm:w-auto ${csvBusy ? "opacity-50 pointer-events-none" : ""}`}
            style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {csvBusy ? "Uploading…" : "Import CSV"}
            <input type="file" accept=".csv" className="sr-only" onChange={handleCsvUpload} disabled={csvBusy} />
          </label>
        </div>
      </div>

      {csvStatus && (
        <p role="status" aria-live="polite"
          className="text-[14px] font-medium rounded-lg px-4 py-3 mb-4"
          style={{
            backgroundColor: csvStatus.ok ? "#ECFDF5" : "#FEF2F2",
            border: `1px solid ${csvStatus.ok ? "#A7F3D0" : "#FECACA"}`,
            color: csvStatus.ok ? "#065F46" : "#991B1B",
          }}>
          {csvStatus.message}
        </p>
      )}

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-2.5 mb-4">
        <div className="relative flex-1 max-w-lg">
          <svg aria-hidden="true" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: MUTED }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="admin-product-search"
            aria-label="Search products"
            name="admin-search"
            autoComplete="off"
            spellCheck={false}
            inputMode="search"
            type="search"
            placeholder="Search by name, SKU or description"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full min-h-11 pl-10 pr-10 py-2.5 rounded-lg text-[15px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00] focus:border-transparent"
            style={inputStyle}
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => { setSearchInput(""); setSearchQuery(""); setPage(1); }}
              className="step press absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-md flex items-center justify-center"
              style={{ color: MUTED }}
            >
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round">
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <label htmlFor="admin-category-filter" className="sr-only">Filter by category</label>
        <select
          id="admin-category-filter"
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          className="min-h-11 px-3.5 rounded-lg text-[14px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00]"
          style={inputStyle}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.slug || c.name} value={c.slug || c.name}>{categoryLabel(c.slug || c.name)}</option>
          ))}
        </select>

        <label htmlFor="admin-sort" className="sr-only">Sort products</label>
        <select
          id="admin-sort"
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
          className="min-h-11 px-3.5 rounded-lg text-[14px] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B26A00]"
          style={inputStyle}
        >
          <option value="latest">Newest first</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      {loadError && (
        <p role="alert" className="text-[14px] rounded-lg px-4 py-3 mb-4" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B" }}>
          {loadError}
        </p>
      )}

      {/* Products */}
      {loading ? (
        <div aria-busy="true" aria-label="Loading products">
          <ul className="rounded-xl bg-white overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3.5" style={{ borderTop: i ? `1px solid ${LINE}` : "none" }}>
                <div className="skeleton w-12 h-12 rounded-lg" />
                <div className="flex-1">
                  <div className="skeleton h-4 w-56 max-w-full rounded mb-2" />
                  <div className="skeleton h-3 w-32 rounded" />
                </div>
                <div className="skeleton h-5 w-20 rounded hidden sm:block" />
                <div className="skeleton h-9 w-20 rounded-lg hidden sm:block" />
              </li>
            ))}
          </ul>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl bg-white text-center px-6 py-12" style={{ border: `1px solid ${LINE}` }}>
          <div className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: WASH, color: MUTED }}>
            <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h2 className="font-display text-[20px] font-semibold" style={{ color: INK }}>
            {hasFilters ? "No products match these filters" : "No products yet"}
          </h2>
          <p className="text-[14px] mt-1.5" style={{ color: MUTED }}>
            {hasFilters ? "Try a different search or category." : "Add your first product to start the catalogue."}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 mt-5">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => { setSearchInput(""); setSearchQuery(""); setCategoryFilter("all"); setPage(1); }}
                className="press inline-flex items-center justify-center px-5 min-h-10 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: BLUE, color: "#ffffff" }}
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openNewForm}
                className="press inline-flex items-center justify-center px-5 min-h-10 rounded-lg text-[14px] font-semibold"
                style={{ backgroundColor: BLUE, color: "#ffffff" }}
              >
                Add product
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="lg:hidden flex flex-col gap-3">
            {products.map((product) => (
              <article key={product.id} className="rounded-xl bg-white p-3.5" style={{ border: `1px solid ${LINE}` }}>
                <div className="flex items-start gap-3">
                  <ProductThumb product={product} size="sm" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[15px] font-semibold leading-snug line-clamp-2" style={{ color: INK }}>{product.name}</h3>
                    <div className="mt-0.5"><ProductMeta product={product} /></div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
                      <span className="font-display text-[16px] font-semibold tabular-nums" style={{ color: INK }}>Rs. {formatPrice(product.price)}</span>
                      <StockBadge product={product} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => handleEdit(product)}
                    className="press inline-flex items-center justify-center flex-1 min-h-10 rounded-lg text-[14px] font-semibold"
                    style={{ backgroundColor: BLUE, color: "#ffffff" }}
                  >
                    Edit
                  </button>
                  <a
                    href={`/product/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${product.name} on the store`}
                    className="press w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ border: `1px solid ${LINE}`, color: INK }}
                  >
                    <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    aria-label={`Delete ${product.name}`}
                    className="press w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ border: `1px solid ${LINE}`, color: "#B91C1C" }}
                  >
                    <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden lg:block rounded-xl bg-white overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
            <table className="w-full text-[14px]">
              <thead>
                <tr style={{ backgroundColor: WASH, borderBottom: `1px solid ${LINE}` }}>
                  <th scope="col" className="text-left px-4 py-3 text-[12px] font-semibold" style={{ color: MUTED }}>Product</th>
                  <th scope="col" className="text-left px-4 py-3 text-[12px] font-semibold w-[130px]" style={{ color: MUTED }}>Category</th>
                  <th scope="col" className="text-left px-4 py-3 text-[12px] font-semibold w-[120px]" style={{ color: MUTED }}>Stock</th>
                  <th scope="col" className="text-left px-4 py-3 text-[12px] font-semibold w-[110px]" style={{ color: MUTED }}>Price</th>
                  <th scope="col" className="text-right px-4 py-3 text-[12px] font-semibold w-[170px]" style={{ color: MUTED }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-[#F7F9FC]" style={{ borderBottom: `1px solid ${LINE}` }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ProductThumb product={product} />
                        <div className="min-w-0">
                          <p className="font-display text-[15px] font-semibold leading-snug line-clamp-2" style={{ color: INK }}>{product.name}</p>
                          <div className="mt-0.5"><ProductMeta product={product} /></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: LIGHT, color: INK }}>
                        {categoryLabel(product.category)}
                      </span>
                    </td>
                    <td className="px-4 py-3"><StockBadge product={product} /></td>
                    <td className="px-4 py-3 font-display font-semibold tabular-nums whitespace-nowrap" style={{ color: INK }}>
                      Rs. {formatPrice(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${product.name} on the store`}
                          className="press w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ color: MUTED }}
                        >
                          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="press inline-flex items-center justify-center px-3.5 min-h-10 rounded-lg text-[13px] font-semibold"
                          style={{ backgroundColor: LIGHT, color: INK }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          className="press w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ color: "#B91C1C" }}
                        >
                          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav aria-label="Product pages" className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
            <p className="text-[13px]" style={{ color: MUTED }} role="status" aria-live="polite">
              Showing {rangeStart}–{rangeEnd} of {total}
            </p>
            {totalPages > 1 && (
              <div className="flex flex-wrap justify-center items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label="Previous page"
                  className="step press w-10 h-10 flex items-center justify-center rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK }}
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round">
                    <path d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                {pageNumbers.map((pageNum) => {
                  const active = page === pageNum;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-label={`Page ${pageNum}`}
                      aria-current={active ? "page" : undefined}
                      className="step press w-10 h-10 flex items-center justify-center text-[14px] font-semibold rounded-lg"
                      style={active
                        ? { backgroundColor: BLUE, color: "#ffffff", border: `1px solid ${BLUE}` }
                        : { border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: MUTED }}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label="Next page"
                  className="step press w-10 h-10 flex items-center justify-center rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK }}
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round">
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </nav>
        </>
      )}

      {/* Add / edit product panel */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <button
            type="button"
            aria-label="Close product form"
            onClick={() => { if (!saving && !uploading) closeForm(); }}
            className="absolute inset-0"
            style={{ backgroundColor: "rgba(8,24,46,0.45)" }}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            className="relative w-full sm:max-w-xl bg-white h-full flex flex-col shadow-2xl"
          >
            <form onSubmit={handleSubmit} className="flex flex-col h-full">
              <header className="flex items-center justify-between gap-3 px-5 py-4 shrink-0" style={{ borderBottom: `1px solid ${LINE}` }}>
                <h2 id="product-form-title" className="font-display text-[20px] font-semibold" style={{ color: INK }}>
                  {editingProduct ? "Edit product" : "New product"}
                </h2>
                <button
                  type="button"
                  onClick={() => { if (!saving && !uploading) closeForm(); }}
                  aria-label="Close"
                  className="press w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: LIGHT, color: INK }}
                >
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8} strokeLinecap="round">
                    <path d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </header>

              <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-6">
                <section className="flex flex-col gap-4">
                  <h3 className="text-[13px] font-semibold" style={{ color: MUTED }}>Product details</h3>
                  <div>
                    <label htmlFor="pd-name" className={fieldLabelClass} style={{ color: INK }}>Name</label>
                    <input ref={nameRef} id="pd-name" autoComplete="off" type="text" name="name" value={formData.name} onChange={handleInputChange}
                      className={inputClass} style={inputStyle} required />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pd-sku" className={fieldLabelClass} style={{ color: INK }}>SKU <span style={{ fontWeight: 400, color: MUTED }}>(optional)</span></label>
                      <input id="pd-sku" autoComplete="off" type="text" name="sku" value={formData.sku} onChange={handleInputChange}
                        className={inputClass} style={inputStyle} />
                    </div>
                    <div>
                      <label htmlFor="pd-category" className={fieldLabelClass} style={{ color: INK }}>Category</label>
                      {!showNewCategory ? (
                        <div className="flex gap-2">
                          <select id="pd-category" name="category" value={formData.category} onChange={handleInputChange}
                            className={`${inputClass} flex-1`} style={inputStyle}>
                            {categories.map((c) => (
                              <option key={c.slug || c.name} value={c.slug || c.name}>{categoryLabel(c.slug || c.name)}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => { setShowNewCategory(true); setFormData((prev) => ({ ...prev, category: "" })); }}
                            className="press inline-flex items-center px-3 min-h-11 rounded-lg text-[13px] font-semibold whitespace-nowrap"
                            style={{ border: `1px solid ${LINE}`, color: INK }}
                          >
                            New
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input id="pd-category" type="text" name="category" value={formData.category} onChange={handleInputChange}
                            placeholder="New category name" className={`${inputClass} flex-1`} style={inputStyle} required />
                          <button
                            type="button"
                            onClick={() => { setShowNewCategory(false); setFormData((prev) => ({ ...prev, category: apiCategories[0]?.slug || "lighting" })); }}
                            className="press inline-flex items-center px-3 min-h-11 rounded-lg text-[13px] font-semibold whitespace-nowrap"
                            style={{ border: `1px solid ${LINE}`, color: MUTED }}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <section className="flex flex-col gap-4">
                  <h3 className="text-[13px] font-semibold" style={{ color: MUTED }}>Price and stock</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pd-price" className={fieldLabelClass} style={{ color: INK }}>Price (Rs.)</label>
                      <input id="pd-price" inputMode="numeric" type="number" name="price" min="0" value={formData.price} onChange={handleInputChange}
                        className={inputClass} style={inputStyle} required />
                    </div>
                    <div>
                      <label htmlFor="pd-stock" className={fieldLabelClass} style={{ color: INK }}>Stock</label>
                      <input id="pd-stock" inputMode="numeric" type="number" name="stock" min="0" value={formData.stock} onChange={handleInputChange}
                        className={inputClass} style={inputStyle} placeholder="0" />
                    </div>
                  </div>
                </section>

                <section className="flex flex-col gap-4">
                  <h3 className="text-[13px] font-semibold" style={{ color: MUTED }}>Photos</h3>
                  <div>
                    <p className={fieldLabelClass} style={{ color: INK }}>Main photo</p>
                    <ImagePickers variant="main" onMain={handleMainImageChange} onMore={handleThumbnailChange} uploading={uploading} />
                    {formData.mainImage && (
                      <div className="mt-3 flex items-center gap-3">
                        <img src={formData.mainImage} alt="Main photo preview" loading="lazy" decoding="async" className="w-20 h-20 object-contain rounded-lg p-1" style={{ border: `1px solid ${LINE}`, backgroundColor: WASH }} />
                        <button
                          type="button"
                          onClick={() => { setMainImageFile(null); setFormData((prev) => ({ ...prev, mainImage: "" })); }}
                          className="press inline-flex items-center min-h-9 px-2.5 rounded-lg text-[13px] font-semibold"
                          style={{ color: "#B91C1C" }}
                        >
                          Remove photo
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className={fieldLabelClass} style={{ color: INK }}>Extra photos <span style={{ fontWeight: 400, color: MUTED }}>(up to 5)</span></p>
                    <ImagePickers variant="extra" onMain={handleMainImageChange} onMore={handleThumbnailChange} uploading={uploading} />
                    {(existingThumbnails.length > 0 || thumbnailFiles.length > 0) && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {existingThumbnails.map((url, idx) => (
                          <div key={url} className="relative">
                            <img src={url} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-contain rounded-lg p-1" style={{ border: `1px solid ${LINE}`, backgroundColor: WASH }} />
                            <button type="button" onClick={() => setExistingThumbnails((prev) => prev.filter((_, i) => i !== idx))} aria-label="Remove photo"
                              className="absolute -top-1.5 -right-1.5 w-6 h-6 text-white rounded-full flex items-center justify-center text-[13px]"
                              style={{ backgroundColor: "#B91C1C", border: "2px solid #ffffff" }}>×</button>
                          </div>
                        ))}
                        {thumbnailFiles.map((thumb, idx) => (
                          <div key={thumb.preview} className="relative">
                            <img src={thumb.preview} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-contain rounded-lg p-1" style={{ border: `1px solid ${LINE}`, backgroundColor: WASH }} />
                            <button type="button" onClick={() => removeThumbnail(idx)} aria-label="Remove photo"
                              className="absolute -top-1.5 -right-1.5 w-6 h-6 text-white rounded-full flex items-center justify-center text-[13px]"
                              style={{ backgroundColor: "#B91C1C", border: "2px solid #ffffff" }}>×</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                <section className="flex flex-col gap-4">
                  <h3 className="text-[13px] font-semibold" style={{ color: MUTED }}>Description</h3>
                  <div>
                    <label htmlFor="pd-desc" className={fieldLabelClass} style={{ color: INK }}>Description</label>
                    <textarea id="pd-desc" name="description" value={formData.description} onChange={handleInputChange} rows="5"
                      className={inputClass} style={inputStyle} />
                  </div>
                </section>
              </div>

              <footer className="px-5 py-4 shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5" style={{ borderTop: `1px solid ${LINE}` }}>
                <button
                  type="button"
                  onClick={() => { if (!saving && !uploading) closeForm(); }}
                  className="press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold"
                  style={{ border: `1px solid ${LINE}`, color: INK }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="press inline-flex items-center justify-center px-5 min-h-11 rounded-lg text-[14px] font-semibold disabled:opacity-60"
                  style={{ backgroundColor: BLUE, color: "#ffffff" }}
                >
                  {uploading ? "Uploading photo…" : saving ? "Saving…" : editingProduct ? "Save changes" : "Create product"}
                </button>
              </footer>
            </form>
          </aside>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-3 rounded-lg text-[14px] font-semibold shadow-lg max-w-[calc(100vw-2rem)]"
          style={{
            backgroundColor: toast.kind === "error" ? "#FEF2F2" : "#ECFDF5",
            border: `1px solid ${toast.kind === "error" ? "#FECACA" : "#A7F3D0"}`,
            color: toast.kind === "error" ? "#991B1B" : "#065F46",
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
