import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AdminContext } from "../../Context/AdminContext";
import all_product from "../Assets/all_product";
import { formatUSD } from "../../utils/currency";
import "./Add Product.css";

const AddProduct = () => {
  const { addProduct, categories } = useContext(AdminContext);
  const navigate = useNavigate();

  // Preset sample thumbnails from catalog
  const presetImages = all_product.slice(0, 8).map((p) => ({ id: p.id, img: p.image, name: p.name }));

  const [form, setForm] = useState({
    name: "",
    category: categories[0]?.name || "Women",
    price: "",
    old_price: "",
    stock: "25",
    description: "",
    image: presetImages[0]?.img || "",
  });

  const [imageMode, setImageMode] = useState("preset"); // 'preset', 'url', 'upload'
  const [customUrl, setCustomUrl] = useState("");
  const [successToast, setSuccessToast] = useState(false);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newProd = addProduct({
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      old_price: form.old_price ? Number(form.old_price) : Number(form.price) * 1.25,
      stock: Number(form.stock),
      description: form.description.trim() || `Stylish ${form.category} collection piece for everyday wear.`,
      image: form.image || presetImages[0]?.img,
    });

    setSuccessToast(true);
    setTimeout(() => {
      navigate("/admin/products");
    }, 1200);
  };

  return (
    <div className="admin-add-product-page">
      {successToast && (
        <div className="admin-toast success">
          ✅ Product added successfully! Redirecting to catalog...
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <h2>Add New Product</h2>
          <p>Create and publish a new item into your Shopper store catalog</p>
        </div>
        <Link to="/admin/products" className="btn-back">
          ← Back to Products
        </Link>
      </div>

      <div className="add-product-layout">
        {/* Main Form */}
        <form onSubmit={handleSubmit} className="add-product-form-card">
          <div className="form-section-title">General Information</div>

          <div className="form-group">
            <label htmlFor="name">Product Title *</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="e.g. Vintage Denim Jacket with Sherpa Collar"
              value={form.name}
              onChange={updateField}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={updateField}
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id || cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="stock">Initial Stock Quantity *</label>
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                placeholder="25"
                value={form.stock}
                onChange={updateField}
                required
              />
            </div>
          </div>

          <div className="form-section-title">Pricing Details</div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Selling Price ($) *</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="59.99"
                value={form.price}
                onChange={updateField}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="old_price">Original / Compare Price ($)</label>
              <input
                id="old_price"
                name="old_price"
                type="number"
                min="0"
                step="0.01"
                placeholder="79.99"
                value={form.old_price}
                onChange={updateField}
              />
            </div>
          </div>

          <div className="form-section-title">Product Image</div>

          {/* Image Mode Selector Tabs */}
          <div className="image-mode-tabs">
            <button
              type="button"
              className={`mode-tab ${imageMode === "preset" ? "active" : ""}`}
              onClick={() => setImageMode("preset")}
            >
              Choose from Shopper Presets
            </button>
            <button
              type="button"
              className={`mode-tab ${imageMode === "url" ? "active" : ""}`}
              onClick={() => setImageMode("url")}
            >
              Custom Image URL
            </button>
            <button
              type="button"
              className={`mode-tab ${imageMode === "upload" ? "active" : ""}`}
              onClick={() => setImageMode("upload")}
            >
              Upload Local File
            </button>
          </div>

          {imageMode === "preset" && (
            <div className="preset-images-grid">
              {presetImages.map((preset) => (
                <div
                  key={preset.id}
                  className={`preset-thumb-card ${form.image === preset.img ? "selected" : ""}`}
                  onClick={() => setForm((prev) => ({ ...prev, image: preset.img }))}
                >
                  <img src={preset.img} alt={preset.name} />
                  {form.image === preset.img && <span className="preset-check">✓</span>}
                </div>
              ))}
            </div>
          )}

          {imageMode === "url" && (
            <div className="form-group">
              <label>Image Web URL</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  setForm((prev) => ({ ...prev, image: e.target.value }));
                }}
              />
            </div>
          )}

          {imageMode === "upload" && (
            <div className="form-group">
              <label>Upload Product Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="file-input"
              />
            </div>
          )}

          <div className="form-section-title">Description</div>

          <div className="form-group">
            <label htmlFor="description">Product Details & Specifications</label>
            <textarea
              id="description"
              name="description"
              rows="3"
              placeholder="Comfortable relaxed fit with breathable fabric, perfect for smart casual styling..."
              value={form.description}
              onChange={updateField}
            />
          </div>

          <div className="form-actions">
            <Link to="/admin/products" className="btn-cancel">
              Cancel
            </Link>
            <button type="submit" className="btn-save-product">
              Publish Product
            </button>
          </div>
        </form>

        {/* Live Preview Card */}
        <div className="add-product-preview-card">
          <div className="preview-header">Live Store Preview</div>
          <div className="preview-product-box">
            <div className="preview-image-container">
              {form.image ? (
                <img src={form.image} alt="Preview" className="preview-image" />
              ) : (
                <div className="preview-placeholder">No Image Selected</div>
              )}
              <span className="preview-category-pill">{form.category || "Category"}</span>
            </div>
            <div className="preview-details">
              <h4>{form.name || "Sample Product Title"}</h4>
              <div className="preview-pricing">
                <strong className="preview-price">{formatUSD(form.price || 0)}</strong>
                {form.old_price && Number(form.old_price) > Number(form.price) && (
                  <span className="preview-old-price">{formatUSD(form.old_price)}</span>
                )}
              </div>
              <p className="preview-desc">
                {form.description || "Product description will appear here on the storefront..."}
              </p>
              <div className="preview-stock-badge">
                Stock: {form.stock || 0} units available
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
