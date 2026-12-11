import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct, uploadImage, uploadProductsCsv } from "../lib/api";
import { parseCsv } from "../lib/csv";
import AdminHeader from "../components/AdminHeader";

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
      const data = await fetchProducts({ page: 1, limit: 100 });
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
      alert("Upload error: " + err.message);
      return null;
    } finally { setUploading(false); }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, mainImage: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleThumbnailChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) { alert("Maximum 5 images"); return; }
    const readers = files.map(file => new Promise(resolve => {
      const reader = new FileReader();
      reader.onloadend = () => resolve({ file, preview: URL.createObjectURL(file), dataUrl: reader.result });
      reader.readAsDataURL(file);
    }));
    Promise.all(readers).then(results => {
      setThumbnailFiles(prev => [...prev, ...results].slice(0, 5));
      results.forEach(r => {
        setFormData(prev => ({ ...prev, thumbnails: [...(prev.thumbnails || []), r.dataUrl] }));
      });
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
    let mainImageUrl = formData.mainImage;
    let thumbnailUrls = [];

    if (mainImageFile && mainImageFile instanceof File) {
      const uploadedUrl = await handleFileUpload(mainImageFile);
      if (!uploadedUrl) { setLoading(false); return; }
      mainImageUrl = uploadedUrl;
    }
    if (!mainImageUrl) { alert("Please select a main image"); setLoading(false); return; }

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
      description: formData.description, mainImage: mainImageUrl, thumbnails: thumbnailUrls,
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

  return (
    <div className="min-h-screen" style={{backgroundColor: '#F4F6FA'}}>
      <AdminHeader userEmail={user.email} />

      <main className="max-w-7xl mx-auto px-4 lg:px-6 section-y">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="lift p-4 sm:p-5 rounded-xl" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg flex items-center justify-center" style={{backgroundColor: 'rgba(14,38,71,0.1)'}}>
                <svg className="w-5 h-5" style={{color: '#0E2647'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <p className="text-base sm:text-xl font-semibold leading-tight" style={{color: '#0E2647'}}>{products.length}</p>
                <p className="text-xs" style={{color: '#4B5563'}}>Total Products</p>
              </div>
            </div>
          </div>
          <div className="lift p-4 sm:p-5 rounded-xl" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg flex items-center justify-center" style={{backgroundColor: 'rgba(5,150,105,0.1)'}}>
                <svg className="w-5 h-5" style={{color: '#059669'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <div>
                <p className="text-base sm:text-xl font-semibold leading-tight" style={{color: '#0E2647'}}>{categories.length}</p>
                <p className="text-xs" style={{color: '#4B5563'}}>Categories</p>
              </div>
            </div>
          </div>
          <div className="lift p-4 sm:p-5 rounded-xl" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg flex items-center justify-center" style={{backgroundColor: 'rgba(245,162,24,0.12)'}}>
                <svg className="w-5 h-5" style={{color: '#B26A00'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-base sm:text-xl font-semibold leading-tight" style={{color: '#0E2647'}}>Rs. {filteredProducts.reduce((sum, p) => sum + p.price, 0).toLocaleString()}</p>
                <p className="text-xs" style={{color: '#4B5563'}}>Total Value</p>
              </div>
            </div>
          </div>
          <div className="lift p-4 sm:p-5 rounded-xl" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-lg flex items-center justify-center" style={{backgroundColor: 'rgba(14,38,71,0.1)'}}>
                <svg className="w-5 h-5" style={{color: '#0E2647'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <div>
                <p className="text-base sm:text-xl font-semibold leading-tight" style={{color: '#0E2647'}}>{filteredProducts.length}</p>
                <p className="text-xs" style={{color: '#4B5563'}}>Showing</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="section-title" style={{color: '#0E2647'}}>Products</h2>
            <p className="text-sm mt-1" style={{color: '#4B5563'}}>{products.length} total products</p>
          </div>
          <button onClick={() => {
            setShowForm(!showForm); setEditingProduct(null);
            setFormData({ name: "", price: "", stock: "", category: "lighting", description: "", mainImage: "", thumbnails: [] });
            setExistingThumbnails([]);
            setMainImageFile(null); setThumbnailFiles([]); setShowNewCategory(false);
          }}
            className={`btn-cta w-full sm:w-auto justify-center flex items-center gap-2 ${showForm ? "bg-brand-blue-light text-muted" : "text-white"}`}
            style={!showForm ? {backgroundColor: '#0E2647'} : {}}>
            {showForm ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Product
              </>
            )}
          </button>

          <label className={`btn-cta w-full sm:w-auto justify-center flex items-center gap-2 cursor-pointer ${csvBusy ? "opacity-50 pointer-events-none" : ""}`}
            style={{backgroundColor: '#F5A218', color: '#08182E'}}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {csvBusy ? "Uploading..." : "Upload CSV"}
            <input type="file" accept=".csv" className="sr-only" onChange={handleCsvUpload} disabled={csvBusy} />
          </label>
        </div>

        {csvStatus && (
          <p className="text-sm rounded-lg px-4 py-3 mb-6"
            style={{backgroundColor: csvStatus.ok ? '#D1FAE5' : '#FEF2F2', color: csvStatus.ok ? '#059669' : '#DC2626'}}>
            {csvStatus.message}
          </p>
        )}

        {/* Form */}
        {showForm && (
          <div className="p-4 sm:p-6 rounded-xl mb-6" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <h3 className="text-lg font-semibold mb-5" style={{color: '#0E2647'}}>{editingProduct ? "Edit Product" : "New Product"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Product Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange}
                    className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                    style={{borderColor: '#DCE3EE'}} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Price (Rs.)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange}
                    className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                    style={{borderColor: '#DCE3EE'}} required />
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} min="0"
                    className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                    style={{borderColor: '#DCE3EE'}} placeholder="0" />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Category</label>
                  {!showNewCategory ? (
                    <div className="flex gap-2">
                      <select name="category" value={formData.category} onChange={handleInputChange}
                        className="flex-1 px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                        style={{borderColor: '#DCE3EE', backgroundColor: '#ffffff'}}>
                        {apiCategories.map(c => (
                          <option key={c.slug || c.name} value={c.slug || c.name}>
                            {c.name.charAt(0).toUpperCase() + c.name.slice(1)}
                          </option>
                        ))}
                      </select>
                      <button type="button" onClick={() => { setShowNewCategory(true); setFormData({ ...formData, category: '' }); }}
                        className="px-3 py-3 text-xs font-semibold rounded-lg border transition-colors hover:bg-wash whitespace-nowrap"
                        style={{borderColor: '#DCE3EE', color: '#0E2647'}}>
                        + New
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input type="text" name="category" value={formData.category} onChange={handleInputChange}
                        placeholder="Enter new category name"
                        className="flex-1 px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                        style={{borderColor: '#DCE3EE'}} required />
                      <button type="button" onClick={() => { setShowNewCategory(false); setFormData({ ...formData, category: apiCategories[0]?.slug || 'lighting' }); }}
                        className="px-3 py-3 text-xs font-semibold rounded-lg border transition-colors hover:bg-wash whitespace-nowrap"
                        style={{borderColor: '#DCE3EE', color: '#4B5563'}}>
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Main Image</label>
                  <input type="file" accept="image/*" onChange={handleMainImageChange}
                    className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-blue-light file:text-ink hover:file:bg-[#DCE3EE]"
                    style={{borderColor: '#DCE3EE'}} />
                  {formData.mainImage && <img src={formData.mainImage} alt="Preview" className="mt-3 w-20 h-20 object-cover rounded-lg" />}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Additional Images (max 5)</label>
                <input type="file" accept="image/*" multiple onChange={handleThumbnailChange}
                  className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-blue-light file:text-ink hover:file:bg-[#DCE3EE]"
                  style={{borderColor: '#DCE3EE'}} />
                {existingThumbnails.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {existingThumbnails.map((url, idx) => (
                      <div key={url} className="relative group">
                        <img src={url} alt="" className="w-16 h-16 object-cover rounded-lg" />
                        <button type="button" onClick={() => setExistingThumbnails(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-error text-white rounded-full flex items-center justify-center text-sm opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">×</button>
                      </div>
                    ))}
                  </div>
                )}
                {thumbnailFiles.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {thumbnailFiles.map((thumb, idx) => (
                      <div key={thumb.preview} className="relative group">
                        <img src={thumb.preview} alt="" className="w-16 h-16 object-cover rounded-lg" />
                        <button type="button" onClick={() => removeThumbnail(idx)}
                          className="absolute -top-2 -right-2 w-6 h-6 bg-error text-white rounded-full flex items-center justify-center text-sm opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3"
                  className="w-full px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
                  style={{borderColor: '#DCE3EE'}} />
              </div>
              <button type="submit" disabled={loading || uploading}
                className="btn-cta w-full sm:w-auto text-white"
                style={{backgroundColor: '#0E2647'}}>
                {loading ? "Saving..." : uploading ? "Uploading..." : editingProduct ? "Update Product" : "Create Product"}
              </button>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <input type="text" placeholder="Search products..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
              style={{borderColor: '#DCE3EE', backgroundColor: '#ffffff'}} />
            <svg className="absolute left-3 top-3.5 w-4 h-4" style={{color: '#8695A5'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-3 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent"
            style={{borderColor: '#DCE3EE', backgroundColor: '#ffffff'}}>
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>

        {/* Products table */}
        {loading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-3 rounded-full animate-spin mx-auto" style={{borderColor: '#DCE3EE', borderTopColor: '#0E2647'}} />
            <p className="text-sm mt-4" style={{color: '#4B5563'}}>Loading products...</p>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{backgroundColor: '#ffffff', border: '1px solid #DCE3EE'}}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{backgroundColor: '#F7F9FC', borderBottom: '1px solid #DCE3EE'}}>
                    <th className="text-left p-2 sm:p-4 text-xs font-semibold tracking-wider uppercase" style={{color: '#4B5563'}}>Product</th>
                    <th className="text-left p-2 sm:p-4 text-xs font-semibold tracking-wider uppercase hidden sm:table-cell" style={{color: '#4B5563'}}>Category</th>
                    <th className="text-left p-2 sm:p-4 text-xs font-semibold tracking-wider uppercase hidden md:table-cell" style={{color: '#4B5563'}}>Stock</th>
                    <th className="text-left p-2 sm:p-4 text-xs font-semibold tracking-wider uppercase" style={{color: '#4B5563'}}>Price</th>
                    <th className="text-right p-2 sm:p-4 text-xs font-semibold tracking-wider uppercase" style={{color: '#4B5563'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);
                    const isOutOfStock = stock === 0;
                    const isLowStock = stock > 0 && stock <= 5;
                    return (
                      <tr key={product.id} className="transition-colors hover:bg-wash" style={{borderBottom: '1px solid #EEF2F8'}}>
                      <td className="p-2 sm:p-4">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                          {product.mainImage && <img src={product.mainImage} alt="" className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 object-cover rounded-lg" />}
                          <span className="font-medium truncate max-w-[96px] sm:max-w-[200px] min-w-0" style={{color: '#0E2647'}}>{product.name}</span>
                        </div>
                      </td>
                      <td className="p-2 sm:p-4 hidden sm:table-cell">
                        <span className="px-3 py-1 text-xs font-medium rounded-full capitalize" style={{backgroundColor: 'rgba(14,38,71,0.1)', color: '#0E2647'}}>{product.category}</span>
                      </td>
                      <td className="p-2 sm:p-4 hidden md:table-cell">
                        {isOutOfStock ? (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full" style={{backgroundColor: '#fef2f2', color: '#DC2626'}}><svg className="w-3 h-3 inline mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>Out of Stock</span>
                        ) : isLowStock ? (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full" style={{backgroundColor: '#FDF1DE', color: '#B26A00'}}><svg className="w-3 h-3 inline mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>Low ({stock})</span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium rounded-full" style={{backgroundColor: '#D1FAE5', color: '#059669'}}>In Stock ({stock})</span>
                        )}
                      </td>
                      <td className="p-2 sm:p-4 font-semibold whitespace-nowrap" style={{color: '#0E2647'}}>Rs. {product.price.toLocaleString()}</td>
                      <td className="p-2 sm:p-4 text-right">
                        <div className="flex items-center justify-end gap-1 sm:gap-2">
                          <a href={`/product/${product.slug}`} target="_blank" rel="noopener noreferrer"
                            className="hidden sm:block p-2 rounded-lg transition-colors hover:bg-brand-blue-light" style={{color: '#0E2647'}} title="View">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </a>
                          <button onClick={() => handleEdit(product)} className="p-1.5 sm:p-2 rounded-lg transition-colors hover:bg-brand-gold-soft" style={{color: '#B26A00'}} title="Edit">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button onClick={() => handleDelete(product.id)} className="p-1.5 sm:p-2 rounded-lg transition-colors hover:bg-error-light" style={{color: '#DC2626'}} title="Delete">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {filteredProducts.length === 0 && (
              <div className="text-center py-8">
                <svg className="w-12 h-12 mx-auto mb-4" style={{color: '#DCE3EE'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="text-sm" style={{color: '#4B5563'}}>
                  {searchQuery || categoryFilter !== "all" ? "No products match your filters." : "No products yet."}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
