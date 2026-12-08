import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AdminContext } from "../Context/AdminContext";
import { formatUSD } from "../utils/currency";
import "./OrderPages.css";

const MyOrders = () => {
  const { orders = [] } = useContext(AdminContext);
  const [search, setSearch] = useState("");
  const visibleOrders = orders.filter((order) => order.id.toLowerCase().includes(search.toLowerCase()));
  return <main className="order-page"><div className="order-page-heading"><h1>My Orders</h1><p>View your recent Shopper purchases.</p></div><input className="order-search" placeholder="Search by Order ID" value={search} onChange={(e) => setSearch(e.target.value)} /><div className="orders-list">
    {visibleOrders.map((order) => <article className="order-list-row" key={order.id}><div><strong>{order.id}</strong><span>{order.date || order.placedAt}</span></div><div><span>{order.paymentMethod}</span><span>{order.deliveryMethod || "Standard Delivery"}</span></div><strong>{formatUSD(order.amount)}</strong><span className="order-status">{order.status}</span><div className="order-actions"><Link to={`/orders/${order.id}`}>View Details</Link><Link to={`/orders/${order.id}`}>Invoice</Link></div></article>)}
    {visibleOrders.length === 0 && <p className="order-empty">No orders found.</p>}
  </div></main>;
};
export default MyOrders;
