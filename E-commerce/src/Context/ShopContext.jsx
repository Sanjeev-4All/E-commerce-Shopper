import { createContext, useContext, useState } from 'react';
import all_product from '../Components/Assets/all_product';
import { AdminContext } from './AdminContext';
import { convertUsdToUsd } from '../utils/currency';

export const ShopContext = createContext(null);

const getDefaultCart = () => {
  const cart = {};
  for (let index = 0; index < all_product.length; index++) {
    cart[index] = 0;
  }
  return cart;
};

export const ShopContextProvider = (props) => {
  const { products: adminProducts, addOrder, coupons = [], deliveryMethods = [], paymentMethods = [] } = useContext(AdminContext);
  const products = adminProducts.map((product) => ({
    ...product,
    category: product.category?.toLowerCase() === 'kids' ? 'kid' : product.category?.toLowerCase(),
    new_price: Number(product.price || 0),
    old_price: product.old_price
      ? Number(product.old_price)
      : Number(product.price || 0),
  }));

  const [cartItems, setCartItems] = useState(getDefaultCart());
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoError, setPromoError] = useState('');

  const addToCart = (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }));
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => ({ ...prev, [itemId]: Math.max((prev[itemId] || 0) - 1, 0) }));
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;

    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = products.find((product) => product.id === Number(item));
        if (itemInfo) {
          totalAmount += itemInfo.new_price * cartItems[item];
        }
      }
    }

    return totalAmount;
  };

  const getTotalCartItems = () => {
    let totalItem = 0;

    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        totalItem += cartItems[item];
      }
    }

    return totalItem;
  };

  const getDiscountAmount = () => {
    const subtotal = getTotalCartAmount();
    if (!appliedCoupon || subtotal <= 0) return 0;

    if (appliedCoupon.discountType === 'percentage') {
      return Math.round((subtotal * appliedCoupon.discountValue) / 100);
    } else {
      const flatUsd = convertUsdToUsd(appliedCoupon.discountValue);
      return Math.min(subtotal, flatUsd);
    }
  };

  const getFinalCartAmount = () => {
    const subtotal = getTotalCartAmount();
    const discount = getDiscountAmount();
    return Math.max(0, subtotal - discount);
  };

  const applyPromoCode = (codeStr) => {
    setPromoError('');
    if (!codeStr || !codeStr.trim()) {
      setPromoError('Please enter a promo code.');
      return { success: false, message: 'Please enter a promo code.' };
    }

    const cleanedCode = codeStr.trim().toUpperCase();
    const foundCoupon = coupons.find(
      (c) => c.code.toUpperCase() === cleanedCode
    );

    if (!foundCoupon) {
      const msg = `Invalid code "${cleanedCode}". Try SHOPPER20 or WELCOME10.`;
      setPromoError(msg);
      return { success: false, message: msg };
    }

    if (foundCoupon.status !== 'Active') {
      const msg = `Promo code "${cleanedCode}" is currently inactive.`;
      setPromoError(msg);
      return { success: false, message: msg };
    }

    const subtotal = getTotalCartAmount();
    const minSpendUsd = convertUsdToUsd(foundCoupon.minSpend || 0);

    if (subtotal < minSpendUsd) {
      const msg = `Order subtotal must be at least $${minSpendUsd.toLocaleString("en-US")} to use this code.`;
      setPromoError(msg);
      return { success: false, message: msg };
    }

    setAppliedCoupon(foundCoupon);
    setPromoError('');
    return {
      success: true,
      coupon: foundCoupon,
      message: `Promo code ${foundCoupon.code} applied successfully!`,
    };
  };

  const removePromoCode = () => {
    setAppliedCoupon(null);
    setPromoError('');
  };

  const placeOrder = (payment = {}) => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    const customer = payment.customer || currentUser?.name || currentUser?.email || 'Guest Customer';
    const email = payment.email || currentUser?.email || 'customer@example.com';
    const address = payment.address || '742 Evergreen Terrace, Springfield';
    const orderItems = products.filter((product) => cartItems[product.id] > 0);
    const subtotal = getTotalCartAmount();
    const discount = getDiscountAmount();
    const delivery = payment.deliveryMethod || deliveryMethods.find((method) => method.status === 'Active');
    const deliveryCharge = Number(delivery?.charge || 0);
    const finalAmount = Math.max(0, subtotal - discount + deliveryCharge);

    if (orderItems.length === 0) return false;

    const summaryNames = orderItems
      .map((p) => `${p.name} x${cartItems[p.id]}`)
      .join(', ');

    const orderSummary = {
      id: `ORD-${Date.now()}`,
      customer,
      email,
      address,
      product: summaryNames,
      items: orderItems.map((p) => ({
        id: p.id,
        name: p.name,
        qty: cartItems[p.id],
        price: p.new_price,
      })),
      subtotal,
      amount: finalAmount,
      discountAmount: discount,
      deliveryCharge,
      deliveryMethod: delivery?.name || 'Standard Delivery',
      promoCode: appliedCoupon?.code || null,
      status: payment.method === 'Cash on Delivery' ? 'Pending' : 'Processing',
      paymentStatus: payment.status || (payment.method === 'Cash on Delivery' ? 'Cash on Delivery' : 'Paid'),
      paymentMethod: payment.method || 'Credit/Debit Card',
      paymentId: payment.id || `PAY-${Date.now()}`,
      placedAt: new Date().toISOString(),
    };

    addOrder(orderSummary);
    try {
      localStorage.setItem('latestOrder', JSON.stringify(orderSummary));
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }

    setCartItems(getDefaultCart());
    setAppliedCoupon(null);
    return true;
  };

  const contextValue = {
    getTotalCartItems,
    getTotalCartAmount,
    getDiscountAmount,
    getFinalCartAmount,
    appliedCoupon,
    promoError,
    applyPromoCode,
    removePromoCode,
    all_product: products,
    deliveryMethods,
    paymentMethods,
    cartItems,
    addToCart,
    removeFromCart,
    placeOrder,
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {props.children}
    </ShopContext.Provider>
  );
};
