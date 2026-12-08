import React, { useContext, useState, useMemo } from "react";
import { AdminContext } from "../../../Context/AdminContext";
import { formatUSD } from "../../../utils/currency";
import "./Orders Page.css";

const Orders = () => {
  const {
    orders = [],
    updateOrderStatus,
    updateOrder,
    confirmOrder,
    deleteOrder,
  } = useContext(AdminContext);

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [viewingOrder, setViewingOrder] = useState(null);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [editingAddressOrder, setEditingAddressOrder] = useState(null);
  const [addressFormData, setAddressFormData] = useState({
    customer: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "United States",
    notes: "",
  });
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const statuses = [
    { key: "all", label: "All Orders" },
    { key: "pending", label: "Awaiting Confirmation" },
    { key: "confirmed", label: "Confirmed" },
    { key: "processing", label: "Processing" },
    { key: "shipped", label: "Shipped" },
    { key: "out for delivery", label: "Out for Delivery" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
  ];

  // Calculations for stats
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.amount || 0), 0),
    [orders]
  );
  const awaitingConfirmationCount = useMemo(
    () => orders.filter((o) => o.status?.toLowerCase() === "pending").length,
    [orders]
  );
  const confirmedCount = useMemo(
    () => orders.filter((o) => o.status?.toLowerCase() === "confirmed").length,
    [orders]
  );
  const totalDiscountsGiven = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.discountAmount || 0), 0),
    [orders]
  );

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = search.toLowerCase();
      const matchesSearch =
        order.id.toLowerCase().includes(q) ||
        (order.customer && order.customer.toLowerCase().includes(q)) ||
        (order.email && order.email.toLowerCase().includes(q)) ||
        (order.phone && order.phone.toLowerCase().includes(q)) ||
        (order.address && order.address.toLowerCase().includes(q)) ||
        (order.promoCode && order.promoCode.toLowerCase().includes(q)) ||
        (order.paymentMethod && order.paymentMethod.toLowerCase().includes(q)) ||
        (Array.isArray(order.items) &&
          order.items.some((it) => it.name && it.name.toLowerCase().includes(q)));

      const matchesStatus =
        selectedStatus === "all" ||
        order.status?.toLowerCase() === selectedStatus.toLowerCase();

      const matchesPayment =
        paymentFilter === "all" ||
        (order.paymentMethod &&
          order.paymentMethod.toLowerCase().includes(paymentFilter.toLowerCase()));

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, selectedStatus, paymentFilter]);

  const handleStatusChange = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
    showToast(`Order ${orderId} updated to "${newStatus}"`);
    if (viewingOrder && viewingOrder.id === orderId) {
      setViewingOrder((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const handleQuickConfirm = (order) => {
    confirmOrder(order.id);
    showToast(`🎉 Order ${order.id} confirmed successfully!`);
    if (viewingOrder && viewingOrder.id === order.id) {
      setViewingOrder((prev) => ({
        ...prev,
        status: "Confirmed",
        confirmedAt: new Date().toLocaleString(),
      }));
    }
  };

  const handleDelete = (orderId) => {
    deleteOrder(orderId);
    setDeletingOrderId(null);
    if (viewingOrder && viewingOrder.id === orderId) {
      setViewingOrder(null);
    }
    showToast(`Order ${orderId} deleted.`);
  };

  // Open address editor
  const handleOpenAddressModal = (order) => {
    setEditingAddressOrder(order);
    const existingAddr = order.address || "";
    // Parse if already formatted "street, city - pincode" or keep as raw
    setAddressFormData({
      customer: order.customer || "",
      phone: order.phone || "",
      street: existingAddr,
      city: "",
      state: "",
      pincode: "",
      country: "United States",
      notes: order.deliveryNotes || "",
    });
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!editingAddressOrder) return;

    let composedAddress = addressFormData.street.trim();
    if (addressFormData.city.trim()) {
      composedAddress += `, ${addressFormData.city.trim()}`;
    }
    if (addressFormData.state.trim()) {
      composedAddress += `, ${addressFormData.state.trim()}`;
    }
    if (addressFormData.pincode.trim()) {
      composedAddress += ` - ${addressFormData.pincode.trim()}`;
    }
    if (addressFormData.country.trim()) {
      composedAddress += `, ${addressFormData.country.trim()}`;
    }

    const updatedFields = {
      address: composedAddress,
      customer: addressFormData.customer.trim() || editingAddressOrder.customer,
      phone: addressFormData.phone.trim() || editingAddressOrder.phone,
      deliveryNotes: addressFormData.notes.trim(),
    };

    updateOrder(editingAddressOrder.id, updatedFields);
    showToast(`📍 Address for order ${editingAddressOrder.id} updated!`);

    if (viewingOrder && viewingOrder.id === editingAddressOrder.id) {
      setViewingOrder((prev) => ({ ...prev, ...updatedFields }));
    }

    setEditingAddressOrder(null);
  };

  const getMethodIcon = (methodStr = "") => {
    const m = methodStr.toLowerCase();
    if (m.includes("upi")) return "📱";
    if (m.includes("cash") || m.includes("cod")) return "💵";
    if (m.includes("paypal")) return "🅿️";
    return "💳";
  };

  const getOrderSubtotal = (order) => {
    if (!order) return 0;
    if (Array.isArray(order.items) && order.items.length > 0) {
      return order.items.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
        0
      );
    }
    if (order.subtotal !== undefined && order.subtotal !== null) {
      return Number(order.subtotal || 0);
    }
    return Number(order.amount || 0) + Number(order.discountAmount || 0);
  };

  const getOrderSummary = (order) => {
    if (!order) return { subtotal: 0, discount: 0, grandTotal: 0 };
    const subtotal = getOrderSubtotal(order);
    const discount = Number(order.discountAmount || 0);
    const grandTotal = Number(order.amount || subtotal - discount);
    return { subtotal, discount, grandTotal };
  };

  return (
    <div className="admin-orders-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Header */}
      <div className="orders-header">
        <div>
          <h2>Order Fulfillment & Management</h2>
          <p>Confirm incoming orders, update fulfillment statuses, manage delivery addresses & track coupons</p>
        </div>
        <div className="orders-summary-pill">
          <strong>{orders.length}</strong> Total Orders Recorded
        </div>
      </div>

      {/* Quick Metrics Bar */}
      <div className="orders-kpi-grid">
        <div className="orders-kpi-card">
          <span className="kpi-label">Total Revenue</span>
          <strong className="kpi-value">{formatUSD(totalRevenue)}</strong>
          <span className="kpi-sub">Lifetime orders</span>
        </div>
        <div className={`orders-kpi-card ${awaitingConfirmationCount > 0 ? "highlight-warning" : ""}`}>
          <span className="kpi-label">Awaiting Confirmation</span>
          <strong className="kpi-value warning-text">{awaitingConfirmationCount}</strong>
          <span className="kpi-sub">Needs review</span>
        </div>
        <div className="orders-kpi-card">
          <span className="kpi-label">Confirmed Orders</span>
          <strong className="kpi-value success-text">{confirmedCount}</strong>
          <span className="kpi-sub">Ready / In fulfillment</span>
        </div>
        <div className="orders-kpi-card">
          <span className="kpi-label">Discounts Applied</span>
          <strong className="kpi-value purple-text">{formatUSD(totalDiscountsGiven)}</strong>
          <span className="kpi-sub">Via promo coupons</span>
        </div>
      </div>

      {/* Controls Card */}
      <div className="orders-controls-card">
        {/* Status Filter Tabs */}
        <div className="status-tabs-row">
          {statuses.map(({ key, label }) => {
            const count =
              key === "all"
                ? orders.length
                : orders.filter((o) => o.status?.toLowerCase() === key).length;

            return (
              <button
                key={key}
                type="button"
                className={`status-tab ${selectedStatus === key ? "active" : ""}`}
                onClick={() => setSelectedStatus(key)}
              >
                <span>{label}</span>
                <span className="tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Payment Filter */}
        <div className="orders-controls-bottom-row">
          <div className="orders-search-wrapper">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search by ID, customer name, email, address, promo code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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

          <div className="orders-filter-group">
            <label>Payment Method:</label>
            <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
              <option value="all">All Methods</option>
              <option value="Card">Cards (Credit/Debit)</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash on Delivery (COD)</option>
              <option value="PayPal">PayPal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="orders-table-card">
        {filteredOrders.length === 0 ? (
          <div className="orders-empty-state">
            <div className="empty-icon">📦</div>
            <h3>No orders found</h3>
            <p>No transactions match your current search or filter criteria.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer & Contact</th>
                  <th>Items & Discount</th>
                  <th>Shipping Address</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const statusKey = order.status?.toLowerCase() || "pending";
                  const methodStr = order.paymentMethod || "Credit/Debit Card";
                  const isCod =
                    methodStr.toLowerCase().includes("cash") ||
                    methodStr.toLowerCase().includes("cod");
                  const isPending = statusKey === "pending";

                  return (
                    <tr key={order.id} className={isPending ? "row-pending-attention" : ""}>
                      <td>
                        <span className="order-id-tag">{order.id}</span>
                        <span className="order-date-sub">{order.date}</span>
                        {order.trackingNumber && (
                          <span className="order-tracking-badge">📦 {order.trackingNumber}</span>
                        )}
                      </td>
                      <td>
                        <div className="order-customer-info">
                          <strong>{order.customer || "Guest Customer"}</strong>
                          <span>{order.email || "customer@shopper.com"}</span>
                          {order.phone && <span className="customer-phone">📞 {order.phone}</span>}
                        </div>
                      </td>
                      <td>
                        <div className="order-items-preview">
                          {order.items && order.items.length > 0 ? (
                            order.items.map((it, idx) => (
                              <span key={idx} className="item-line">
                                {it.name} (x{it.qty})
                              </span>
                            ))
                          ) : (
                            <span className="item-line">{order.product || "Shopper Item"}</span>
                          )}
                          {order.promoCode && (
                            <span className="order-promo-pill">
                              🎟️ {order.promoCode} (-{formatUSD(order.discountAmount || 0)})
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="order-address-cell">
                          <span className="address-snippet" title={order.address || "No address provided"}>
                            📍 {order.address || "Address pending"}
                          </span>
                          <button
                            type="button"
                            className="btn-edit-address-inline"
                            onClick={() => handleOpenAddressModal(order)}
                            title="Add / Edit Delivery Address"
                          >
                            ✏️ Edit Address
                          </button>
                        </div>
                      </td>
                      <td>
                        <strong className="order-amount">{formatUSD(order.amount)}</strong>
                      </td>
                      <td>
                        <div className="payment-cell">
                          <span
                            className={`payment-badge ${
                              order.paymentStatus === "Paid"
                                ? "paid"
                                : isCod
                                ? "cod"
                                : "refunded"
                            }`}
                          >
                            {order.paymentStatus || (isCod ? "Cash on Delivery" : "Paid")}
                          </span>
                          <span className="payment-method-sub">
                            {getMethodIcon(methodStr)} {methodStr}
                          </span>
                        </div>
                      </td>
                      <td>
                        <select
                          className={`order-status-dropdown ${statusKey}`}
                          value={order.status || "Pending"}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-actions">
                          {isPending && (
                            <button
                              type="button"
                              className="btn-quick-confirm"
                              onClick={() => handleQuickConfirm(order)}
                              title="1-Click Confirm Order"
                            >
                              ✓ Confirm
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-order-view"
                            onClick={() => setViewingOrder(order)}
                            title="View Invoice & Slip"
                          >
                            Invoice
                          </button>
                          <button
                            type="button"
                            className="btn-order-delete"
                            onClick={() => setDeletingOrderId(order.id)}
                            title="Delete Order"
                          >
                            ✕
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

      {/* Edit / Add Address Modal */}
      {editingAddressOrder && (
        <div className="modal-backdrop" onClick={() => setEditingAddressOrder(null)}>
          <div className="modal-box address-edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Manage Delivery Address</h3>
                <span className="modal-subtitle">Order #{editingAddressOrder.id}</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingAddressOrder(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="address-modal-form">
              <div className="form-row-2">
                <div className="form-group">
                  <label>Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={addressFormData.customer}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, customer: e.target.value })
                    }
                    placeholder="Full recipient name"
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="text"
                    value={addressFormData.phone}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, phone: e.target.value })
                    }
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Street Address / House / Flat</label>
                <textarea
                  rows="2"
                  required
                  value={addressFormData.street}
                  onChange={(e) =>
                    setAddressFormData({ ...addressFormData, street: e.target.value })
                  }
                  placeholder="Street number, building, floor or apartment..."
                />
              </div>

              <div className="form-row-3">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={addressFormData.city}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, city: e.target.value })
                    }
                    placeholder="City"
                  />
                </div>
                <div className="form-group">
                  <label>State / Region</label>
                  <input
                    type="text"
                    value={addressFormData.state}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, state: e.target.value })
                    }
                    placeholder="State or Region"
                  />
                </div>
                <div className="form-group">
                  <label>ZIP / Pincode</label>
                  <input
                    type="text"
                    value={addressFormData.pincode}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, pincode: e.target.value })
                    }
                    placeholder="ZIP / Postal code"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={addressFormData.country}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, country: e.target.value })
                    }
                    placeholder="Country"
                  />
                </div>
                <div className="form-group">
                  <label>Delivery Landmark / Notes</label>
                  <input
                    type="text"
                    value={addressFormData.notes}
                    onChange={(e) =>
                      setAddressFormData({ ...addressFormData, notes: e.target.value })
                    }
                    placeholder="e.g. Ring doorbell, gate code #1234"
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

      {/* Order Details / Confirmation Slip Modal */}
      {viewingOrder && (() => {
        const orderSummary = getOrderSummary(viewingOrder);
        const isPending = viewingOrder.status?.toLowerCase() === "pending";

        return (
          <div className="modal-backdrop" onClick={() => setViewingOrder(null)}>
            <div className="modal-box order-details-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h3>Order Confirmation Invoice</h3>
                  <span className="modal-subtitle">
                    Order {viewingOrder.id} • Placed on {viewingOrder.date}
                  </span>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setViewingOrder(null)}
                >
                  ✕
                </button>
              </div>

              {isPending && (
                <div className="pending-confirmation-banner">
                  <div>
                    <strong>⚠️ Awaiting Order Confirmation</strong>
                    <p>Confirm this order to generate a tracking number and notify fulfillment.</p>
                  </div>
                  <button
                    type="button"
                    className="btn-confirm-banner"
                    onClick={() => handleQuickConfirm(viewingOrder)}
                  >
                    ✓ Confirm Order Now
                  </button>
                </div>
              )}

              <div className="order-details-grid">
                <div className="details-block">
                  <div className="details-block-header">
                    <h4>Customer & Shipping</h4>
                    <button
                      type="button"
                      className="btn-edit-addr-link"
                      onClick={() => handleOpenAddressModal(viewingOrder)}
                    >
                      ✏️ Edit Address
                    </button>
                  </div>
                  <p><strong>Customer:</strong> {viewingOrder.customer}</p>
                  <p><strong>Email:</strong> {viewingOrder.email || "customer@shopper.com"}</p>
                  {viewingOrder.phone && <p><strong>Phone:</strong> {viewingOrder.phone}</p>}
                  <p><strong>Address:</strong> {viewingOrder.address || "Pending delivery address"}</p>
                  {viewingOrder.deliveryNotes && (
                    <p><strong>Landmark/Notes:</strong> {viewingOrder.deliveryNotes}</p>
                  )}
                </div>

                <div className="details-block">
                  <h4>Payment & Fulfillment</h4>
                  <p>
                    <strong>Payment Mode:</strong>{" "}
                    <span>
                      {getMethodIcon(viewingOrder.paymentMethod)} {viewingOrder.paymentMethod || "Card"}
                    </span>
                  </p>
                  <p>
                    <strong>Payment Status:</strong>{" "}
                    <span className={`payment-badge ${viewingOrder.paymentStatus === "Paid" ? "paid" : "cod"}`}>
                      {viewingOrder.paymentStatus || "Paid"}
                    </span>
                  </p>
                  <p>
                    <strong>Fulfillment Status:</strong>{" "}
                    <span className={`order-status-chip ${viewingOrder.status?.toLowerCase()}`}>
                      {viewingOrder.status}
                    </span>
                  </p>
                  {viewingOrder.trackingNumber && (
                    <p>
                      <strong>Tracking Number:</strong>{" "}
                      <span className="tracking-text">📦 {viewingOrder.trackingNumber}</span>
                    </p>
                  )}
                  {viewingOrder.promoCode && (
                    <p>
                      <strong>Discount Applied:</strong>{" "}
                      <span className="modal-promo-tag">
                        🎟️ {viewingOrder.promoCode} (-{formatUSD(viewingOrder.discountAmount || 0)})
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="order-items-table-wrapper">
                <h4>Order Items</h4>
                <table className="order-invoice-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingOrder.items && viewingOrder.items.length > 0 ? (
                      viewingOrder.items.map((it, idx) => (
                        <tr key={idx}>
                          <td>{it.name}</td>
                          <td>{it.qty}</td>
                          <td>{formatUSD(it.price)}</td>
                          <td className="text-right">{formatUSD(it.price * it.qty)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td>{viewingOrder.product || "Shopper Item"}</td>
                        <td>1</td>
                        <td>{formatUSD(viewingOrder.amount)}</td>
                        <td className="text-right">{formatUSD(viewingOrder.amount)}</td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" className="text-right">Subtotal:</td>
                      <td className="text-right">{formatUSD(orderSummary.subtotal)}</td>
                    </tr>
                    {Number(viewingOrder.discountAmount || 0) > 0 && (
                      <tr>
                        <td colSpan="3" className="text-right text-discount">
                          Coupon Discount ({viewingOrder.promoCode || "Promo"}):
                        </td>
                        <td className="text-right text-discount">
                          - {formatUSD(viewingOrder.discountAmount)}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td colSpan="3" className="text-right"><strong>Grand Total:</strong></td>
                      <td className="text-right"><strong>{formatUSD(orderSummary.grandTotal)}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => window.print()}
                >
                  🖨️ Print Slip
                </button>
                <button
                  type="button"
                  className="modal-btn primary"
                  onClick={() => setViewingOrder(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirm Modal */}
      {deletingOrderId && (
        <div className="modal-backdrop" onClick={() => setDeletingOrderId(null)}>
          <div className="modal-box confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon danger">⚠️</div>
            <h3>Delete Order Record?</h3>
            <p>
              Are you sure you want to permanently delete order <strong>{deletingOrderId}</strong>?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => setDeletingOrderId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-btn danger"
                onClick={() => handleDelete(deletingOrderId)}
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

export default Orders;