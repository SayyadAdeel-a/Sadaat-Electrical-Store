import { useState, useEffect, useCallback } from "react";
import { formatPrice } from "../lib/format";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct, uploadImage, uploadProductsCsv } from "../lib/api";
import { parseCsv } from "../lib/csv";

// Only Cloudinary links may be saved. Anything else (a preview, a typed link)
// is dropped so image data never lands in Turso.
const isCloudinaryUrl = (url) => typeof url === "string" && /^https?:\/\/res\.cloudinary\.com\//.test(url);

// Camera button (mobile) + gallery picker. capture="environment" opens the
// phone camera directly, so the owner can take a live photo of the product.
function ImagePickers({ onMain, onMore, uploading, variant = "main" }) {
  const btnClass =
    "press inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-lg text-[14px] font-semibold cursor-pointer hover:brightness-110";
  const camIcon = (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
  return (
    <div className="flex flex-wrap gap-2">
      <label
        className={`${btnClass} sm:hidden`}
        style={{ backgroundColor: "#0E2647", color: "#ffffff", opacity: uploading ? 0.6 : 1 }}
      >
        {camIcon} Open Camera
        <input type="file" accept="image/*" capture="environment" className="sr-only"
          onChange={variant === "main" ? onMain : onMore} disabled={uploading} />
      </label>
      <label
        className={`${btnClass} bg-[#EEF2F8] text-[#0E2647]`}
        style={{ opacity: uploading ? 0.6 : 1 }}
      >
        {variant === "main" ? "Choose from gallery" : "Add photos"}
        <input type="file" accept="image/*" multiple={variant !== "main"}
          className="sr-only" onChange={variant === "main" ? onMain : onMore} disabled={uploading} />
      </label>
    </div>
  );
}

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [csvStatus, setCsvStatus] = useState(null);
  const [csvBusy, setCsvBusy] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [apiCategories, setApiCategories] = useState([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "", price: "", stock: "", category: "lighting", description: "", mainImage: "", thumbnails: [],
  });
  const [mainImageFile, setMainImageFile] = useState(null);
  const [thumbnailFiles, setThumbnailFiles] = useState([]);
  const [existingThumbnails, setExistingThumbnails] = useState([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchProducts({ admin: true, page: 1, limit: 100 });
      const items = Array.isArray(data) ? data : (data?.products || []);
      setProducts(items.map(p => ({ ...p, id: p._id })));
    } catch (err) { console.error("Error:", err); }
    setLoading(false);
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await fetchCategories();
      if (Array.isArray(data)) setApiCategories(data);
    } catch { /* ignore: categories stay empty on failure */ }
  }, []);

  const checkUser = useCallback(async () => {
    try {
      const userData = await getCurrentUser();
      if (userData.error || !userData._id) { navigate("/admin/login"); return; }
      setUser(userData);
      await loadProducts();
      await loadCategories();
    } catch { navigate("/admin/login"); }
  }, [navigate, loadProducts, loadCategories]);

  useEffect(() => { checkUser(); }, [checkUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileUpload = async (file) => {
    if (!file) return null;
    setUploading(true);
    try {
      const result = await uploadImage(file);
      return result.url;
    } catch (err) {
      alert("Upload failed. " + err.message);
      return null;
    } finally { setUploading(false); }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      // Preview only. The real save goes to Cloudinary on submit, never into the database.
      setFormData({ ...formData, mainImage: URL.createObjectURL(file) });
    }
  };

  const handleThumbnailChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) { alert("You can add up to 5 images."); return; }
    const readers = files.map(file => new Promise(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve({ file, preview: URL.createObjectURL(file), dataUrl: reader.result });
      reader.readAsDataURL(file);
    }));
    Promise.all(readers).then(results => {
      setThumbnailFiles(prev => [...prev, ...results].slice(0, 5));
      // Do not store data URLs in form state. Files upload to Cloudinary on submit.
    });
  };

  const removeThumbnail = (index) => {
    setThumbnailFiles(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      thumbnails: (prev.thumbnails || []).filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let mainImageUrl = isCloudinaryUrl(formData.mainImage) ? formData.mainImage : "";
    let thumbnailUrls = [];

    if (mainImageFile && mainImageFile instanceof File) {
      const uploadedUrl = await handleFileUpload(mainImageFile);
      if (!uploadedUrl) { setLoading(false); return; }
      mainImageUrl = uploadedUrl;
    }
    if (!mainImageUrl) { alert("Add a main photo first."); setLoading(false); return; }

    for (const thumb of thumbnailFiles) {
      if (thumb.file && thumb.file instanceof File) {
        const url = await handleFileUpload(thumb.file);
        if (url) thumbnailUrls.push(url);
      }
    }
    thumbnailUrls = [...existingThumbnails, ...thumbnailUrls];

    const stockValue = parseInt(formData.stock) || 0;
    const productData = {
      name: formData.name, price: parseInt(formData.price), stock: stockValue, category: formData.category,
      description: formData.description, mainImage: mainImageUrl, thumbnails: thumbnailUrls.filter(isCloudinaryUrl),
    };

    try {
      if (editingProduct) {
        const result = await updateProduct(editingProduct.id, productData);
        if (result.error) throw new Error(result.error);
      } else {
        const result = await createProduct(productData);
        if (result.error) throw new Error(result.error);
      }
      setFormData({ name: "", price: "", stock: "", category: apiCategories[0]?.slug || "lighting", description: "", mainImage: "", thumbnails: [] });
      setExistingThumbnails([]);
      setMainImageFile(null); setThumbnailFiles([]); setShowForm(false); setEditingProduct(null); setShowNewCategory(false);
      await loadProducts();
    } catch (err) { alert("Error: " + err.message); }
    finally { setLoading(false); }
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
          (result.failed ? `, ${result.failed} failed.`+ " " + (result.errors || []).slice(0, 2).join("; ") : "."),
      });
      await loadProducts();
    } catch (err) {
      setCsvStatus({ ok: false, message: err.message });
    } finally { setCsvBusy(false); }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    const thumbs = Array.isArray(product.thumbnails) ? product.thumbnails : [];
    setFormData({
      name: product.name, price: product.price.toString(), stock: product.stock?.toString() || "", category: product.category,
      description: product.description || "", mainImage: product.mainImage || "",
      thumbnails: [],
    });
    setExistingThumbnails(thumbs);
    setMainImageFile(null); setThumbnailFiles([]); setShowForm(true); setShowNewCategory(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      const result = await deleteProduct(id);
      if (result.error) alert("Error: " + result.error);
      else await loadProducts();
    } catch (err) { alert("Error: " + err.message); }
  };

  const filteredProducts = products.filter(p => {
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const categories = [...new Set(products.map(p => p.category))];

  if (!user) return null;

  const BLUE = "#0E2647";
  const INK = "#0E2647";
  const MUTED = "#4B5563";
  const WASH = "#F7F9FC";
  const LINE = "#DCE3EE";
  const LIGHT = "#EEF2F8";
  const GOLD = "#F5A218";
  const GOLD_DEEP = "#B26A00";
  const NAVY = "#08182E";
  const SOFT = "0 4px 20px -2px rgba(14, 38, 71, 0.08)";

  const inputClass =
    "w-full px-4 py-2.5 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent";
  const inputStyle = { border: `1px solid ${LINE}`, backgroundColor: WASH, color: INK };
  const selectStyle = { border: `1px solid ${LINE}`, backgroundColor: "#ffffff", color: INK };

  const stats = [
    {
      label: "Total Products",
      value: products.length,
      icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
      iconColor: BLUE,
    },
    {
      label: "Categories",
      value: categories.length,
      icon: "M4 6h16M4 10h16M4 14h16M4 18h16",
      iconColor: BLUE,
    },
    {
      label: "Total Value",
      value: `Rs. ${formatPrice(filteredProducts.reduce((sum, p) => sum + p.price, 0))}`,
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      iconColor: GOLD_DEEP,
    },
    {
      label: "Showing",
      value: filteredProducts.length,
      icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z",
      iconColor: BLUE,
    },
  ];

  return (
    <div>
        {/* Page head */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="flex flex-col items-start gap-2">
            <h1 className="section-title" style={{ color: INK }}>Products</h1>
            <p className="text-[14px]" style={{ color: MUTED }}>{products.length} total products</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button
              onClick={() => {
                setShowForm(!showForm); setEditingProduct(null);
                setFormData({ name: "", price: "", stock: "", category: "lighting", description: "", mainImage: "", thumbnails: [] });
                setExistingThumbnails([]);
                setMainImageFile(null); setThumbnailFiles([]); setShowNewCategory(false);
              }}
              className="press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold hover:brightness-110"
              style={showForm
                ? { backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }
                : { backgroundColor: BLUE, color: "#ffffff" }}
            >
              {showForm ? (
                <>
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </>
              ) : (
                <>
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Add Product
                </>
              )}
            </button>

            <label
              className={`press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold cursor-pointer hover:brightness-110 ${csvBusy ? "opacity-50 pointer-events-none" : ""}`}
              style={{ backgroundColor: GOLD, color: NAVY }}
            >
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              {csvBusy ? "Uploading�" : "Upload CSV"}
              <input type="file" accept=".csv" className="sr-only" onChange={handleCsvUpload} disabled={csvBusy} />
            </label>
          </div>
        </div>

        {csvStatus && (
          <p role="status" aria-live="polite"
            className="text-[14px] font-semibold rounded-xl px-4 py-3 mb-6"
            style={{
              backgroundColor: csvStatus.ok ? "#D1FAE5" : "#FEF2F2",
              border: `1px solid ${csvStatus.ok ? "#A7E8C8" : "#EFC4C4"}`,
              color: csvStatus.ok ? "#059669" : "#DC2626",
            }}
          >
            {csvStatus.message}
          </p>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="lift bg-white rounded-xl p-4 flex flex-col items-start gap-2"
              style={{ border: `1px solid ${LINE}` }}
            >
              <span
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: LIGHT, color: stat.iconColor }}
              >
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path strokeLinecap="round" strokeLinejoin="round" d={stat.icon} />
                </svg>
              </span>
              <p className="font-display text-[18px] sm:text-[20px] tabular-nums leading-tight" style={{ color: INK, fontWeight: 600 }}>
                {stat.value}
              </p>
              <p className="text-[14px]" style={{ color: MUTED }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-xl p-4 sm:p-5 lg:p-6 mb-6" style={{ border: `1px solid ${LINE}` }}>
            <h2 className="font-display text-[18px] mb-5" style={{ color: INK, fontWeight: 600 }}>
              {editingProduct ? "Edit Product" : "New Product"}
            </h2>
            <form onSubmit={handleSubmit} data-mcp-action="dashboard_submit" data-mcp-description="Admin dashboard form" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="pd-name" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Product Name</label>
                  <input id="pd-name" autoComplete="off" type="text" name="name" value={formData.name} onChange={handleInputChange}
                    className={inputClass} style={inputStyle} required />
                </div>
                <div>
                  <label htmlFor="pd-price" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Price (Rs.)</label>
                  <input id="pd-price" inputMode="numeric" type="number" name="price" value={formData.price} onChange={handleInputChange}
                    className={inputClass} style={inputStyle} required />
                </div>
                <div>
                  <label htmlFor="pd-stock" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Stock</label>
                  <input id="pd-stock" inputMode="numeric" type="number" name="stock" value={formData.stock} onChange={handleInputChange} min="0"
                    className={inputClass} style={inputStyle} placeholder="0" />
                </div>
                <div className="md:col-span-3">
                  <label htmlFor="pd-category" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Category</label>
                  {!showNewCategory ? (
                    <div className="flex gap-2">
                      <select id="pd-category" name="category" value={formData.category} onChange={handleInputChange}
                        className={`${inputClass} flex-1`} style={selectStyle}>
                        {apiCategories.map(c => (
                          <option key={c.slug || c.name} value={c.slug || c.name}>
                            {c.name.charAt(0).toUpperCase() + c.name.slice(1)}
                          </option>
                        ))}
                      </select>
                      <button type="button" onClick={() => { setShowNewCategory(true); setFormData({ ...formData, category: '' }); }}
                        className="press inline-flex items-center px-4 min-h-11 rounded-lg text-[14px] font-semibold whitespace-nowrap hover:bg-brand-gold-soft"
                        style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: INK }}>
                        + New
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input id="pd-category" type="text" name="category" value={formData.category} onChange={handleInputChange}
                        placeholder="Enter new category name�"
                        className={`${inputClass} flex-1`} style={inputStyle} required />
                      <button type="button" onClick={() => { setShowNewCategory(false); setFormData({ ...formData, category: apiCategories[0]?.slug || 'lighting' }); }}
                        className="press inline-flex items-center px-4 min-h-11 rounded-lg text-[14px] font-semibold whitespace-nowrap hover:bg-[#EEF2F8]"
                        style={{ backgroundColor: "#ffffff", border: `1px solid ${LINE}`, color: MUTED }}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Main Image</label>
                  <ImagePickers variant="main" onMain={handleMainImageChange} onMore={handleThumbnailChange} uploading={uploading} />
                  {formData.mainImage && <img src={formData.mainImage} alt="Preview" loading="lazy" decoding="async" className="mt-3 w-20 h-20 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />}
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Additional Images (max 5)</label>
                <ImagePickers variant="extra" onMain={handleMainImageChange} onMore={handleThumbnailChange} uploading={uploading} />
                {existingThumbnails.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {existingThumbnails.map((url, idx) => (
                      <div key={url} className="relative group">
                        <img src={url} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />
                        <button type="button" onClick={() => setExistingThumbnails(prev => prev.filter((_, i) => i !== idx))} aria-label="Remove image"
                          className="absolute -top-2 -right-2 w-7 h-7 text-white rounded-full flex items-center justify-center text-sm opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                          style={{ backgroundColor: "#DC2626", border: "2px solid #ffffff" }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
                {thumbnailFiles.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {thumbnailFiles.map((thumb, idx) => (
                      <div key={thumb.preview} className="relative group">
                        <img src={thumb.preview} alt="" loading="lazy" decoding="async" className="w-16 h-16 object-cover rounded-lg" style={{ border: `1px solid ${LINE}` }} />
                        <button type="button" onClick={() => removeThumbnail(idx)} aria-label="Remove image"
                          className="absolute -top-2 -right-2 w-7 h-7 text-white rounded-full flex items-center justify-center text-sm opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity"
                          style={{ backgroundColor: "#DC2626", border: "2px solid #ffffff" }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="pd-desc" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Description</label>
                <textarea id="pd-desc" name="description" value={formData.description} onChange={handleInputChange} rows="3"
                  className={inputClass} style={inputStyle} />
              </div>
              <button type="submit" disabled={loading || uploading}
                className="press w-full sm:w-auto inline-flex items-center justify-center px-6 min-h-12 rounded-lg text-[14px] font-semibold text-white hover:brightness-110"
                style={{ backgroundColor: BLUE }}>
                {loading ? "Saving product�" : uploading ? "Uploading photo�" : editingProduct ? "Update product" : "Create product"}
              </button>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <input aria-label="Search products" name="admin-search" autoComplete="off" spellCheck={false} inputMode="search" type="search" placeholder="Search products�" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent"
              style={inputStyle} />
            <svg aria-hidden="true" className="absolute left-4 top-3.5 w-5 h-5 pointer-events-none" style={{ color: MUTED }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select aria-label="Filter by category" name="admin-category" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent"
            style={selectStyle}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>

        {/* Products table */}
        {loading ? (
          <div className="text-center py-8" role="status" aria-live="polite">
            <div aria-hidden="true" className="w-8 h-8 border-2 rounded-full animate-spin mx-auto" style={{ borderColor: LINE, borderTopColor: BLUE }} />
            <p className="text-[14px] mt-4" style={{ color: MUTED }}>Loading products�</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
            <div className="overflow-x-auto">
              <table className="w-full text-[14px]">
                <thead>
                  <tr style={{ backgroundColor: LIGHT, borderBottom: `1px solid ${LINE}` }}>
                    <th scope="col" className="text-left p-2 sm:p-4 text-[12px] font-semibold" style={{ color: MUTED }}>Product</th>
                    <th scope="col" className="text-left p-2 sm:p-4 text-[12px] font-semibold hidden sm:table-cell" style={{ color: MUTED }}>Category</th>
                    <th scope="col" className="text-left p-2 sm:p-4 text-[12px] font-semibold hidden md:table-cell" style={{ color: MUTED }}>Stock</th>
                    <th scope="col" className="text-left p-2 sm:p-4 text-[12px] font-semibold" style={{ color: MUTED }}>Price</th>
                    <th scope="col" className="text-right p-2 sm:p-4 text-[12px] font-semibold" style={{ color: MUTED }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);
                    const isOutOfStock = stock === 0;
                    const isLowStock = stock > 0 && stock <= 5;
                    return (
                      <tr key={product.id} className="transition-colors hover:bg-[#F7F9FC]" style={{ borderBottom: `1px solid ${LIGHT}` }}>
                        <td className="p-2 sm:p-4">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            {product.mainImage && (
                              <span className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 rounded-lg overflow-hidden p-1" style={{ backgroundColor: WASH, border: `1px solid ${LINE}` }}>
                                <img src={product.mainImage} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
                              </span>
                            )}
                            <span className="font-display font-semibold truncate max-w-[96px] sm:max-w-[200px] min-w-0" style={{ color: INK }}>{product.name}</span>
                            {Boolean(product.isVariantChild) && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded shrink-0" style={{ backgroundColor: "#EEF2F8", color: "#4B5563" }}>
                                variant
                              </span>
                            )}
                            {!product.isVariantChild && Array.isArray(product.variants) && product.variants.length > 1 && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded shrink-0" style={{ backgroundColor: "#FDF1DE", color: "#B26A00" }}>
                                {product.variants.length} options
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-2 sm:p-4 hidden sm:table-cell">
                          <span className="inline-flex items-center px-3 py-1 text-[12px] font-semibold rounded-md capitalize" style={{ backgroundColor: LIGHT, color: INK }}>{product.category}</span>
                        </td>
                        <td className="p-2 sm:p-4 hidden md:table-cell">
                          {isOutOfStock ? (
                            <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: "#DC2626", color: "#ffffff" }}>Out of stock</span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: "#FDF1DE", color: GOLD_DEEP }}>Low ({stock})</span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 text-[12px] font-semibold rounded-md" style={{ backgroundColor: "#D1FAE5", color: "#059669" }}>In stock ({stock})</span>
                          )}
                        </td>
                        <td className="p-2 sm:p-4 font-display font-semibold tabular-nums whitespace-nowrap" style={{ color: INK }}>Rs. {formatPrice(product.price)}</td>
                        <td className="p-2 sm:p-4 text-right">
                          <div className="flex items-center justify-end gap-1 sm:gap-2">
                            <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer"
                              aria-label={`View ${product.name} on store`}
                              className="hidden sm:flex w-11 h-11 rounded-full items-center justify-center hover:bg-[#FDF1DE] transition-colors" style={{ color: INK }} title="View">
                              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </a>
                            <button onClick={() => handleEdit(product)} aria-label="Edit product"
                              className="w-11 h-11 rounded-lg flex items-center justify-center hover:bg-[#FDF1DE] transition-colors" style={{ color: INK }} title="Edit">
                              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button onClick={() => handleDelete(product.id)} aria-label="Delete product"
                              className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#FEF2F2] transition-colors" style={{ color: "#DC2626" }} title="Delete">
                              <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredProducts.length === 0 && (
              <div className="text-center py-8">
                <svg aria-hidden="true" className="w-12 h-12 mx-auto mb-4" style={{ color: "#C9D4E3" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="text-[14px]" style={{ color: MUTED }}>
                  {searchQuery || categoryFilter !== "all" ? "No products match your filters." : "No products yet."}
                </p>
              </div>
            )}
          </div>
        )}
    </div>
  );
}
