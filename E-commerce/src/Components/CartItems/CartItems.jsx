import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartItems.css';
import { ShopContext } from '../../Context/ShopContext';
import { AdminContext } from '../../Context/AdminContext';
import remove_icon from '../Assets/cart_cross_icon.png';
import { formatUSD } from '../../utils/currency';

const CartItems = () => {
  const {
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    appliedCoupon,
    promoError,
    applyPromoCode,
    removePromoCode,
    all_product,
    cartItems,
    removeFromCart,
    placeOrder,
    deliveryMethods,
    paymentMethods,
  } = useContext(ShopContext);

  const { coupons = [], settings = {} } = useContext(AdminContext);

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');
  const [orderMessage, setOrderMessage] = useState('');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Selected Payment Method: 'card', 'upi', 'cod'
  const [paymentMethod, setPaymentMethod] = useState(() => paymentMethods.find((method) => method.enabled)?.id || 'card');
  const [deliveryMethodId, setDeliveryMethodId] = useState('');

  // Customer Delivery & Payment form data
  const [customerDetails, setCustomerDetails] = useState({
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    phone: '+91 98765 43210',
    address: 'Flat 302, Palm Grove Apts, 12th Main Road',
    city: 'Mumbai',
    pincode: '400001',
  });

  // Card Form Data
  const [cardData, setCardData] = useState({
    cardNumber: '4242 4242 4242 4242',
    cardholder: 'Alex Johnson',
    expiry: '12/28',
    cvv: '888',
  });

  // UPI Form Data
  const [upiData, setUpiData] = useState({
    vpa: 'alex@okhdfcbank',
    upiOption: 'id', // 'id' or 'qr'
  });

  const subtotal = getTotalCartAmount();
  const discountAmount = getDiscountAmount();
  const activeDeliveryMethods = deliveryMethods.filter((method) => method.status === 'Active');
  const selectedDelivery = activeDeliveryMethods.find((method) => String(method.id) === String(deliveryMethodId)) || activeDeliveryMethods[0];
  const deliveryCharge = Number(selectedDelivery?.charge || 0);
  const checkoutTotal = Math.max(0, subtotal - discountAmount + deliveryCharge);
  const hasItems = subtotal > 0;

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    if (res.success) {
      setPromoInput('');
    }
  };

  const handleApplyQuickCoupon = (code) => {
    applyPromoCode(code);
  };

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setCustomerDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckoutSubmit = (event) => {
    event.preventDefault();
    setIsProcessing(true);

    const fullAddress = `${customerDetails.address}, ${customerDetails.city} - ${customerDetails.pincode}`;

    let methodLabel = 'Credit/Debit Card';
    let statusLabel = 'Paid';
    let txId = `PAY-CARD-${Date.now()}`;

    if (paymentMethod === 'upi') {
      methodLabel = `UPI (${upiData.vpa || 'Scan & Pay'})`;
      statusLabel = 'Paid';
      txId = `UPI-${Date.now()}`;
    } else if (paymentMethod === 'cod') {
      methodLabel = 'Cash on Delivery';
      statusLabel = 'Cash on Delivery';
      txId = `COD-${Date.now()}`;
    } else if (paymentMethod === 'netbanking') {
      methodLabel = 'Net Banking';
      txId = `NET-${Date.now()}`;
    }

    window.setTimeout(() => {
      const orderPlaced = placeOrder({
        customer: customerDetails.name,
        email: customerDetails.email,
        phone: customerDetails.phone,
        address: fullAddress,
        deliveryMethod: selectedDelivery,
        method: methodLabel,
        status: statusLabel,
        id: txId,
      });

      if (!orderPlaced) return;

      setIsProcessing(false);
      setIsPaymentOpen(false);

      if (paymentMethod === 'cod') {
        setOrderMessage('🎉 Cash on Delivery order placed successfully! Keep exact cash ready upon delivery.');
      } else {
        setOrderMessage(`🎉 Payment of ${formatUSD(checkoutTotal)} successful via ${methodLabel}! Your order has been placed.`);
      }

      window.setTimeout(() => navigate('/order-confirmed'), 400);
    }, 900);
  };

  const openPayment = () => {
    if (!hasItems) return;
    setOrderMessage('');
    setIsPaymentOpen(true);
  };

  const closePayment = () => {
    if (!isProcessing) setIsPaymentOpen(false);
  };

  const paymentAmount = formatUSD(checkoutTotal);
  const activeCoupons = coupons.filter((c) => c.status === 'Active');

  const renderPaymentDialog = () => {
    if (!isPaymentOpen) return null;

    return (
      <div className="payment-overlay" role="presentation" onMouseDown={closePayment}>
        <section
          className="payment-dialog modern"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-title"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="payment-dialog-header">
            <div>
              <p className="payment-eyebrow">Checkout & Payment</p>
              <h2 id="payment-title">Select Payment Method</h2>
            </div>
                <button
              className="payment-close"
              type="button"
              onClick={closePayment}
              disabled={isProcessing}
              aria-label="Close payment dialog"
            >
              ✕
            </button>
          </div>

          {/* Amount Due Bar */}
          <div className="payment-total-bar">
            <div className="total-left">
              <span>Total Payable</span>
              <strong>{paymentAmount}</strong>
            </div>
            {appliedCoupon && (
              <span className="payment-coupon-chip">
                {appliedCoupon.code} applied (-{formatUSD(discountAmount)})
              </span>
            )}
          </div>

          <form className="payment-multi-form" onSubmit={handleCheckoutSubmit}>
            {/* Customer Contact & Delivery Info */}
            <div className="checkout-step-section">
              <h4 className="checkout-step-title">1. Shipping Address</h4>
              <div className="payment-fields-grid">
                <label>
                  Full Name
                  <input
                    name="name"
                    value={customerDetails.name}
                    onChange={handleCustomerChange}
                    required
                    placeholder="Alex Johnson"
                  />
                </label>
                <label>
                  Phone Number
                  <input
                    name="phone"
                    value={customerDetails.phone}
                    onChange={handleCustomerChange}
                    required
                    placeholder="+91 98765 43210"
                  />
                </label>
              </div>

              <label style={{ marginTop: '8px' }}>
                Delivery Street Address
                <input
                  name="address"
                  value={customerDetails.address}
                  onChange={handleCustomerChange}
                  required
                  placeholder="Flat/House No, Building, Street"
                />
              </label>

              <div className="payment-fields-grid" style={{ marginTop: '8px' }}>
                <label>
                  City
                  <input
                    name="city"
                    value={customerDetails.city}
                    onChange={handleCustomerChange}
                    required
                    placeholder="Mumbai"
                  />
                </label>
                <label>
                  Pincode
                  <input
                    name="pincode"
                    value={customerDetails.pincode}
                    onChange={handleCustomerChange}
                    required
                    placeholder="400001"
                  />
                </label>
              </div>
            </div>

            <div className="checkout-step-section">
              <h4 className="checkout-step-title">2. Choose Delivery Method</h4>
              <div className="payment-methods-tabs">
                {activeDeliveryMethods.map((method) => <label key={method.id} className="payment-method-tab active">
                  <input type="radio" name="deliveryMethod" checked={String(selectedDelivery?.id) === String(method.id)} onChange={() => setDeliveryMethodId(method.id)} />
                  <div className="method-text"><strong>{method.name} - {formatUSD(method.charge)}</strong><span>{method.estimate}</span></div>
                </label>)}
              </div>
            </div>

            {/* Payment Method Selector Tabs */}
            <div className="checkout-step-section">
              <h4 className="checkout-step-title">3. Choose Payment Mode</h4>
              <div className="payment-methods-tabs">
                {paymentMethods.find((method) => method.id === 'card')?.enabled && <button
                  type="button"
                  className={`payment-method-tab ${paymentMethod === 'card' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <span className="method-icon">💳</span>
                  <div className="method-text">
                    <strong>Credit / Debit Card</strong>
                    <span>Visa, MasterCard, RuPay</span>
                  </div>
                </button>}

                {paymentMethods.find((method) => method.id === 'upi')?.enabled && <button
                  type="button"
                  className={`payment-method-tab ${paymentMethod === 'upi' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  <span className="method-icon">📱</span>
                  <div className="method-text">
                    <strong>UPI & QR Code</strong>
                    <span>GPay, PhonePe, Paytm, BHIM</span>
                  </div>
                </button>}

                {paymentMethods.find((method) => method.id === 'cod')?.enabled && settings.allowCOD !== false && <button
                  type="button"
                  className={`payment-method-tab ${paymentMethod === 'cod' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <span className="method-icon">💵</span>
                  <div className="method-text">
                    <strong>Cash on Delivery (COD)</strong>
                    <span>Pay cash at your doorstep</span>
                  </div>
                </button>}
                {paymentMethods.find((method) => method.id === 'netbanking')?.enabled && <button type="button" className={`payment-method-tab ${paymentMethod === 'netbanking' ? 'active' : ''}`} onClick={() => setPaymentMethod('netbanking')}><span className="method-icon">🏦</span><div className="method-text"><strong>Net Banking</strong><span>All major banks</span></div></button>}
              </div>
            </div>

            {/* Dynamic Payment Method Fields */}
            <div className="checkout-method-body">
              {/* 1. Card Payment View */}
              {paymentMethod === 'card' && (
                <div className="method-details-box card-box">
                  <div className="card-logos-row">
                    <span className="card-chip-brand">VISA</span>
                    <span className="card-chip-brand">MasterCard</span>
                    <span className="card-chip-brand">RuPay</span>
                    <span className="card-chip-brand">Amex</span>
                  </div>

                  <label>
                    Cardholder Name
                    <input
                      name="cardholder"
                      value={cardData.cardholder}
                      onChange={(e) => setCardData({ ...cardData, cardholder: e.target.value })}
                      required
                      placeholder="Alex Johnson"
                    />
                  </label>

                  <label style={{ marginTop: '8px' }}>
                    Card Number
                    <input
                      name="cardNumber"
                      value={cardData.cardNumber}
                      onChange={(e) => setCardData({ ...cardData, cardNumber: e.target.value })}
                      required
                      placeholder="4242 4242 4242 4242"
                      maxLength="19"
                    />
                  </label>

                  <div className="payment-fields-grid" style={{ marginTop: '8px' }}>
                    <label>
                      Expiry (MM/YY)
                      <input
                        name="expiry"
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                        required
                        placeholder="12/28"
                        maxLength="5"
                      />
                    </label>
                    <label>
                      CVV
                      <input
                        name="cvv"
                        type="password"
                        value={cardData.cvv}
                        onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                        required
                        placeholder="888"
                        maxLength="4"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* 2. UPI Payment View */}
              {paymentMethod === 'upi' && (
                <div className="method-details-box upi-box">
                  <div className="upi-options-tabs">
                    <button
                      type="button"
                      className={`upi-sub-tab ${upiData.upiOption === 'id' ? 'active' : ''}`}
                      onClick={() => setUpiData({ ...upiData, upiOption: 'id' })}
                    >
                      UPI ID / VPA
                    </button>
                    <button
                      type="button"
                      className={`upi-sub-tab ${upiData.upiOption === 'qr' ? 'active' : ''}`}
                      onClick={() => setUpiData({ ...upiData, upiOption: 'qr' })}
                    >
                      Scan QR Code
                    </button>
                  </div>

                  {upiData.upiOption === 'id' ? (
                    <div className="upi-id-form">
                      <label>
                        Enter UPI ID (VPA)
                        <input
                          type="text"
                          value={upiData.vpa}
                          onChange={(e) => setUpiData({ ...upiData, vpa: e.target.value })}
                          required
                          placeholder="yourname@okhdfcbank"
                        />
                      </label>
                      <div className="upi-apps-icons">
                        <span className="upi-app-pill">Google Pay</span>
                        <span className="upi-app-pill">PhonePe</span>
                        <span className="upi-app-pill">Paytm</span>
                        <span className="upi-app-pill">BHIM</span>
                      </div>
                      <p className="upi-help-text">A payment approval request will be simulated on your UPI App.</p>
                    </div>
                  ) : (
                    <div className="upi-qr-view">
                      <div className="simulated-qr-box">
                        <div className="qr-graphic">
                          <div className="qr-pattern">
                            <span>[ 🔳 QR CODE ]</span>
                            <strong>{paymentAmount}</strong>
                          </div>
                        </div>
                        <p>Scan with any UPI App to pay <strong>{paymentAmount}</strong></p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. Cash on Delivery View */}
              {paymentMethod === 'cod' && (
                <div className="method-details-box cod-box">
                  <div className="cod-notice">
                    <span className="cod-icon">💵</span>
                    <div>
                      <strong>Pay Cash on Delivery</strong>
                      <p>You can pay via cash or card to the delivery executive upon arrival at your doorstep.</p>
                    </div>
                  </div>
                  <div className="cod-summary-line">
                    <span>Cash Due at Delivery:</span>
                    <strong>{paymentAmount}</strong>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <button className="payment-submit-btn" type="submit" disabled={isProcessing}>
              {isProcessing
                ? 'Confirming order...'
                : paymentMethod === 'cod'
                ? `Place Order (Pay ${paymentAmount} on Delivery)`
                : `Pay ${paymentAmount} Now`}
            </button>

            <p className="payment-secure-badge">
              🔒 256-Bit Encrypted & Verified Static Checkout
            </p>
          </form>
        </section>
      </div>
    );
  };

  const checkoutButtonLabel = hasItems ? 'PROCEED TO CHECKOUT' : 'YOUR CART IS EMPTY';

  return (
    <div className="cartitems">
      <div className="cartitems-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Price</p>
        <p>Quantity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>
      <hr />
      {all_product.map(
        (product) =>
          cartItems[product.id] > 0 && (
            <div key={product.id}>
              <div className="cartitems-format">
                <img src={product.image} alt={product.name} className="carticon-product-icon" />
                <p>{product.name}</p>
                <p>{formatUSD(product.new_price)}</p>
                <button className="cartitems-quantity" type="button">
                  {cartItems[product.id]}
                </button>
                <p>{formatUSD(product.new_price * cartItems[product.id])}</p>
                <img
                  className="cartitems-remove-icon"
                  src={remove_icon}
                  onClick={() => removeFromCart(product.id)}
                  alt="Remove item"
                />
              </div>
              <hr />
            </div>
          )
      )}

      <div className="cartitems-down">
        {/* Cart Totals Box */}
        <div className="cartitems-total">
          <h1>Cart Totals</h1>
          <div>
            <div className="cartitems-total-item">
              <p>Subtotal</p>
              <p>{formatUSD(subtotal)}</p>
            </div>
            <hr />

            {/* Discount Line Item */}
            {appliedCoupon && (
              <>
                <div className="cartitems-total-item discount-line">
                  <div className="discount-tag-box">
                    <span className="discount-label">Discount ({appliedCoupon.code})</span>
                    <span className="discount-tag">
                      {appliedCoupon.discountType === 'percentage'
                        ? `${appliedCoupon.discountValue}% OFF`
                        : `${formatUSD(discountAmount)} OFF`}
                    </span>
                  </div>
                  <strong className="discount-amount">- {formatUSD(discountAmount)}</strong>
                </div>
                <hr />
              </>
            )}

            <div className="cartitems-total-item">
              <p>Delivery Charge</p>
              <p>{formatUSD(deliveryCharge)}</p>
            </div>
            <hr />

            <div className="cartitems-total-item final-total">
              <h3>Total</h3>
              <h3>{formatUSD(checkoutTotal)}</h3>
            </div>
          </div>

          <button type="button" disabled={!hasItems} onClick={openPayment}>
            {checkoutButtonLabel}
          </button>
          {orderMessage && (
            <p className="order-message" role="status">
              {orderMessage}
            </p>
          )}
        </div>

        {/* Promo Code & Discounts Box */}
        <div className="cartitems-promocode">
          <p className="promocode-title">Have a Promo Code or Voucher?</p>

          {/* Applied Coupon Card */}
          {appliedCoupon ? (
            <div className="applied-coupon-card">
              <div className="applied-coupon-info">
                <div className="applied-check-icon">✓</div>
                <div>
                  <strong>{appliedCoupon.code}</strong>
                  <span>
                    {appliedCoupon.description ||
                      `${appliedCoupon.discountValue}${
                        appliedCoupon.discountType === 'percentage' ? '%' : '$'
                      } discount active`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn-remove-coupon"
                onClick={removePromoCode}
                title="Remove Promo Code"
              >
                Remove ✕
              </button>
            </div>
          ) : (
            <form onSubmit={handlePromoSubmit} className="cartitems-promobox">
              <input
                type="text"
                placeholder="Enter promo code (e.g. SHOPPER20)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button type="submit">Apply Code</button>
            </form>
          )}

          {promoError && <p className="promo-error-message">{promoError}</p>}

          {/* Available Offers Quick Pills */}
          {!appliedCoupon && activeCoupons.length > 0 && (
            <div className="available-coupons-section">
              <span className="available-coupons-label">Available Store Coupons:</span>
              <div className="coupons-chips-list">
                {activeCoupons.map((c) => (
                  <div key={c.id || c.code} className="coupon-chip">
                    <div className="chip-code-info">
                      <span className="chip-code">{c.code}</span>
                      <span className="chip-desc">
                        {c.discountType === 'percentage'
                          ? `${c.discountValue}% OFF`
                          : `$${c.discountValue} OFF`}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn-chip-apply"
                      onClick={() => handleApplyQuickCoupon(c.code)}
                    >
                      Apply
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      {renderPaymentDialog()}
    </div>
  );
};

export default CartItems;
