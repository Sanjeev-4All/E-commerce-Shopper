import { createContext, useEffect, useState } from "react";
import all_product from "../Components/Assets/all_product";

export const AdminContext = createContext(null);

export const initialProducts = all_product.map((product) => {
  const stockMap = [24, 15, 8, 45, 12, 0, 19, 32, 5, 18, 22, 14, 30, 25, 9, 40, 17, 3];
  const salesMap = [120, 85, 42, 210, 64, 98, 150, 77, 33, 112, 90, 54];
  const cat =
    product.category?.toLowerCase() === "kid" || product.category?.toLowerCase() === "kids"
      ? "Kids"
      : product.category?.toLowerCase() === "men"
      ? "Men"
      : "Women";

  return {
    id: product.id,
    name: product.name,
    image: product.image,
    category: cat,
    price: product.new_price,
    old_price: product.old_price,
    currency: "USD",
    stock: stockMap[product.id % stockMap.length],
    sales: salesMap[product.id % salesMap.length],
    description: `Premium quality ${cat.toLowerCase()} collection piece made with comfortable, durable fabric for everyday styling.`,
    rating: (4.0 + (product.id % 9) / 10).toFixed(1),
    status: stockMap[product.id % stockMap.length] > 0 ? "In Stock" : "Out of Stock",
    createdAt: `2026-08-${String(10 + (product.id % 20)).padStart(2, "0")}`,
  };
});

export const initialCategories = [
  { id: 1, name: "Women", slug: "women", count: 12, description: "Women's trendy tops, dresses, and ethnic wear." },
  { id: 2, name: "Men", slug: "men", count: 12, description: "Men's shirts, jackets, trousers, and smart casuals." },
  { id: 3, name: "Kids", slug: "kids", count: 12, description: "Kids comfortable everyday wear, hoodies, and sets." },
  { id: 4, name: "Accessories", slug: "accessories", count: 0, description: "Handbags, belts, sunglasses, and headwear." },
  { id: 5, name: "Footwear", slug: "footwear", count: 0, description: "Sneakers, loafers, boots, and casual sandals." },
];

export const initialCoupons = [
  {
    id: 1,
    code: "SHOPPER20",
    discountType: "percentage",
    discountValue: 20,
    minSpend: 50,
    expiryDate: "2026-12-31",
    status: "Active",
    usedCount: 48,
    description: "20% off on all orders above $50",
  },
  {
    id: 2,
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: 10,
    minSpend: 0,
    expiryDate: "2026-12-31",
    status: "Active",
    usedCount: 112,
    description: "10% instant discount for new shoppers",
  },
  {
    id: 3,
    code: "FLAT50",
    discountType: "flat",
    discountValue: 50,
    minSpend: 150,
    expiryDate: "2026-10-15",
    status: "Active",
    usedCount: 29,
    description: "$50 flat discount on purchases over $150",
  },
  {
    id: 4,
    code: "SAVE30",
    discountType: "percentage",
    discountValue: 30,
    minSpend: 80,
    expiryDate: "2026-09-30",
    status: "Active",
    usedCount: 65,
    description: "30% mega festival discount on orders above $80",
  },
  {
    id: 5,
    code: "FREESHIP",
    discountType: "flat",
    discountValue: 15,
    minSpend: 40,
    expiryDate: "2026-12-31",
    status: "Inactive",
    usedCount: 18,
    description: "Free express shipping coupon ($15 credit)",
  },
];

export const initialOrders = [
  {
    id: "ORD-1052",
    customer: "Sophia Taylor",
    email: "sophia@example.com",
    items: [{ id: 1, name: "Striped Flutter Sleeve Blouse", qty: 1, price: 50 }],
    amount: 50,
    discountAmount: 10,
    promoCode: "SHOPPER20",
    status: "Pending",
    paymentStatus: "Paid",
    paymentMethod: "Credit Card",
    date: "2026-08-31 14:15",
    address: "742 Evergreen Terrace, Springfield, OR",
  },
  {
    id: "ORD-1051",
    customer: "Aarav Sharma",
    email: "aarav@example.com",
    items: [{ id: 13, name: "Men Green Bomber Jacket", qty: 2, price: 85 }],
    amount: 170,
    discountAmount: 0,
    promoCode: null,
    status: "Processing",
    paymentStatus: "Paid",
    paymentMethod: "UPI",
    date: "2026-08-31 11:30",
    address: "Flat 402, Sunshine Heights, Mumbai, IN",
  },
  {
    id: "ORD-1050",
    customer: "Emily Johnson",
    email: "emily@example.com",
    items: [{ id: 25, name: "Boys Orange Colourblocked Sweatshirt", qty: 1, price: 85 }],
    amount: 85,
    discountAmount: 8.5,
    promoCode: "WELCOME10",
    status: "Shipped",
    paymentStatus: "Paid",
    paymentMethod: "Debit Card",
    date: "2026-08-30 18:45",
    address: "123 Maple Street, Austin, TX",
  },
  {
    id: "ORD-1049",
    customer: "Lucas Brown",
    email: "lucas@example.com",
    items: [{ id: 2, name: "Floral Print Wrap Blouse", qty: 1, price: 85 }],
    amount: 85,
    discountAmount: 0,
    promoCode: null,
    status: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "PayPal",
    date: "2026-08-30 09:20",
    address: "456 Oak Avenue, Seattle, WA",
  },
  {
    id: "ORD-1048",
    customer: "Mia Wilson",
    email: "mia@example.com",
    items: [{ id: 14, name: "Men White Solid Casual Shirt", qty: 2, price: 60 }],
    amount: 120,
    discountAmount: 36,
    promoCode: "SAVE30",
    status: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "Credit Card",
    date: "2026-08-29 16:10",
    address: "88 Pine Road, Chicago, IL",
  },
  {
    id: "ORD-1047",
    customer: "Rohan Patel",
    email: "rohan@example.com",
    items: [{ id: 4, name: "Casual Striped Top", qty: 1, price: 100 }],
    amount: 100,
    discountAmount: 0,
    promoCode: null,
    status: "Cancelled",
    paymentStatus: "Refunded",
    paymentMethod: "UPI",
    date: "2026-08-28 13:05",
    address: "B-12 Lotus Residency, Ahmedabad, IN",
  },
  {
    id: "ORD-1046",
    customer: "Jessica Davis",
    email: "jessica@example.com",
    items: [{ id: 15, name: "Men Slim Fit Chino Trousers", qty: 1, price: 50 }],
    amount: 50,
    discountAmount: 0,
    promoCode: null,
    status: "Delivered",
    paymentStatus: "Paid",
    paymentMethod: "Apple Pay",
    date: "2026-08-27 10:40",
    address: "55 Elm Street, Denver, CO",
  },
];

export const initialUsers = [
  { id: 1, name: "Aarav Sharma", email: "aarav@example.com", phone: "+91 98765 43210", role: "Customer", status: "Active", joined: "2026-01-15", ordersCount: 4, totalSpent: 420 },
  { id: 2, name: "Sophia Taylor", email: "sophia@example.com", phone: "+1 555-0199", role: "Customer", status: "Active", joined: "2026-02-20", ordersCount: 6, totalSpent: 680 },
  { id: 3, name: "Emily Johnson", email: "emily@example.com", phone: "+1 555-0144", role: "Customer", status: "Active", joined: "2026-03-10", ordersCount: 2, totalSpent: 185 },
  { id: 4, name: "Lucas Brown", email: "lucas@example.com", phone: "+1 555-0177", role: "Customer", status: "Active", joined: "2026-04-05", ordersCount: 3, totalSpent: 310 },
  { id: 5, name: "Mia Wilson", email: "mia@example.com", phone: "+1 555-0122", role: "Customer", status: "Active", joined: "2026-05-18", ordersCount: 5, totalSpent: 540 },
  { id: 6, name: "Rohan Patel", email: "rohan@example.com", phone: "+91 98123 45678", role: "Customer", status: "Inactive", joined: "2026-06-01", ordersCount: 1, totalSpent: 100 },
  { id: 7, name: "Admin User", email: "admin@gmail.com", phone: "+1 555-0000", role: "Super Admin", status: "Active", joined: "2026-01-01", ordersCount: 0, totalSpent: 0 },
];

export const initialSettings = {
  storeName: "Shopper",
  storeEmail: "support@shopper.com",
  currency: "USD",
  currencySymbol: "$",
  phone: "+1 (800) 123-4567",
  address: "100 Fashion Blvd, Suite 500, New York, NY",
  freeShippingThreshold: 100,
  taxRate: 8,
  lowStockThreshold: 10,
  emailNotifications: true,
  orderAlerts: true,
  stockAlerts: true,
  adminTheme: "light",
  allowCOD: true,
  allowCustomerCancellation: true,
};

export const initialDeliveryMethods = [
  { id: 1, name: "Standard Delivery", charge: 50, estimate: "3-5 days", status: "Active" },
  { id: 2, name: "Express Delivery", charge: 100, estimate: "1-2 days", status: "Active" },
  { id: 3, name: "Free Delivery", charge: 0, estimate: "5-7 days", status: "Active" },
];

export const initialPaymentMethods = [
  { id: "cod", name: "Cash on Delivery", enabled: true },
  { id: "upi", name: "UPI", enabled: true },
  { id: "card", name: "Credit/Debit Card", enabled: true },
  { id: "netbanking", name: "Net Banking", enabled: false },
];

export const initialNotifications = [
  { id: 1, title: "New Order #ORD-1052", message: "Sophia Taylor used code SHOPPER20 for $10 off", time: "10m ago", read: false, type: "order" },
  { id: 2, title: "Low Stock Alert", message: "Floral Print Wrap Blouse has only 5 items left", time: "1h ago", read: false, type: "stock" },
  { id: 3, title: "New Customer Joined", message: "Jessica Davis registered a new account", time: "3h ago", read: true, type: "user" },
  { id: 4, title: "Order #ORD-1049 Delivered", message: "Package was successfully delivered to Lucas Brown", time: "Yesterday", read: true, type: "order" },
];

export const initialAddresses = [
  {
    id: 1,
    name: "Sophia Taylor",
    phone: "+1 (555) 234-5678",
    street: "742 Evergreen Terrace",
    city: "Springfield",
    state: "OR",
    pincode: "97477",
    country: "United States",
    type: "Home",
    isDefault: true,
    notes: "Leave near front porch door",
  },
  {
    id: 2,
    name: "Aarav Sharma",
    phone: "+91 98765 43210",
    street: "Flat 402, Sunshine Heights, Linking Road",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    country: "India",
    type: "Apartment",
    isDefault: true,
    notes: "Call on arrival; gate code 402",
  },
  {
    id: 3,
    name: "Emily Johnson",
    phone: "+1 (555) 987-6543",
    street: "123 Maple Street, Suite 200",
    city: "Austin",
    state: "TX",
    pincode: "73301",
    country: "United States",
    type: "Office",
    isDefault: false,
    notes: "Deliver during business hours 9am-5pm",
  },
  {
    id: 4,
    name: "Lucas Brown",
    phone: "+1 (555) 456-7890",
    street: "456 Oak Avenue",
    city: "Seattle",
    state: "WA",
    pincode: "98101",
    country: "United States",
    type: "Home",
    isDefault: true,
    notes: "Contactless delivery preferred",
  },
  {
    id: 5,
    name: "Mia Wilson",
    phone: "+1 (555) 678-1234",
    street: "88 Pine Road",
    city: "Chicago",
    state: "IL",
    pincode: "60601",
    country: "United States",
    type: "Home",
    isDefault: true,
    notes: "Apartment building with reception desk",
  },
];

const readStored = (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const STORAGE_KEYS = {
  products: "shopperProducts_v2",
  orders: "shopperOrders_v2",
  users: "shopperUsers_v2",
  categories: "shopperCategories_v2",
  coupons: "shopperCoupons_v2",
  settings: "shopperSettings_v2",
  deliveryMethods: "shopperDeliveryMethods_v2",
  paymentMethods: "shopperPaymentMethods_v2",
  notifications: "shopperNotifications_v2",
  addresses: "shopperAddresses_v2",
};

const persistState = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getStockStatus = (stock) => (Number(stock) > 0 ? "In Stock" : "Out of Stock");

export const AdminProvider = ({ children }) => {
  const [products, setProducts] = useState(() => readStored(STORAGE_KEYS.products, initialProducts));
  const [orders, setOrders] = useState(() => readStored(STORAGE_KEYS.orders, initialOrders));
  const [users, setUsers] = useState(() => readStored(STORAGE_KEYS.users, initialUsers));
  const [categories, setCategories] = useState(() => readStored(STORAGE_KEYS.categories, initialCategories));
  const [coupons, setCoupons] = useState(() => readStored(STORAGE_KEYS.coupons, initialCoupons));
  const [settings, setSettings] = useState(() => readStored(STORAGE_KEYS.settings, initialSettings));
  const [deliveryMethods, setDeliveryMethods] = useState(() => readStored(STORAGE_KEYS.deliveryMethods, initialDeliveryMethods));
  const [paymentMethods, setPaymentMethods] = useState(() => readStored(STORAGE_KEYS.paymentMethods, initialPaymentMethods));
  const [notifications, setNotifications] = useState(() => readStored(STORAGE_KEYS.notifications, initialNotifications));
  const [addresses, setAddresses] = useState(() => readStored(STORAGE_KEYS.addresses, initialAddresses));

  useEffect(() => {
    persistState(STORAGE_KEYS.products, products);
    persistState(STORAGE_KEYS.orders, orders);
    persistState(STORAGE_KEYS.users, users);
    persistState(STORAGE_KEYS.categories, categories);
    persistState(STORAGE_KEYS.coupons, coupons);
    persistState(STORAGE_KEYS.settings, settings);
    persistState(STORAGE_KEYS.deliveryMethods, deliveryMethods);
    persistState(STORAGE_KEYS.paymentMethods, paymentMethods);
    persistState(STORAGE_KEYS.notifications, notifications);
    persistState(STORAGE_KEYS.addresses, addresses);
  }, [products, orders, users, categories, coupons, settings, deliveryMethods, paymentMethods, notifications, addresses]);

  // Product CRUD
  const addProduct = (product) => {
    const newProduct = {
      ...product,
      id: product.id || Date.now(),
      currency: product.currency || "USD",
      stock: Number(product.stock || 0),
      price: Number(product.price || 0),
      old_price: product.old_price ? Number(product.old_price) : Number(product.price || 0) * 1.25,
      sales: Number(product.sales || 0),
      rating: product.rating || "4.5",
      status: getStockStatus(product.stock),
      createdAt: new Date().toISOString().split("T")[0],
    };
    setProducts((prev) => [newProduct, ...prev]);

    addNotification({
      title: "New Product Added",
      message: `${newProduct.name} was added to the catalog.`,
      type: "product",
    });

    return newProduct;
  };

  const updateProduct = (productId, updatedFields) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const updated = { ...item, ...updatedFields };
          if ("stock" in updatedFields) {
            updated.status = getStockStatus(updated.stock);
          }
          return updated;
        }
        return item;
      })
    );
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((product) => product.id !== productId));
  };

  // Order CRUD
  const addOrder = (order) => {
    const subtotalFromOrder = Number(order.subtotal || 0);
    const computedSubtotal =
      subtotalFromOrder > 0
        ? subtotalFromOrder
        : Number(order.amount || 0) + Number(order.discountAmount || 0);

    const newOrder = {
      ...order,
      id: order.id || `ORD-${Date.now()}`,
      date: order.date || new Date().toLocaleString(),
      status: order.status || "Pending",
      paymentStatus: order.paymentStatus || "Paid",
      subtotal: computedSubtotal,
      amount: Number(order.amount || 0),
      discountAmount: Number(order.discountAmount || 0),
      promoCode: order.promoCode || null,
    };
    setOrders((prev) => [newOrder, ...prev]);

    // Increment coupon usage count if used
    if (order.promoCode) {
      incrementCouponUsage(order.promoCode);
    }

    addNotification({
      title: `New Order ${newOrder.id}`,
      message: `${newOrder.customer} placed an order for $${newOrder.amount}${
        newOrder.promoCode ? ` (used code ${newOrder.promoCode})` : ""
      }`,
      type: "order",
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const updateOrder = (orderId, updatedFields) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, ...updatedFields } : order))
    );
  };

  const confirmOrder = (orderId, trackingNumber = "") => {
    const generatedTracking = trackingNumber || `TRK-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "Confirmed",
              confirmedAt: new Date().toLocaleString(),
              trackingNumber: order.trackingNumber || generatedTracking,
            }
          : order
      )
    );

    addNotification({
      title: `Order ${orderId} Confirmed`,
      message: `Order verified & confirmed. Tracking ID: ${generatedTracking}`,
      type: "order",
    });
  };

  const deleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  // User CRUD
  const addUser = (user) => {
    const newUser = {
      ...user,
      id: user.id || Date.now(),
      status: user.status || "Active",
      role: user.role || "Customer",
      ordersCount: 0,
      totalSpent: 0,
      joined: new Date().toISOString().split("T")[0],
    };
    setUsers((prev) => [...prev, newUser]);
    return newUser;
  };

  const deleteUser = (userId) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
  };

  const toggleUserStatus = (userId) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, status: user.status === "Active" ? "Inactive" : "Active" }
          : user
      )
    );
  };

  // Category CRUD
  const addCategory = (categoryData) => {
    const name = typeof categoryData === "string" ? categoryData : categoryData.name;
    const desc = typeof categoryData === "object" ? categoryData.description : "";
    const newCategory = {
      id: Date.now(),
      name: name.trim(),
      slug: name.trim().toLowerCase(),
      count: 0,
      description: desc || `${name.trim()} category collection.`,
    };
    setCategories((prev) => [...prev, newCategory]);
    return newCategory;
  };

  const deleteCategory = (categoryIdentifier) => {
    setCategories((prev) =>
      prev.filter(
        (cat) =>
          cat.id !== categoryIdentifier &&
          cat.name.toLowerCase() !== String(categoryIdentifier).toLowerCase()
      )
    );
  };

  const updateCategory = (categoryId, fields) => {
    setCategories((prev) => prev.map((category) => category.id === categoryId
      ? { ...category, ...fields, name: fields.name?.trim() || category.name, slug: (fields.name?.trim() || category.name).toLowerCase() }
      : category));
  };

  // Coupon / Promo Code CRUD
  const addCoupon = (couponData) => {
    const newCoupon = {
      id: Date.now(),
      code: couponData.code.trim().toUpperCase(),
      discountType: couponData.discountType || "percentage",
      discountValue: Number(couponData.discountValue || 10),
      minSpend: Number(couponData.minSpend || 0),
      expiryDate: couponData.expiryDate || "2026-12-31",
      status: couponData.status || "Active",
      usedCount: 0,
      description:
        couponData.description?.trim() ||
        `${couponData.discountValue}${couponData.discountType === "percentage" ? "%" : "$"} discount on orders`,
    };
    setCoupons((prev) => [newCoupon, ...prev]);

    addNotification({
      title: "New Promo Code Created",
      message: `Code ${newCoupon.code} (${newCoupon.discountValue}${
        newCoupon.discountType === "percentage" ? "%" : "$"
      } off) is now active.`,
      type: "coupon",
    });

    return newCoupon;
  };

  const updateCoupon = (couponId, updatedFields) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, ...updatedFields } : c))
    );
  };

  const deleteCoupon = (couponId) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
  };

  const toggleCouponStatus = (couponId) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.id === couponId ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" } : c
      )
    );
  };

  const incrementCouponUsage = (code) => {
    setCoupons((prev) =>
      prev.map((c) =>
        c.code.toUpperCase() === code.toUpperCase()
          ? { ...c, usedCount: (c.usedCount || 0) + 1 }
          : c
      )
    );
  };

  // Settings
  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const addDeliveryMethod = (method) => {
    const newMethod = { ...method, id: Date.now(), charge: Number(method.charge || 0), status: method.status || "Active" };
    setDeliveryMethods((prev) => [...prev, newMethod]);
    return newMethod;
  };

  const updateDeliveryMethod = (id, fields) => {
    setDeliveryMethods((prev) => prev.map((method) => method.id === id ? { ...method, ...fields, charge: Number(fields.charge ?? method.charge) } : method));
  };

  const deleteDeliveryMethod = (id) => setDeliveryMethods((prev) => prev.filter((method) => method.id !== id));

  const toggleDeliveryMethod = (id) => {
    setDeliveryMethods((prev) => prev.map((method) => method.id === id ? { ...method, status: method.status === "Active" ? "Inactive" : "Active" } : method));
  };

  const togglePaymentMethod = (id) => {
    setPaymentMethods((prev) => prev.map((method) => method.id === id ? { ...method, enabled: !method.enabled } : method));
  };

  // Notifications
  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      title: notif.title,
      message: notif.message,
      time: "Just now",
      read: false,
      type: notif.type || "info",
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Address CRUD
  const addAddress = (addressData) => {
    const newAddress = {
      ...addressData,
      id: addressData.id || Date.now(),
      country: addressData.country || "United States",
      type: addressData.type || "Home",
      isDefault: Boolean(addressData.isDefault),
      createdAt: new Date().toISOString().split("T")[0],
    };
    setAddresses((prev) => [newAddress, ...prev]);

    addNotification({
      title: "New Address Added",
      message: `Address for ${newAddress.name || "Customer"} (${newAddress.city || "Saved"}) added.`,
      type: "info",
    });

    return newAddress;
  };

  const updateAddress = (addressId, fields) => {
    setAddresses((prev) =>
      prev.map((item) => (item.id === addressId ? { ...item, ...fields } : item))
    );
  };

  const deleteAddress = (addressId) => {
    setAddresses((prev) => prev.filter((item) => item.id !== addressId));
  };

  // Reset to static defaults
  const resetToDefaultData = () => {
    setProducts(initialProducts);
    setOrders(initialOrders);
    setUsers(initialUsers);
    setCategories(initialCategories);
    setCoupons(initialCoupons);
    setSettings(initialSettings);
    setDeliveryMethods(initialDeliveryMethods);
    setPaymentMethods(initialPaymentMethods);
    setNotifications(initialNotifications);
    setAddresses(initialAddresses);
    localStorage.removeItem("shopperProducts_v2");
    localStorage.removeItem("shopperOrders_v2");
    localStorage.removeItem("shopperUsers_v2");
    localStorage.removeItem("shopperCategories_v2");
    localStorage.removeItem("shopperCoupons_v2");
    localStorage.removeItem("shopperSettings_v2");
    localStorage.removeItem("shopperDeliveryMethods_v2");
    localStorage.removeItem("shopperPaymentMethods_v2");
    localStorage.removeItem("shopperNotifications_v2");
    localStorage.removeItem("shopperAddresses_v2");
  };

  return (
    <AdminContext.Provider
      value={{
        products,
        orders,
        users,
        categories,
        coupons,
        settings,
        deliveryMethods,
        paymentMethods,
        notifications,
        addresses,
        addProduct,
        updateProduct,
        deleteProduct,
        addOrder,
        updateOrderStatus,
        updateOrder,
        confirmOrder,
        deleteOrder,
        addUser,
        deleteUser,
        toggleUserStatus,
        addCategory,
        updateCategory,
        deleteCategory,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        toggleCouponStatus,
        incrementCouponUsage,
        addAddress,
        updateAddress,
        deleteAddress,
        updateSettings,
        addDeliveryMethod,
        updateDeliveryMethod,
        deleteDeliveryMethod,
        toggleDeliveryMethod,
        togglePaymentMethod,
        addNotification,
        markAllNotificationsAsRead,
        clearNotifications,
        resetToDefaultData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export default AdminProvider;
