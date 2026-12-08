import React, { useContext, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { AdminContext } from "../../../Context/AdminContext";
import { formatUSD } from "../../../utils/currency";
import "./AdminOrderConfirmation.css";

const AdminOrderConfirmation = () => {
  const { orders = [], confirmOrder, updateOrderStatus, updateOrder } = useContext(AdminContext);

  const [activeTab, setActiveTab] = useState("pending"); // "pending" or "confirmed" or "all"
  const [search, setSearch] = useState("");
  const [selectedOrderForSlip, setSelectedOrderForSlip] = useState(null);
  const [editingAddressOrder, setEditingAddressOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const [addressForm, setAddressForm] = useState({
    customer: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "United States",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status?.toLowerCase() === "pending"),
    [orders]
  );

  const confirmedOrders = useMemo(
    () => orders.filter((o) => o.status?.toLowerCase() === "confirmed"),
    [orders]
  );

  const displayedOrders = useMemo(() => {
    let list = orders;
    if (activeTab === "pending") {
      list = pendingOrders;
    } else if (activeTab === "confirmed") {
      list = confirmedOrders;
    }

    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (o.customer && o.customer.toLowerCase().includes(q)) ||
        (o.email && o.email.toLowerCase().includes(q)) ||
        (o.address && o.address.toLowerCase().includes(q)) ||
        (o.trackingNumber && o.trackingNumber.toLowerCase().includes(q))
    );
  }, [orders, activeTab, pendingOrders, confirmedOrders, search]);

  const handleConfirmOne = (orderId) => {
    confirmOrder(orderId);
    showToast(`Order ${orderId} confirmed successfully with tracking generated!`);
    if (selectedOrderForSlip && selectedOrderForSlip.id === orderId) {
      setSelectedOrderForSlip((prev) => ({ ...prev, status: "Confirmed" }));
    }
  };

  const handleConfirmAllPending = () => {
    if (pendingOrders.length === 0) return;
    pendingOrders.forEach((order) => confirmOrder(order.id));
    showToast(`🎉 All ${pendingOrders.length} pending orders were confirmed!`);
  };

  const handleOpenAddressModal = (order) => {
    setEditingAddressOrder(order);
    setAddressForm({
      customer: order.customer || "",
      phone: order.phone || "",
      street: order.address || "",
      city: "",
      state: "",
      pincode: "",
      country: "United States",
    });
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!editingAddressOrder) return;

    let composed = addressForm.street.trim();
    if (addressForm.city.trim()) composed += `, ${addressForm.city.trim()}`;
    if (addressForm.state.trim()) composed += `, ${addressForm.state.trim()}`;
    if (addressForm.pincode.trim()) composed += ` - ${addressForm.pincode.trim()}`;

    const updated = {
      address: composed,
      customer: addressForm.customer.trim() || editingAddressOrder.customer,
      phone: addressForm.phone.trim() || editingAddressOrder.phone,
    };

    updateOrder(editingAddressOrder.id, updated);
    showToast(`Address updated for order ${editingAddressOrder.id}`);

    if (selectedOrderForSlip && selectedOrderForSlip.id === editingAddressOrder.id) {
      setSelectedOrderForSlip((prev) => ({ ...prev, ...updated }));
    }
    setEditingAddressOrder(null);
  };

  return (
    <div className="admin-order-confirmation-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Header */}
      <div className="confirmation-header">
        <div>
          <h2>Order Confirmation & Dispatch Center</h2>
          <p>Verify customer addresses, approve pending checkouts, and generate shipping confirmations</p>
        </div>
        <div className="confirmation-header-actions">
          {pendingOrders.length > 0 && (
            <button
              type="button"
              className="btn-confirm-all"
              onClick={handleConfirmAllPending}
            >
              ✓ Confirm All Pending ({pendingOrders.length})
            </button>
          )}
          <Link to="/admin/orders" className="btn-all-orders-link">
            Full Orders Table →
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="confirmation-stats-grid">
        <div className={`confirmation-stat-card ${pendingOrders.length > 0 ? "urgent" : ""}`}>
          <div className="stat-card-icon">⏳</div>
          <div className="stat-card-body">
            <span className="stat-label">Awaiting Confirmation</span>
            <strong className="stat-num">{pendingOrders.length}</strong>
            <span className="stat-hint">
              {pendingOrders.length > 0 ? "Needs store approval" : "All orders up to date"}
            </span>
          </div>
        </div>

        <div className="confirmation-stat-card">
          <div className="stat-card-icon">✅</div>
          <div className="stat-card-body">
            <span className="stat-label">Confirmed Orders</span>
            <strong className="stat-num">{confirmedOrders.length}</strong>
            <span className="stat-hint">Ready for packing & dispatch</span>
          </div>
        </div>

        <div className="confirmation-stat-card">
          <div className="stat-card-icon">🚚</div>
          <div className="stat-card-body">
            <span className="stat-label">Total in Pipeline</span>
            <strong className="stat-num">{orders.length}</strong>
            <span className="stat-hint">Active order history</span>
          </div>
        </div>
      </div>

      {/* Tab bar & Search */}
      <div className="confirmation-toolbar-card">
        <div className="confirmation-tabs">
          <button
            type="button"
            className={`confirmation-tab ${activeTab === "pending" ? "active" : ""}`}
            onClick={() => setActiveTab("pending")}
          >
            <span>Awaiting Approval</span>
            <span className="pill-badge">{pendingOrders.length}</span>
          </button>
          <button
            type="button"
            className={`confirmation-tab ${activeTab === "confirmed" ? "active" : ""}`}
            onClick={() => setActiveTab("confirmed")}
          >
            <span>Confirmed</span>
            <span className="pill-badge">{confirmedOrders.length}</span>
          </button>
          <button
            type="button"
            className={`confirmation-tab ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            <span>All Records</span>
            <span className="pill-badge">{orders.length}</span>
          </button>
        </div>

        <div className="confirmation-search">
          <input
            type="text"
            placeholder="Search by order ID, customer, address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Confirmation List */}
      <div className="confirmation-cards-container">
        {displayedOrders.length === 0 ? (
          <div className="confirmation-empty-box">
            <div className="empty-icon-large">🎉</div>
            <h3>No orders in this view</h3>
            <p>
              {activeTab === "pending"
                ? "There are no pending orders waiting for confirmation right now!"
                : "No orders match your filter criteria."}
            </p>
          </div>
        ) : (
          <div className="confirmation-cards-grid">
            {displayedOrders.map((order) => {
              const isPending = order.status?.toLowerCase() === "pending";
              const isConfirmed = order.status?.toLowerCase() === "confirmed";
              const itemsCount = Array.isArray(order.items)
                ? order.items.reduce((s, it) => s + Number(it.qty || 1), 0)
                : 1;

              return (
                <div
                  key={order.id}
                  className={`order-confirm-card ${isPending ? "status-pending-card" : ""}`}
                >
                  <div className="confirm-card-top">
                    <div>
                      <span className="card-order-id">{order.id}</span>
                      <span className="card-date">{order.date}</span>
                    </div>
                    <span
                      className={`status-pill ${
                        isPending ? "pill-pending" : isConfirmed ? "pill-confirmed" : "pill-other"
                      }`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <div className="confirm-card-body">
                    <div className="confirm-field">
                      <span className="field-label">Customer:</span>
                      <strong className="field-val">{order.customer || "Guest"}</strong>
                      <span className="field-sub">{order.email}</span>
                      {order.phone && <span className="field-sub">📞 {order.phone}</span>}
                    </div>

                    <div className="confirm-field address-field">
                      <div className="address-header-row">
                        <span className="field-label">Delivery Address:</span>
                        <button
                          type="button"
                          className="btn-edit-addr-tiny"
                          onClick={() => handleOpenAddressModal(order)}
                        >
                          ✏️ Edit Address
                        </button>
                      </div>
                      <p className="field-address-text">
                        📍 {order.address || "Address pending submission"}
                      </p>
                    </div>

                    <div className="confirm-field items-preview-field">
                      <span className="field-label">Order Items ({itemsCount}):</span>
                      <div className="confirm-items-list">
                        {Array.isArray(order.items) && order.items.length > 0 ? (
                          order.items.map((it, idx) => (
                            <div key={idx} className="confirm-item-row">
                              <span>
                                {it.name} (x{it.qty})
                              </span>
                              <span>{formatUSD(Number(it.price || 0) * Number(it.qty || 1))}</span>
                            </div>
                          ))
                        ) : (
                          <div className="confirm-item-row">
                            <span>{order.product || "Catalog Product"}</span>
                            <span>{formatUSD(order.amount)}</span>
                          </div>
                        )}
                      </div>

                      {order.promoCode && (
                        <div className="confirm-discount-line">
                          <span>🎟️ Coupon ({order.promoCode}):</span>
                          <span className="discount-val">
                            -{formatUSD(order.discountAmount || 0)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="confirm-card-total-row">
                      <span className="total-label">Total Payable:</span>
                      <strong className="total-val">{formatUSD(order.amount)}</strong>
                    </div>

                    {order.trackingNumber && (
                      <div className="confirm-tracking-row">
                        <span>Tracking:</span>
                        <strong className="tracking-code">{order.trackingNumber}</strong>
                      </div>
                    )}
                  </div>

                  <div className="confirm-card-footer">
                    {isPending ? (
                      <button
                        type="button"
                        className="btn-confirm-action"
                        onClick={() => handleConfirmOne(order.id)}
                      >
                        ✓ Confirm Order Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn-mark-shipped"
                        onClick={() => updateOrderStatus(order.id, "Shipped")}
                      >
                        🚚 Mark as Shipped
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn-view-slip"
                      onClick={() => setSelectedOrderForSlip(order)}
                    >
                      Print Slip
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Address Edit Modal */}
      {editingAddressOrder && (
        <div className="modal-backdrop" onClick={() => setEditingAddressOrder(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Update Shipping Address</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingAddressOrder(null)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveAddress} className="modal-form-content">
              <div className="form-group">
                <label>Recipient Name</label>
                <input
                  type="text"
                  required
                  value={addressForm.customer}
                  onChange={(e) => setAddressForm({ ...addressForm, customer: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  type="text"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Street Address / Apartment</label>
                <textarea
                  rows="2"
                  required
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                />
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Postal / Pincode</label>
                  <input
                    type="text"
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => setEditingAddressOrder(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn primary">
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Slip / Invoice Modal */}
      {selectedOrderForSlip && (
        <div className="modal-backdrop" onClick={() => setSelectedOrderForSlip(null)}>
          <div className="modal-box slip-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Order Confirmation Slip</h3>
                <span className="modal-subtitle">
                  Order #{selectedOrderForSlip.id} • {selectedOrderForSlip.date}
                </span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedOrderForSlip(null)}
              >
                ✕
              </button>
            </div>

            <div className="slip-content">
              <div className="slip-meta-grid">
                <div>
                  <strong>Customer:</strong> {selectedOrderForSlip.customer}
                  <br />
                  <strong>Phone:</strong> {selectedOrderForSlip.phone || "N/A"}
                  <br />
                  <strong>Email:</strong> {selectedOrderForSlip.email || "customer@shopper.com"}
                </div>
                <div>
                  <strong>Status:</strong> {selectedOrderForSlip.status}
                  <br />
                  <strong>Payment:</strong> {selectedOrderForSlip.paymentMethod || "Card"} (
                  {selectedOrderForSlip.paymentStatus || "Paid"})
                  <br />
                  <strong>Tracking:</strong> {selectedOrderForSlip.trackingNumber || "Assigned upon confirmation"}
                </div>
              </div>

              <div className="slip-address-box">
                <strong>Delivery Address:</strong>
                <p>{selectedOrderForSlip.address || "Standard delivery address"}</p>
              </div>

              <table className="slip-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(selectedOrderForSlip.items) &&
                  selectedOrderForSlip.items.length > 0 ? (
                    selectedOrderForSlip.items.map((it, idx) => (
                      <tr key={idx}>
                        <td>{it.name}</td>
                        <td>{it.qty}</td>
                        <td>{formatUSD(it.price)}</td>
                        <td className="text-right">{formatUSD(it.price * it.qty)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td>{selectedOrderForSlip.product || "Shopper Item"}</td>
                      <td>1</td>
                      <td>{formatUSD(selectedOrderForSlip.amount)}</td>
                      <td className="text-right">{formatUSD(selectedOrderForSlip.amount)}</td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className="slip-totals">
                {Number(selectedOrderForSlip.discountAmount || 0) > 0 && (
                  <div className="slip-total-line text-green">
                    <span>Discount ({selectedOrderForSlip.promoCode}):</span>
                    <span>-{formatUSD(selectedOrderForSlip.discountAmount)}</span>
                  </div>
                )}
                <div className="slip-total-line grand">
                  <span>Grand Total:</span>
                  <span>{formatUSD(selectedOrderForSlip.amount)}</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => window.print()}
              >
                🖨️ Print Confirmation Slip
              </button>
              <button
                type="button"
                className="modal-btn primary"
                onClick={() => setSelectedOrderForSlip(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrderConfirmation;
