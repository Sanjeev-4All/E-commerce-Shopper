import React, { useContext, useState } from 'react';
import './Navbar.css';
import logo from '../Assets/logo.png';
import cart_icon from '../Assets/cart_icon.png';
import { ShopContext } from '../../Context/ShopContext';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const { getTotalCartItems } = useContext(ShopContext);

  const getActiveMenu = () => {
    if (location.pathname === '/') return 'shop';
    if (location.pathname.startsWith('/men')) return 'men';
    if (location.pathname.startsWith('/women')) return 'women';
    if (location.pathname.startsWith('/kids')) return 'kids';
    return '';
  };

  const currentMenu = getActiveMenu();

  return (
    <div className="navbar">
      <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
        <img src={logo} alt="Shopper Logo" />
        <p>SHOPPER</p>
      </Link>

      <ul className="nav-menu">
        <li>
          <Link to="/" style={{ textDecoration: 'none' }}>
            Shop
          </Link>
          {currentMenu === 'shop' ? <hr /> : null}
        </li>

        <li>
          <Link to="/men" style={{ textDecoration: 'none' }}>
            Men
          </Link>
          {currentMenu === 'men' ? <hr /> : null}
        </li>

        <li>
          <Link to="/women" style={{ textDecoration: 'none' }}>
            Women
          </Link>
          {currentMenu === 'women' ? <hr /> : null}
        </li>

        <li>
          <Link to="/kids" style={{ textDecoration: 'none' }}>
            Kids
          </Link>
          {currentMenu === 'kids' ? <hr /> : null}
        </li>
      </ul>

      <div className="nav-login-cart">
        <Link to="/login">
          <button className="nav-store-login-btn">Login</button>
        </Link>

        <Link to="/admin/dashboard">
          <button className="nav-admin-portal-btn">
            <span>⚙️ Admin Panel</span>
          </button>
        </Link>

        <Link to="/cart" className="nav-cart-link">
          <img src={cart_icon} alt="Shopping Cart" />
          <div className="nav-cart-count">{getTotalCartItems()}</div>
        </Link>
      </div>
    </div>
  );
};

export default Navbar;
