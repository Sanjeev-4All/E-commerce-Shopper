import React, { useContext, useState, useMemo } from "react";
import { AdminContext } from "../../../Context/AdminContext";

const AddressBook = () => {
  const {
    addresses = [],
    orders = [],
    addAddress,
    updateAddress,
    deleteAddress,
    updateOrder,
  } = useContext(AdminContext);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [assigningAddress, setAssigningAddress] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const initialFormState = {
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "United States",
    type: "Home",
    isDefault: false,
    notes: "",
  };

  const [form, setForm] = useState(initialFormState);
  const [formError, setFormError] = useState("");

  const filteredAddresses = useMemo(() => {
    return addresses.filter((addr) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        (addr.name && addr.name.toLowerCase().includes(q)) ||
        (addr.phone && addr.phone.toLowerCase().includes(q)) ||
        (addr.street && addr.street.toLowerCase().includes(q)) ||
        (addr.city && addr.city.toLowerCase().includes(q)) ||
        (addr.pincode && addr.pincode.toLowerCase().includes(q));

      const matchesType =
        filterType === "all" || addr.type?.toLowerCase() === filterType.toLowerCase();

      return matchesSearch && matchesType;
    });
  }, [addresses, search, filterType]);

  const openAdd = () => {
    setEditingId(null);
    setForm(initialFormState);
    setFormError("");
    setShowAddModal(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      name: addr.name || "",
      phone: addr.phone || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      country: addr.country || "United States",
      type: addr.type || "Home",
      isDefault: Boolean(addr.isDefault),
      notes: addr.notes || "",
    });
    setFormError("");
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingId(null);
    setFormError("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Recipient name is required.");
      return;
    }
    if (!form.street.trim()) {
      setFormError("Street address is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      country: form.country.trim() || "United States",
      type: form.type,
      isDefault: form.isDefault,
      notes: form.notes.trim(),
    };

    if (editingId !== null) {
      updateAddress(editingId, payload);
      showToast(`Address for ${payload.name} updated!`);
    } else {
      addAddress(payload);
      showToast(`🎉 New address for ${payload.name} added to Address Book!`);
    }

    closeModal();
  };

  const handleDelete = (id) => {
    deleteAddress(id);
    setDeleteConfirmId(null);
    showToast("Address deleted from Address Book.");
  };

  const handleOpenAssign = (addr) => {
    setAssigningAddress(addr);
    setSelectedOrderId(orders[0]?.id || "");
  };

  const handleConfirmAssign = (e) => {
    e.preventDefault();
    if (!assigningAddress || !selectedOrderId) return;

    let fullAddress = assigningAddress.street;
    if (assigningAddress.city) fullAddress += `, ${assigningAddress.city}`;
    if (assigningAddress.state) fullAddress += `, ${assigningAddress.state}`;
    if (assigningAddress.pincode) fullAddress += ` - ${assigningAddress.pincode}`;
    if (assigningAddress.country) fullAddress += `, ${assigningAddress.country}`;

    updateOrder(selectedOrderId, {
      address: fullAddress,
      customer: assigningAddress.name,
      phone: assigningAddress.phone,
      deliveryNotes: assigningAddress.notes,
    });

    showToast(`📍 Address assigned to Order #${selectedOrderId}!`);
    setAssigningAddress(null);
  };

  return (
    <div className="admin-address-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Header */}
      <div className="address-header">
        <div>
          <h2>Customer Shipping Addresses</h2>
          <p>Register, update and assign verified delivery locations for customer orders and fulfillment.</p>
        </div>
        <button type="button" className="btn-add-address" onClick={openAdd}>
          + Add New Address
        </button>
      </div>

      {/* Toolbar & Filters */}
      <div className="address-toolbar-card">
        <div className="address-search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search by recipient name, phone, street, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="address-filter-types">
          {["all", "home", "office", "apartment"].map((t) => (
            <button
              key={t}
              type="button"
              className={`type-filter-btn ${filterType === t ? "active" : ""}`}
              onClick={() => setFilterType(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Address Cards Grid */}
      <div className="address-cards-grid">
        {filteredAddresses.length === 0 ? (
          <div className="address-empty-box">
            <div className="empty-icon-large">📍</div>
            <h3>No addresses found</h3>
            <p>No addresses match your filter criteria or no addresses have been saved yet.</p>
            <button type="button" className="btn-add-address-sm" onClick={openAdd}>
              Add First Address
            </button>
          </div>
        ) : (
          filteredAddresses.map((addr) => (
            <div key={addr.id} className="address-card">
              <div className="address-card-header">
                <div className="recipient-row">
                  <strong className="recipient-name">{addr.name}</strong>
                  {addr.isDefault && <span className="badge-default">Default</span>}
                </div>
                <span className={`badge-type ${addr.type?.toLowerCase()}`}>
                  {addr.type || "Home"}
                </span>
              </div>

              <div className="address-card-body">
                {addr.phone && (
                  <span className="addr-phone">📞 {addr.phone}</span>
                )}
                <p className="addr-street">{addr.street}</p>
                <span className="addr-locality">
                  {[addr.city, addr.state, addr.pincode].filter(Boolean).join(", ")}
                </span>
                <span className="addr-country">{addr.country || "United States"}</span>

                {addr.notes && (
                  <div className="addr-notes-box">
                    <span className="notes-label">Landmark / Note:</span>
                    <p className="notes-text">{addr.notes}</p>
                  </div>
                )}
              </div>

              <div className="address-card-actions">
                <button
                  type="button"
                  className="btn-addr-assign"
                  onClick={() => handleOpenAssign(addr)}
                  title="Assign to order"
                >
                  🔗 Link to Order
                </button>
                <div className="action-buttons-right">
                  <button
                    type="button"
                    className="btn-addr-edit"
                    onClick={() => openEdit(addr)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    className="btn-addr-delete"
                    onClick={() => setDeleteConfirmId(addr.id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Address Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId !== null ? "Edit Shipping Address" : "Add New Delivery Address"}</h3>
              <button type="button" className="modal-close-btn" onClick={closeModal}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="address-form-modal">
              {formError && <p className="form-error-banner">{formError}</p>}

              <div className="form-row-2">
                <div className="form-group">
                  <label>Recipient Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Full name"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="+1 (555) 000-0000"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Street Address / House / Suite *</label>
                <textarea
                  name="street"
                  rows="2"
                  required
                  placeholder="Street name, number, building, floor or apartment"
                  value={form.street}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={form.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>State / Province</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={form.state}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Postal / ZIP Code</label>
                  <input
                    type="text"
                    name="pincode"
                    placeholder="Postal code"
                    value={form.pincode}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="country"
                    placeholder="Country"
                    value={form.country}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Address Type</label>
                  <select name="type" value={form.type} onChange={handleChange}>
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Warehouse">Warehouse</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Delivery Instructions / Landmark</label>
                <input
                  type="text"
                  name="notes"
                  placeholder="e.g. Ring bell 4B, leave by porch"
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>

              <div className="form-checkbox-row">
                <label>
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={form.isDefault}
                    onChange={handleChange}
                  />
                  <span>Set as default customer shipping address</span>
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-btn secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="modal-btn primary">
                  {editingId !== null ? "Save Changes" : "Create Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Address to Order Modal */}
      {assigningAddress && (
        <div className="modal-backdrop" onClick={() => setAssigningAddress(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Link Address to Order</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setAssigningAddress(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmAssign} className="address-form-modal">
              <div className="assign-preview-box">
                <strong>Selected Destination:</strong>
                <p>
                  {assigningAddress.name} • {assigningAddress.street}, {assigningAddress.city}
                </p>
              </div>

              <div className="form-group">
                <label>Select Target Order</label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  required
                >
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} — {o.customer} ({o.status}, ${o.amount})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => setAssigningAddress(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn primary">
                  Apply to Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="modal-backdrop" onClick={() => setDeleteConfirmId(null)}>
          <div className="modal-box confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon danger">⚠️</div>
            <h3>Delete Address?</h3>
            <p>Are you sure you want to remove this address from the address book?</p>
            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-btn danger"
                onClick={() => handleDelete(deleteConfirmId)}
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

export default AddressBook;
