import React, { useContext, useState } from "react";
import { AdminContext } from "../../../Context/AdminContext";
import "./Settings.css";

const Settings = () => {
  const { settings, updateSettings, resetToDefaultData } = useContext(AdminContext);

  const [formData, setFormData] = useState({
    storeName: settings.storeName || "Shopper",
    storeEmail: settings.storeEmail || "support@shopper.com",
    currency: settings.currency || "USD",
    phone: settings.phone || "+1 (800) 123-4567",
    address: settings.address || "100 Fashion Blvd, Suite 500, New York, NY",
    freeShippingThreshold: settings.freeShippingThreshold || 100,
    taxRate: settings.taxRate || 8,
    lowStockThreshold: settings.lowStockThreshold || 10,
    emailNotifications: settings.emailNotifications ?? true,
    orderAlerts: settings.orderAlerts ?? true,
    stockAlerts: settings.stockAlerts ?? true,
    allowCOD: settings.allowCOD ?? true,
    allowCustomerCancellation: settings.allowCustomerCancellation ?? true,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    updateSettings({
      ...formData,
      freeShippingThreshold: Number(formData.freeShippingThreshold),
      taxRate: Number(formData.taxRate),
      lowStockThreshold: Number(formData.lowStockThreshold),
    });
    showToast("Store settings saved successfully!");
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }
    showToast("Admin password updated successfully!");
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const handleResetData = () => {
    if (
      window.confirm(
        "Are you sure you want to reset all data back to the default static mock state? All your custom modifications in localStorage will be replaced."
      )
    ) {
      resetToDefaultData();
      showToast("Reset to default static demo data complete!");
    }
  };

  return (
    <div className="admin-settings-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      <div className="settings-header">
        <div>
          <h2>Store Configuration & Settings</h2>
          <p>Manage your store profile, order rules, notification preferences, and demo data</p>
        </div>
      </div>

      <div className="settings-layout">
        {/* Left Column: General & Notification Settings */}
        <div className="settings-main-col">
          {/* General Store Settings Card */}
          <form onSubmit={handleSaveGeneral} className="settings-card">
            <div className="card-title-row">
              <div className="card-icon">🏬</div>
              <div>
                <h3>Store Profile & Regional Rules</h3>
                <p>Information visible to customers and used for tax & shipping calculations</p>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Store Name</label>
                <input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleFieldChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Support Email</label>
                <input
                  type="email"
                  name="storeEmail"
                  value={formData.storeEmail}
                  onChange={handleFieldChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFieldChange}
                />
              </div>
              <div className="form-group">
                <label>Primary Currency</label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleFieldChange}
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Store Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleFieldChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Free Shipping Minimum ($)</label>
                <input
                  type="number"
                  min="0"
                  name="freeShippingThreshold"
                  value={formData.freeShippingThreshold}
                  onChange={handleFieldChange}
                />
              </div>
              <div className="form-group">
                <label>Default Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  name="taxRate"
                  value={formData.taxRate}
                  onChange={handleFieldChange}
                />
              </div>
            </div>

            <div className="card-divider" />

            <div className="card-title-row">
              <div className="card-icon">🔔</div>
              <div>
                <h3>Notifications & Alerts</h3>
                <p>Configure which automated alerts you receive</p>
              </div>
            </div>

            <div className="toggles-list">
              <label className="toggle-item">
                <input type="checkbox" name="allowCOD" checked={formData.allowCOD} onChange={handleFieldChange} />
                <div className="toggle-text"><strong>Allow Cash on Delivery</strong><span>Show COD as a checkout payment option</span></div>
              </label>
              <label className="toggle-item">
                <input type="checkbox" name="allowCustomerCancellation" checked={formData.allowCustomerCancellation} onChange={handleFieldChange} />
                <div className="toggle-text"><strong>Allow Customer Cancellation</strong><span>Allow customers to request cancellation before shipping</span></div>
              </label>
              <label className="toggle-item">
                <input
                  type="checkbox"
                  name="orderAlerts"
                  checked={formData.orderAlerts}
                  onChange={handleFieldChange}
                />
                <div className="toggle-text">
                  <strong>New Order Notifications</strong>
                  <span>Send instant alert notifications for new customer orders</span>
                </div>
              </label>

              <label className="toggle-item">
                <input
                  type="checkbox"
                  name="stockAlerts"
                  checked={formData.stockAlerts}
                  onChange={handleFieldChange}
                />
                <div className="toggle-text">
                  <strong>Low Stock Warnings</strong>
                  <span>Alert when products fall below inventory threshold</span>
                </div>
              </label>

              <label className="toggle-item">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={formData.emailNotifications}
                  onChange={handleFieldChange}
                />
                <div className="toggle-text">
                  <strong>Customer Feedback & Inquiries</strong>
                  <span>Receive customer message summaries</span>
                </div>
              </label>
            </div>

            <div className="card-actions">
              <button type="submit" className="btn-save-settings">
                Save Store Settings
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Security & Demo Data Management */}
        <div className="settings-side-col">
          {/* Password Change Simulation */}
          <form onSubmit={handlePasswordChange} className="settings-card">
            <div className="card-title-row">
              <div className="card-icon">🔒</div>
              <div>
                <h3>Admin Credentials</h3>
                <p>Update administrator password</p>
              </div>
            </div>

            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="••••••"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                required
              />
            </div>

            <button type="submit" className="btn-update-pwd">
              Update Password
            </button>
          </form>

          {/* Reset Demo Data Card */}
          <div className="settings-card danger-zone">
            <div className="card-title-row">
              <div className="card-icon danger">🔄</div>
              <div>
                <h3>Demo Data Reset</h3>
                <p>Restore the full static sample product catalog, orders, and customer lists</p>
              </div>
            </div>

            <p className="danger-desc">
              If you want to reset all products, orders, categories, and customers back to the initial sample dataset, click the button below.
            </p>

            <button
              type="button"
              className="btn-reset-demo"
              onClick={handleResetData}
            >
              Reset to Initial Mock Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
