import React, { useContext, useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AdminContext } from "../../../Context/AdminContext";
import { clearAdminSession } from "../../../utils/jwtAuth";
import "./AdminNavbar.css";

const AdminNavbar = ({ setIsOpen }) => {
  const { notifications, markAllNotificationsAsRead, clearNotifications } = useContext(AdminContext);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/admin/dashboard")) return "Dashboard Overview";
    if (path.includes("/admin/products")) return "Product Catalog";
    if (path.includes("/admin/add-product")) return "Create New Product";
    if (path.includes("/admin/orders")) return "Orders & Fulfillment";
    if (path.includes("/admin/order-history")) return "Order History";
    if (path.includes("/admin/delivery-methods")) return "Delivery Methods";
    if (path.includes("/admin/payment-methods")) return "Payment Methods";
    if (path.includes("/admin/coupons")) return "Discounts & Promo Codes";
    if (path.includes("/admin/users")) return "Customer Directory";
    if (path.includes("/admin/categories")) return "Categories Management";
    if (path.includes("/admin/settings")) return "Store Settings";
    return "Admin Workspace";
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearAdminSession();
    navigate("/admin/login");
  };

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          className="admin-sidebar-toggle"
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Toggle navigation menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        <div className="admin-header-breadcrumb">
          <span className="admin-breadcrumb-root">Admin</span>
          <span className="admin-breadcrumb-sep">/</span>
          <h1 className="admin-breadcrumb-current">{getPageTitle()}</h1>
        </div>
      </div>

      <div className="admin-header-right">
        {/* View Storefront button */}
        <Link to="/" className="admin-view-store-btn" title="Go to Storefront">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
          <span>View Store</span>
        </Link>

        {/* Notifications Popover */}
        <div className="admin-dropdown-wrapper" ref={notifRef}>
          <button
            type="button"
            className="admin-icon-button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            {unreadCount > 0 && <span className="admin-badge-dot">{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div className="admin-dropdown-menu admin-notifications-dropdown">
              <div className="admin-dropdown-header">
                <h3>Notifications</h3>
                <div className="admin-dropdown-actions">
                  <button type="button" onClick={markAllNotificationsAsRead} className="admin-dropdown-link">
                    Mark all read
                  </button>
                  <button type="button" onClick={clearNotifications} className="admin-dropdown-link danger">
                    Clear
                  </button>
                </div>
              </div>
              <div className="admin-notifications-list">
                {notifications.length === 0 ? (
                  <p className="admin-empty-dropdown">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`admin-notification-item ${n.read ? "read" : "unread"}`}>
                      <div className={`admin-notif-icon ${n.type || "info"}`}>
                        {n.type === "order" ? "🛍️" : n.type === "stock" ? "⚠️" : n.type === "user" ? "👤" : n.type === "coupon" ? "🏷️" : "🔔"}
                      </div>
                      <div className="admin-notif-body">
                        <strong>{n.title}</strong>
                        <p>{n.message}</p>
                        <span className="admin-notif-time">{n.time}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="admin-dropdown-wrapper" ref={profileRef}>
          <button
            type="button"
            className="admin-profile-btn"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
          >
            <div className="admin-avatar">SA</div>
            <div className="admin-profile-info">
              <span className="admin-profile-name">Shopper Admin</span>
              <span className="admin-profile-role">Super Admin</span>
            </div>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          {showProfileMenu && (
            <div className="admin-dropdown-menu admin-profile-dropdown">
              <div className="admin-profile-dropdown-header">
                <div className="admin-avatar large">SA</div>
                <div>
                  <h4>Shopper Admin</h4>
                  <p>admin@gmail.com</p>
                </div>
              </div>
              <div className="admin-dropdown-divider" />
              <Link
                to="/admin/settings"
                className="admin-dropdown-item"
                onClick={() => setShowProfileMenu(false)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                </svg>
                <span>Store Settings</span>
              </Link>
              <Link
                to="/"
                className="admin-dropdown-item"
                onClick={() => setShowProfileMenu(false)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <span>Storefront Home</span>
              </Link>
              <div className="admin-dropdown-divider" />
              <button
                type="button"
                className="admin-dropdown-item danger"
                onClick={handleLogout}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
