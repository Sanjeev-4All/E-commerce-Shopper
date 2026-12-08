import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const formatMoney = (value) => {
  const safeValue = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeValue);
};

const OrderConfirmation = () => {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      const savedOrder = JSON.parse(localStorage.getItem('latestOrder') || 'null');
      setOrder(savedOrder);
    } catch {
      setOrder(null);
    }
  }, []);

  const orderId = order?.id || 'ORD-NEW';
  const totalAmount = order?.amount || 0;

  return (
    <div style={{
      maxWidth: 780,
      margin: '48px auto',
      padding: '32px 20px 48px',
      textAlign: 'center',
      color: '#1f2937',
    }}>
      <div style={{
        width: 92,
        height: 92,
        borderRadius: '50%',
        background: '#dff7e8',
        margin: '0 auto 24px',
        display: 'grid',
        placeItems: 'center',
        fontSize: 42,
      }}>
        ✓
      </div>

      <p style={{
        margin: 0,
        color: '#16a34a',
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
      }}>
        Order confirmed
      </p>

      <h1 style={{ fontSize: '2.2rem', margin: '12px 0 12px' }}>Thank you for shopping with Shopper</h1>

      <p style={{ fontSize: '1.05rem', color: '#4b5563', margin: '0 auto 28px', maxWidth: 560 }}>
        Your order <strong>{orderId}</strong> has been placed successfully. We will prepare your shipment and keep you updated as it moves to delivery.
      </p>

      <div style={{
        background: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: 16,
        padding: 22,
        margin: '0 auto 28px',
        maxWidth: 520,
        textAlign: 'left',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
          <span style={{ color: '#6b7280' }}>Customer</span>
          <strong>{order?.customer || 'Guest Customer'}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
          <span style={{ color: '#6b7280' }}>Shipping to</span>
          <strong>{order?.address || 'Delivery address pending'}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ color: '#6b7280' }}>Total paid</span>
          <strong>{formatMoney(totalAmount)}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
        <Link to="/" style={{
          display: 'inline-block',
          background: '#1d4ed8',
          color: '#fff',
          textDecoration: 'none',
          padding: '12px 20px',
          borderRadius: 10,
          fontWeight: 600,
        }}>
          Continue Shopping
        </Link>

        <Link to="/admin/login" style={{
          display: 'inline-block',
          background: '#111827',
          color: '#fff',
          textDecoration: 'none',
          padding: '12px 20px',
          borderRadius: 10,
          fontWeight: 600,
        }}>
          Go to Admin Panel
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
