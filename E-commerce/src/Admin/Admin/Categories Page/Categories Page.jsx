import React, { useContext, useState } from "react";
import { AdminContext } from "../../../Context/AdminContext";
import "./Categories Page.css";

const Categories = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useContext(AdminContext);

  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    if (
      categories.some(
        (cat) => cat.name.toLowerCase() === categoryName.trim().toLowerCase()
      )
    ) {
      alert("A category with this name already exists!");
      return;
    }

    if (editingCategory) {
      const updatedName = categoryName.trim();
      const updatedDescription = categoryDesc.trim() || `${updatedName} collection items and accessories.`;
      updateCategory(editingCategory, { name: updatedName, description: updatedDescription });
      setEditingCategory(null);
    } else addCategory({
      name: categoryName.trim(),
      description: categoryDesc.trim() || `${categoryName.trim()} collection items and accessories.`,
    });

    showToast(`Category "${categoryName.trim()}" created!`);
    setCategoryName("");
    setCategoryDesc("");
  };

  const handleEdit = (category) => {
    setEditingCategory(category.id);
    setCategoryName(category.name);
    setCategoryDesc(category.description || "");
  };

  const handleDelete = (cat) => {
    const isCore = ["women", "men", "kids"].includes(cat.name.toLowerCase());
    if (isCore) {
      if (!window.confirm(`"${cat.name}" is a primary store category. Are you sure you want to delete it?`)) {
        return;
      }
    }
    deleteCategory(cat.id || cat.name);
    showToast(`Category "${cat.name}" deleted.`);
  };

  return (
    <div className="admin-categories-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Header */}
      <div className="categories-header">
        <div>
          <h2>Categories Management</h2>
          <p>Organize and structure your store's department taxonomies</p>
        </div>
      </div>

      <div className="categories-layout">
        {/* Add Category Form Card */}
        <div className="category-form-card">
          <h3>Create New Category</h3>
          <p>Add a new category to group related products in your catalog</p>

          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label htmlFor="catName">Category Name *</label>
              <input
                id="catName"
                type="text"
                placeholder="e.g. Footwear, Winter Wear, Jewelry"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="catDesc">Description</label>
              <textarea
                id="catDesc"
                rows="3"
                placeholder="Brief summary of items in this category..."
                value={categoryDesc}
                onChange={(e) => setCategoryDesc(e.target.value)}
              />
            </div>

              <button type="submit" className="btn-save-category">
              {editingCategory ? "Save Category" : "+ Add Category"}
            </button>
          </form>
        </div>

        {/* Existing Categories List */}
        <div className="categories-list-container">
          <h3>Active Categories ({categories.length})</h3>

          <div className="categories-grid">
            {categories.map((cat) => {
              const productCount = products.filter(
                (p) => p.category?.toLowerCase() === cat.name.toLowerCase()
              ).length;

              return (
                <div key={cat.id || cat.name} className="category-card">
                  <div className="category-card-header">
                    <div className="category-icon-box">📁</div>
                    <div className="category-card-info">
                      <h4>{cat.name}</h4>
                      <span className="category-product-count">
                        {productCount} {productCount === 1 ? "product" : "products"}
                      </span>
                    </div>
                  </div>
                  <p className="category-card-desc">
                    {cat.description || `${cat.name} department collection.`}
                  </p>
                  <div className="category-card-footer">
                    <span className="category-slug-pill">slug: /{cat.slug || cat.name.toLowerCase()}</span>
                    <button
                      type="button"
                      className="category-delete-btn"
                      onClick={() => handleDelete(cat)}
                      title="Delete Category"
                    >
                      Delete
                    </button>
                    <button type="button" className="category-delete-btn" onClick={() => handleEdit(cat)}>Edit</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;