import React, { useContext, useState, useMemo } from 'react';
import { AdminContext } from '../../../Context/AdminContext';
import { formatUSD } from '../../../utils/currency';
import './Coupons.css';

const Coupons = () => {
  const {
    coupons = [],
    orders = [],
    addCoupon,
    updateCoupon,
    deleteCoupon,
    toggleCouponStatus,
  } = useContext(AdminContext);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const emptyForm = {
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minSpend: '',
    expiryDate: '',
    status: 'Active',
    description: '',
  };
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  // Stats
  const activeCoupons = coupons.filter((c) => c.status === 'Active').length;
  const inactiveCoupons = coupons.filter((c) => c.status === 'Inactive').length;
  const totalUsage = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);

  const totalDiscountSaved = useMemo(() => {
    return orders.reduce((sum, o) => sum + Number(o.discountAmount || 0), 0);
  }, [orders]);

  const filtered = coupons.filter((c) => {
    const matchStatus = filterStatus === 'All' || c.status === filterStatus;
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q ||
      c.code.toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minSpend: String(coupon.minSpend || ''),
      expiryDate: coupon.expiryDate || '',
      status: coupon.status,
      description: coupon.description || '',
    });
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateCode = () => {
    const prefixes = ['SAVE', 'DEAL', 'SHOPPER', 'FLASH', 'FESTIVE', 'VIP'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const num = Math.floor(Math.random() * 8 + 2) * 5; // e.g. 10, 15, 20... 50
    setForm((prev) => ({ ...prev, code: `${prefix}${num}` }));
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`📋 Code "${code}" copied to clipboard!`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.code.trim()) {
      setFormError('Coupon code is required.');
      return;
    }
    if (!form.discountValue || isNaN(Number(form.discountValue)) || Number(form.discountValue) <= 0) {
      setFormError('Enter a valid discount value greater than 0.');
      return;
    }
    if (form.discountType === 'percentage' && Number(form.discountValue) > 100) {
      setFormError('Percentage discount cannot exceed 100%.');
      return;
    }
    const duplicate = coupons.find(
      (c) => c.code.toUpperCase() === form.code.trim().toUpperCase() && c.id !== editingId
    );
    if (duplicate) {
      setFormError(`Code "${form.code.toUpperCase()}" already exists.`);
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minSpend: Number(form.minSpend || 0),
      expiryDate: form.expiryDate || '',
      status: form.status,
      description: form.description.trim(),
    };

    if (editingId !== null) {
      updateCoupon(editingId, payload);
      showToast(`Coupon ${payload.code} updated!`);
    } else {
      addCoupon(payload);
      showToast(`🎉 Coupon ${payload.code} created successfully!`);
    }
    closeForm();
  };

  const handleDelete = (id) => {
    deleteCoupon(id);
    setDeleteConfirm(null);
    showToast('Coupon removed.');
  };

  const expiryStatus = (dateStr) => {
    if (!dateStr) return null;
    const diff = Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return { label: 'Expired', cls: 'expiry-expired' };
    if (diff <= 7) return { label: `${diff}d left`, cls: 'expiry-soon' };
    return null;
  };

  return (
    <div className="coupons-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      <div className="coupons-header">
        <div>
          <h2>Discounts & Promotional Coupons</h2>
          <p>Configure percentage and flat rate discounts, minimum spend conditions, and monitor redemptions.</p>
        </div>
        <button className="btn-add-coupon" type="button" onClick={openAdd}>
          + Create New Coupon
        </button>
      </div>

      <div className="coupons-stats-row">
        <div className="coupon-stat-card">
          <div className="stat-icon green">🏷️</div>
          <div>
            <div className="stat-value">{activeCoupons}</div>
            <div className="stat-label">Active Coupons</div>
          </div>
        </div>
        <div className="coupon-stat-card">
          <div className="stat-icon gray">⏸️</div>
          <div>
            <div className="stat-value">{inactiveCoupons}</div>
            <div className="stat-label">Inactive</div>
          </div>
        </div>
        <div className="coupon-stat-card">
          <div className="stat-icon blue">🎟️</div>
          <div>
            <div className="stat-value">{totalUsage}</div>
            <div className="stat-label">Total Redemptions</div>
          </div>
        </div>
        <div className="coupon-stat-card">
          <div className="stat-icon purple">💰</div>
          <div>
            <div className="stat-value">{formatUSD(totalDiscountSaved)}</div>
            <div className="stat-label">Customer Savings</div>
          </div>
        </div>
      </div>

      <div className="coupons-toolbar">
        <input
          type="text"
          placeholder="Search promo code or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="coupon-search-input"
        />
        <div className="coupon-filter-tabs">
          {['All', 'Active', 'Inactive'].map((s) => (
            <button
              key={s}
              type="button"
              className={`coupon-filter-tab ${filterStatus === s ? 'active' : ''}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="coupons-table-card">
        {filtered.length === 0 ? (
          <div className="coupons-empty">
            <span>🎟️</span>
            <p>No promo coupons found.</p>
            <button type="button" onClick={openAdd}>
              Create your first coupon
            </button>
          </div>
        ) : (
          <div className="coupons-table-wrap">
            <table className="coupons-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount Rate</th>
                  <th>Min. Spend</th>
                  <th>Expiry Date</th>
                  <th>Used Count</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const exp = expiryStatus(c.expiryDate);
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="coupon-code-cell">
                          <div className="code-with-copy">
                            <span className="coupon-code-badge">{c.code}</span>
                            <button
                              type="button"
                              className="btn-copy-code"
                              onClick={() => handleCopyCode(c.code)}
                              title="Copy promo code"
                            >
                              📋
                            </button>
                          </div>
                          {c.description && (
                            <span className="coupon-desc-text">{c.description}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`discount-pill ${
                            c.discountType === 'percentage' ? 'pct' : 'flat'
                          }`}
                        >
                          {c.discountType === 'percentage'
                            ? `${c.discountValue}% OFF`
                            : `$${c.discountValue} OFF`}
                        </span>
                      </td>
                      <td className="td-muted">
                        {Number(c.minSpend) > 0 ? `$${c.minSpend}` : 'None ($0)'}
                      </td>
                      <td>
                        {c.expiryDate ? (
                          <div className="expiry-cell">
                            <span>{c.expiryDate}</span>
                            {exp && <span className={`expiry-badge ${exp.cls}`}>{exp.label}</span>}
                          </div>
                        ) : (
                          <span className="td-muted">Never expires</span>
                        )}
                      </td>
                      <td className="td-center">
                        <strong>{c.usedCount || 0}</strong> uses
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`status-pill ${
                            c.status === 'Active' ? 'active' : 'inactive'
                          }`}
                          onClick={() => toggleCouponStatus(c.id)}
                          title="Click to toggle status"
                        >
                          <span className="status-dot" />
                          {c.status}
                        </button>
                      </td>
                      <td>
                        <div className="coupon-actions">
                          <button
                            type="button"
                            className="btn-icon edit"
                            onClick={() => openEdit(c)}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="btn-icon delete"
                            onClick={() => setDeleteConfirm(c.id)}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="coupon-modal-overlay" onMouseDown={closeForm}>
          <div className="coupon-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="coupon-modal-header">
              <h3>{editingId !== null ? 'Edit Discount Coupon' : 'Create New Coupon'}</h3>
              <button type="button" className="modal-close-btn" onClick={closeForm}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="coupon-form">
              {formError && <p className="coupon-form-error">{formError}</p>}
              <div className="coupon-form-row">
                <div className="form-group-with-btn">
                  <label>
                    Coupon Code <span className="required">*</span>
                  </label>
                  <div className="input-group-code">
                    <input
                      name="code"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="e.g. SHOPPER25"
                      className="form-input"
                      required
                    />
                    <button
                      type="button"
                      className="btn-gen-code"
                      onClick={handleGenerateCode}
                      title="Generate random code"
                    >
                      🎲 Generate
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="form-input"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="coupon-form-row">
                <div className="form-group">
                  <label>
                    Discount Type <span className="required">*</span>
                  </label>
                  <select
                    name="discountType"
                    value={form.discountType}
                    onChange={handleChange}
                    className="form-input"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount ($)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    Discount Value <span className="required">*</span>
                  </label>
                  <input
                    name="discountValue"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.discountValue}
                    onChange={handleChange}
                    placeholder={form.discountType === 'percentage' ? 'e.g. 20' : 'e.g. 15'}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="coupon-form-row">
                <div className="form-group">
                  <label>Minimum Spend ($)</label>
                  <input
                    name="minSpend"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.minSpend}
                    onChange={handleChange}
                    placeholder="0 = no minimum"
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input
                    name="expiryDate"
                    type="date"
                    value={form.expiryDate}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description (Customer Benefit)</label>
                <input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="e.g. 20% discount on all orders over $50"
                  className="form-input"
                />
              </div>

              <div className="coupon-form-actions">
                <button type="button" className="btn-cancel" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="btn-save">
                  {editingId !== null ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm !== null && (
        <div className="coupon-modal-overlay" onMouseDown={() => setDeleteConfirm(null)}>
          <div className="coupon-modal confirm-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="confirm-icon">⚠️</div>
            <h3>Delete Coupon?</h3>
            <p>This coupon will be permanently removed. Customers won't be able to apply it at checkout.</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-delete-confirm"
                onClick={() => handleDelete(deleteConfirm)}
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

export default Coupons;
