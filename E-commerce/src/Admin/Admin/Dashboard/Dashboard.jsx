import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AdminContext } from "../../../Context/AdminContext";
import { formatUSD } from "../../../utils/currency";
import "./Dashboard.css";

const Dashboard = () => {
  const { products, orders, users, updateOrderStatus } = useContext(AdminContext);

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.amount || 0), 0);
  const pendingOrders = orders.filter(
    (order) => order.status === "Pending" || order.status === "Processing"
  ).length;
  const lowStockProducts = products.filter(
    (product) => Number(product.stock) > 0 && Number(product.stock) <= 10
  ).length;
  const recentOrders = [...orders].slice(0, 5);

  return (
    <div className="admin-dashboard-page">
      <div className="dash-hero">
        <div className="dash-hero-text">
          <h2>Welcome back, Admin</h2>
          <p>Your store summary is ready.</p>
        </div>

        <div className="dash-hero-actions">
          <Link to="/admin/add-product" className="dash-btn primary">
            Add Product
          </Link>
          <Link to="/admin/orders" className="dash-btn secondary">
            Orders
          </Link>
        </div>
      </div>

      <div className="dash-metrics-grid">
        <div className="dash-metric-card revenue">
          <div className="metric-header">
            <span className="metric-title">Revenue</span>
            <div className="metric-icon">💰</div>
          </div>
          <div className="metric-value">{formatUSD(totalRevenue)}</div>
          <div className="metric-footer positive">
            <span className="metric-trend">+14.8%</span>
          </div>
        </div>

        <div className="dash-metric-card orders">
          <div className="metric-header">
            <span className="metric-title">Orders</span>
            <div className="metric-icon">📦</div>
          </div>
          <div className="metric-value">{orders.length}</div>
          <div className="metric-footer positive">
            <span className="metric-subtext">{pendingOrders} pending</span>
          </div>
        </div>

        <div className="dash-metric-card products">
          <div className="metric-header">
            <span className="metric-title">Products</span>
            <div className="metric-icon">🛍️</div>
          </div>
          <div className="metric-value">{products.length}</div>
          <div className="metric-footer">
            <span className="metric-badge-alert warning">{lowStockProducts} low stock</span>
          </div>
        </div>

        <div className="dash-metric-card users">
          <div className="metric-header">
            <span className="metric-title">Customers</span>
            <div className="metric-icon">👥</div>
          </div>
          <div className="metric-value">{users.length}</div>
          <div className="metric-footer positive">
            <span className="metric-subtext">Active users</span>
          </div>
        </div>
      </div>

      <div className="dash-tables-row">
        <div className="dash-card recent-orders-card">
          <div className="dash-card-header">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest customer orders</p>
            </div>
            <Link to="/admin/orders" className="dash-link-more">
              View all
            </Link>
          </div>

          <div className="table-responsive">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td><span className="order-id-badge">{order.id}</span></td>
                    <td>
                      <div className="customer-cell">
                        <strong>{order.customer}</strong>
                        <span>{order.date}</span>
                      </div>
                    </td>
                    <td><strong className="order-amount-text">{formatUSD(order.amount)}</strong></td>
                    <td>
                      <select
                        className="quick-status-select"
                        value={order.status}
                        onChange={(event) => updateOrderStatus(order.id, event.target.value)}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dash-card top-products-card">
          <div className="dash-card-header">
            <div>
              <h3>Quick Actions</h3>
              <p>Manage store faster</p>
            </div>
          </div>

          <div className="top-products-list">
            <Link to="/admin/products" className="admin-dropdown-item">Manage Products</Link>
            <Link to="/admin/add-product" className="admin-dropdown-item">Add New Product</Link>
            <Link to="/admin/coupons" className="admin-dropdown-item">Coupons</Link>
            <Link to="/admin/settings" className="admin-dropdown-item">Store Settings</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
