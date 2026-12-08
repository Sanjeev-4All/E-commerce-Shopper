import { useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from "react-router-dom";

import { ShopContextProvider } from "./Context/ShopContext";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Login from "./Components/Login/Login";
import Dashboard from "./Admin/Admin/Dashboard/Dashboard";
import ManageOrders from "./Admin/Admin/Orders Page/Orders Page";
import ProtectedRoute from "./Admin/Admin/Protected Route/Protected Route";
import AddProduct from "./Components/Add Product/Add Product";
import Products from "./Components/Products/Products";
import Users from "./Components/Users Page/Users Page";
import Coupons from "./Admin/Admin/Coupons/Coupons";
import Categories from "./Admin/Admin/Categories Page/Categories Page";
import Addresses from "./Admin/Admin/AddressBook/AddressBook";
import Settings from "./Admin/Admin/Settings/Settings";
import OrderConfirmations from "./Admin/Admin/OrderConfirmation/AdminOrderConfirmation";
import OrderConfirmation from "./Admin/Admin/OrderConfirmation.jsx";
import AdminNavbar from "./Admin/Admin/AdminNavbar/AdminNavbar";
import Sidebar from "./Admin/Admin/Sidebar/Sidebar";
import MyOrders from "./Pages/MyOrders";
import OrderDetails from "./Pages/OrderDetails";
import Shop from "./Pages/Shop";
import Shopcategory from "./Pages/Shopcategory";
import Product from "./Pages/Product";
import Cart from "./Pages/Cart";
import LoginSignup from "./Pages/LoginSignup";
import menBanner from "./Components/Assets/banner_mens.png";
import womenBanner from "./Components/Assets/banner_women.png";
import kidsBanner from "./Components/Assets/banner_kids.png";
import "./App.css";

const StoreLayout = ({ children }) => (
  <>
    <Navbar />
    {children}
    <Footer />
  </>
);

const AdminLayout = () => {
  const { section = "dashboard" } = useParams();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderPage = () => {
    if (section === "dashboard") return <Dashboard />;
    if (section === "add-product") return <AddProduct />;
    if (section === "products") return <Products />;
    if (section === "orders") return <ManageOrders />;
    if (section === "order-confirmations") return <OrderConfirmations />;
    if (section === "users") return <Users />;
    if (section === "coupons") return <Coupons />;
    if (section === "categories") return <Categories />;
    if (section === "addresses") return <Addresses />;
    if (section === "settings") return <Settings />;
    if (section === "order-history") return <ManageOrders />;
    return <Navigate to="/admin/dashboard" replace />;
  };

  return (
    <div className="admin-layout">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="admin-content-area">
        <AdminNavbar setIsOpen={setIsSidebarOpen} />
        <main className="admin-page-content">{renderPage()}</main>
      </div>
    </div>
  );
};

const storeRoutes = [
  { path: "/", element: <StoreLayout><Shop /></StoreLayout> },
  { path: "/men", element: <StoreLayout><Shopcategory category="men" banner={menBanner} /></StoreLayout> },
  { path: "/women", element: <StoreLayout><Shopcategory category="women" banner={womenBanner} /></StoreLayout> },
  { path: "/kids", element: <StoreLayout><Shopcategory category="kid" banner={kidsBanner} /></StoreLayout> },
  { path: "/product/:productId", element: <StoreLayout><Product /></StoreLayout> },
  { path: "/cart", element: <StoreLayout><Cart /></StoreLayout> },
  { path: "/checkout", element: <StoreLayout><Cart /></StoreLayout> },
  { path: "/order-confirmed", element: <StoreLayout><OrderConfirmation /></StoreLayout> },
  { path: "/orders", element: <StoreLayout><MyOrders /></StoreLayout> },
  { path: "/orders/:id", element: <StoreLayout><OrderDetails /></StoreLayout> },
  { path: "/login", element: <StoreLayout><LoginSignup isSignupPage={false} /></StoreLayout> },
  { path: "/signup", element: <StoreLayout><LoginSignup isSignupPage /></StoreLayout> },
];

const App = () => (
  <BrowserRouter>
    <ShopContextProvider>
      <Routes>
        {storeRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}

        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin/signup" element={<Login isSignupPage />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/:section" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ShopContextProvider>
  </BrowserRouter>
);

export default App;
