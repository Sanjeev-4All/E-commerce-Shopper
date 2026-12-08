import React, { useContext, useState, useMemo } from "react";
import { AdminContext } from "../../Context/AdminContext";
import { formatUSD } from "../../utils/currency";
import "./Users Page.css";

const Users = () => {
  const { users, addUser, deleteUser, toggleUserStatus } = useContext(AdminContext);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const [newUserForm, setNewUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Customer",
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const q = search.toLowerCase();
      const matchesSearch =
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (user.phone && user.phone.includes(q));

      const matchesRole =
        roleFilter === "all" || user.role.toLowerCase() === roleFilter.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newUserForm.name || !newUserForm.email) return;

    addUser(newUserForm);
    setNewUserForm({ name: "", email: "", phone: "", role: "Customer" });
    setShowAddModal(false);
    showToast(`Added new user "${newUserForm.name}"!`);
  };

  const handleDelete = (userId) => {
    deleteUser(userId);
    setDeletingUserId(null);
    showToast("User removed.");
  };

  return (
    <div className="admin-users-page">
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Header */}
      <div className="users-header">
        <div>
          <h2>Customers & Accounts</h2>
          <p>Manage registered store customers, staff roles, and account statuses ({users.length} total)</p>
        </div>
        <button
          type="button"
          className="btn-add-user"
          onClick={() => setShowAddModal(true)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Add New Customer</span>
        </button>
      </div>

      {/* Controls */}
      <div className="users-controls-card">
        <div className="users-search-wrapper">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Search users by name, email, or phone..."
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

        <div className="users-filter-group">
          <label>Role:</label>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="Customer">Customer</option>
            <option value="Super Admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-card">
        {filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <div className="empty-icon">👥</div>
            <h3>No users found</h3>
            <p>No customer accounts match your search.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact Info</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const initials = user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  const isActive = user.status === "Active";

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="user-profile-cell">
                          <div className={`user-avatar-circle ${user.role === "Super Admin" ? "admin" : ""}`}>
                            {initials || "U"}
                          </div>
                          <div className="user-name-box">
                            <strong>{user.name}</strong>
                            <span className="user-id-sub">ID: #{user.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="user-contact-box">
                          <span className="user-email">{user.email}</span>
                          <span className="user-phone">{user.phone || "No phone"}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`role-badge ${user.role === "Super Admin" ? "admin" : "customer"}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <span className="user-joined-text">{user.joined || "2026-08-01"}</span>
                      </td>
                      <td>
                        <strong className="user-orders-count">{user.ordersCount || 0}</strong>
                      </td>
                      <td>
                        <strong className="user-spent-text">{formatUSD(user.totalSpent || 0)}</strong>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`status-toggle-btn ${isActive ? "active" : "inactive"}`}
                          onClick={() => toggleUserStatus(user.id)}
                          title="Click to toggle status"
                        >
                          <span className="status-toggle-dot" />
                          {user.status || "Active"}
                        </button>
                      </td>
                      <td>
                        <div className="table-actions">
                          {user.role !== "Super Admin" && (
                            <button
                              type="button"
                              className="action-btn delete"
                              onClick={() => setDeletingUserId(user.id)}
                              title="Delete User"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              </svg>
                            </button>
                          )}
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

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Customer Account</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setShowAddModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  placeholder="alex@example.com"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  >
                    <option value="Customer">Customer</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn primary">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {deletingUserId && (
        <div className="modal-backdrop" onClick={() => setDeletingUserId(null)}>
          <div className="modal-box confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon danger">⚠️</div>
            <h3>Delete User Account?</h3>
            <p>
              Are you sure you want to remove this user from the customer directory?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="modal-btn secondary"
                onClick={() => setDeletingUserId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-btn danger"
                onClick={() => handleDelete(deletingUserId)}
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

export default Users;