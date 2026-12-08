import React, { useContext, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { AdminContext } from "../../Context/AdminContext";
import { ShopContext } from "../../Context/ShopContext";
import { formatUSD } from "../../utils/currency";
import "./Products.css";

const Products = () => {
  const { products, categories, deleteProduct, updateProduct } = useContext(AdminContext);
  const { addToCart } = useContext(ShopContext);

  // Filters & State
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("table"); // 'table' or 'grid'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Delete Confirm State
  const [deletingProductId, setDeletingProductId] = useState(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        String(product.id).includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category?.toLowerCase() === selectedCategory.toLowerCase();

      const stockNum = Number(product.stock || 0);
      let matchesStock = true;
      if (stockFilter === "in_stock") matchesStock = stockNum > 0;
      if (stockFilter === "low_stock") matchesStock = stockNum > 0 && stockNum <= 10;
      if (stockFilter === "out_of_stock") matchesStock = stockNum === 0;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, selectedCategory, stockFilter]);

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "price_asc") return list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === "price_desc") return list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sortBy === "name_asc") return list.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "stock_desc") return list.sort((a, b) => Number(b.stock) - Number(a.stock));
    if (sortBy === "sales_desc") return list.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0));
    return list;
  }, [filteredProducts, sortBy]);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage) || 1;
  const currentItems = sortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handlers for Edit
  const openEditModal = (product) => {
    setEditingProduct(product);
    setEditFormData({
      name: product.name,
      price: product.price,
      old_price: product.old_price || product.price,
      category: product.category,
      stock: product.stock,
      description: product.description || "",
      image: product.image,
    });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    updateProduct(editingProduct.id, {
      ...editFormData,
      price: Number(editFormData.price),
      old_price: Number(editFormData.old_price),
      stock: Number(editFormData.stock),
    });

    setEditingProduct(null);
    showToast(`Updated "${editFormData.name}" successfully!`);
  };

  // Handlers for Delete
  const confirmDelete = (productId) => {
    deleteProduct(productId);
    setDeletingProductId(null);
    showToast("Product removed from catalog.");
  };

  const handleAddToCart = (product) => {
    addToCart(product.id);
    showToast(`Added "${product.name}" to cart!`);
  };

  return (
    <div className="admin-products-page">
      {/* Toast Notification */}
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Page Header */}
      <div className="products-header">
        <div>
          <h2>Product Inventory</h2>
          <p>Manage, search, and edit your store's product catalog ({products.length} total)</p>
        </div>
        <div className="products-header-actions">
          <Link to="/admin/add-product" className="btn-add-product">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Control Bar: Search, Category, Stock, Sort & View Mode */}
      <div className="products-control-card">
        <div className="control-row-top">
          {/* Search Box */}
          <div className="search-input-wrapper">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search products by title or ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearch("")}
              >
                ✕
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="view-toggle-group">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Grid View"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Chips & Selectors */}
        <div className="control-row-bottom">
          <div className="filter-group">
            <label>Category:</label>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id || c.name} value={c.name.toLowerCase()}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Stock Status:</label>
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All Stock</option>
              <option value="in_stock">In Stock (&gt;0)</option>
              <option value="low_stock">Low Stock (≤10)</option>
              <option value="out_of_stock">Out of Stock (0)</option>
            </select>
          </div>

          <div className="filter-group sort-group">
            <label>Sort By:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="stock_desc">Highest Stock</option>
              <option value="sales_desc">Best Sellers</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area: Table View or Grid View */}
      {sortedProducts.length === 0 ? (
        <div className="products-empty-card">
          <div className="empty-icon">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your search criteria or filter options.</p>
          <button
            type="button"
            className="btn-reset-filters"
            onClick={() => {
              setSearch("");
              setSelectedCategory("all");
              setStockFilter("all");
              setSortBy("default");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "table" ? (
        <div className="products-table-card">
          <div className="table-responsive">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sales</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((product) => {
                  const isLow = product.stock > 0 && product.stock <= 10;
                  const isOut = product.stock === 0;

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="product-table-cell">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="product-table-thumb"
                          />
                          <div className="product-table-info">
                            <span className="product-table-name">{product.name}</span>
                            <span className="product-table-id">ID: #{product.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="category-tag">{product.category}</span>
                      </td>
                      <td>
                        <div className="price-cell">
                          <strong className="current-price">{formatUSD(product.price)}</strong>
                          {product.old_price && product.old_price > product.price && (
                            <span className="old-price">{formatUSD(product.old_price)}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="stock-count">{product.stock} units</span>
                      </td>
                      <td>
                        <span className="sales-count">{product.sales || 0}</span>
                      </td>
                      <td>
                        <span
                          className={`stock-badge ${
                            isOut ? "out" : isLow ? "low" : "in"
                          }`}
                        >
                          {isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="action-btn edit"
                            onClick={() => openEditModal(product)}
                            title="Edit Product"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="action-btn cart"
                            onClick={() => handleAddToCart(product)}
                            title="Add to Store Cart"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="9" cy="21" r="1"></circle>
                              <circle cx="20" cy="21" r="1"></circle>
                              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="action-btn delete"
                            onClick={() => setDeletingProductId(product.id)}
                            title="Delete Product"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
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
        </div>
      ) : (
        /* Grid View */
        <div className="products-grid">
          {currentItems.map((product) => {
            const isLow = product.stock > 0 && product.stock <= 10;
            const isOut = product.stock === 0;

            return (
              <div key={product.id} className="product-grid-card">
                <div className="grid-card-media">
                  <img src={product.image} alt={product.name} />
                  <span className={`grid-stock-pill ${isOut ? "out" : isLow ? "low" : "in"}`}>
                    {isOut ? "Out of Stock" : isLow ? `${product.stock} left` : "In Stock"}
                  </span>
                  <span className="grid-category-badge">{product.category}</span>
                </div>
                <div className="grid-card-body">
                  <h4 className="grid-card-title">{product.name}</h4>
                  <div className="grid-card-pricing">
                    <strong className="grid-price">{formatUSD(product.price)}</strong>
                    {product.old_price && (
                      <span className="grid-old-price">{formatUSD(product.old_price)}</span>
                    )}
                  </div>
                  <div className="grid-card-footer">
                    <span className="grid-stock-info">{product.stock} in stock • {product.sales || 0} sold</span>
                    <div className="grid-actions">
                      <button
                        type="button"
                        className="grid-btn edit"
                        onClick={() => openEditModal(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="grid-btn delete"
                        onClick={() => setDeletingProductId(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pagination-wrapper">
          <div className="pagination-info">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, sortedProducts.length)} of {sortedProducts.length} items
          </div>
          <div className="pagination-buttons">
            <button
              type="button"
              className="page-nav-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`page-num-btn ${currentPage === pageNum ? "active" : ""}`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}
            <button
              type="button"
              className="page-nav-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="modal-backdrop" onClick={() => setEditingProduct(null)}>
          <div className="modal-box edit-product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Product #{editingProduct.id}</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingProduct(null)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="modal-form">
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Stock Count</label>
                  <input
                    type="number"
                    min="0"
                    value={editFormData.stock}
                    onChange={(e) => setEditFormData({ ...editFormData, stock: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Current Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editFormData.price}
                    onChange={(e) => setEditFormData({ ...editFormData, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Original Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editFormData.old_price}
                    onChange={(e) => setEditFormData({ ...editFormData, old_price: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={editFormData.image}
                  onChange={(e) => setEditFormData({ ...editFormData, image: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProductId && (
        <div className="modal-backdrop" onClick={() => setDeletingProductId(null)}>
          <div className="modal-box confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon danger">⚠️</div>
            <h3>Delete Product?</h3>
            <p>
              Are you sure you want to remove this product from your store catalog? This action will
              update localStorage immediately.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => setDeletingProductId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-btn danger"
                onClick={() => confirmDelete(deletingProductId)}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;