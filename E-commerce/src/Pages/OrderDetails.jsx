import { useContext } from "react";
import { Link, useParams } from "react-router-dom";
import { AdminContext } from "../Context/AdminContext";
import { formatUSD } from "../utils/currency";
import "./OrderPages.css";

const OrderDetails = () => {
  const { id } = useParams();
  const { orders = [] } = useContext(AdminContext);
  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <main className="order-page">
        <div className="order-detail-card">
          <h1>Order not found</h1>
          <p>We could not find order {id}.</p>
          <Link to="/orders">Back to orders</Link>
        </div>
      </main>
    );
  }

  const items = order.items || [];
  const subtotal = Number(order.subtotal ?? order.amount ?? 0);
  const discount = Number(order.discountAmount || 0);

  return (
    <main className="order-page">
      <div className="order-page-heading">
        <div>
          <h1>Order {order.id}</h1>
          <p>{order.date || order.placedAt}</p>
        </div>
        <Link to="/orders">Back to orders</Link>
      </div>
      <section className="order-detail-card">
        <div className="detail-grid">
          <div><h3>Status</h3><p>{order.status}</p></div>
          <div><h3>Payment</h3><p>{order.paymentMethod || "Card"} · {order.paymentStatus || "Paid"}</p></div>
          <div><h3>Shipping address</h3><p>{order.address || "Address unavailable"}</p></div>
        </div>
        <h2>Items</h2>
        {items.length > 0 ? items.map((item) => (
          <div className="detail-item" key={`${item.id}-${item.name}`}>
            <span>{item.name} x{item.qty}</span>
            <strong>{formatUSD(Number(item.price || 0) * Number(item.qty || 1))}</strong>
          </div>
        )) : <p>No item details available.</p>}
        <div className="detail-total">
          <span>Subtotal</span><strong>{formatUSD(subtotal)}</strong>
          <span>Discount</span><strong>-{formatUSD(discount)}</strong>
          <span>Total</span><strong>{formatUSD(order.amount)}</strong>
        </div>
      </section>
    </main>
  );
};

export default OrderDetails;
