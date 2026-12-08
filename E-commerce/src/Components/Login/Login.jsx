import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ADMIN_DEMO_CREDENTIALS,
  loginAdminUser,
  registerAdminUser,
  setAdminSession,
} from "../../utils/jwtAuth";
import logo from "../Assets/logo.png";
import "./Login.css";

const Login = ({ isSignupPage = false }) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSignupPage) {
      const result = registerAdminUser(email, password, name || "Admin User");
      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      const sessionResult = loginAdminUser(email, password);
      if (!sessionResult.success) {
        setErrorMessage(sessionResult.message);
        return;
      }

      setAdminSession(sessionResult.token);
      navigate("/admin/dashboard");
      return;
    }

    const result = loginAdminUser(email, password);
    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    setAdminSession(result.token);
    navigate("/admin/dashboard");
  };

  const handleFillDemo = () => {
    setEmail(ADMIN_DEMO_CREDENTIALS.email);
    setPassword(ADMIN_DEMO_CREDENTIALS.password);
    setName("Admin User");
    setErrorMessage("");
  };

  const handleInstantDemoLogin = () => {
    const result = loginAdminUser(ADMIN_DEMO_CREDENTIALS.email, ADMIN_DEMO_CREDENTIALS.password);

    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }

    setAdminSession(result.token);
    navigate("/admin/dashboard");
  };

  return (
    <div className="admin-login-page">
      <div className="login-card-container">
        <div className="login-brand">
          <img src={logo} alt="Shopper Logo" className="login-logo-img" />
          <h1>SHOPPER</h1>
          <span className="login-admin-badge">ADMIN PORTAL</span>
        </div>

        <p className="login-tagline">
          {isSignupPage ? "Create a secure admin account to access the dashboard" : "Sign in to manage your e-commerce operations"}
        </p>

        <div className="demo-credentials-card">
          <div className="demo-info">
            <span className="demo-pill-title">Demo Access</span>
            <p><strong>Email:</strong> {ADMIN_DEMO_CREDENTIALS.email}</p>
            <p><strong>Pass:</strong> {ADMIN_DEMO_CREDENTIALS.password}</p>
          </div>
          <button
            type="button"
            className="btn-quick-fill"
            onClick={handleFillDemo}
          >
            Auto Fill
          </button>
        </div>

        {errorMessage && <div className="login-error-alert">{errorMessage}</div>}

        <form onSubmit={handleSubmit} className="admin-login-form">
          {isSignupPage && (
            <div className="login-form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21a8 8 0 0 0-16 0"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <input
                  type="text"
                  placeholder="Admin User"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrorMessage("");
                  }}
                />
              </div>
            </div>
          )}

          <div className="login-form-group">
            <label>Admin Email</label>
            <div className="input-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <input
                type="email"
                placeholder="admin@gmail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMessage("");
                }}
                required
              />
            </div>
          </div>

          <div className="login-form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMessage("");
                }}
                required
              />
              <button
                type="button"
                className="pwd-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-admin-submit">
            {isSignupPage ? "Create Admin Account" : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="login-card-footer">
          {!isSignupPage ? (
            <button
              type="button"
              className="btn-instant-login"
              onClick={handleInstantDemoLogin}
            >
              ⚡ 1-Click Instant Demo Login
            </button>
          ) : (
            <Link to="/admin/login" className="back-to-store-link">
              ← Already have an account? Sign in
            </Link>
          )}

          <Link to="/" className="back-to-store-link">
            ← Return to Customer Storefront
          </Link>

          {!isSignupPage && (
            <Link to="/admin/signup" className="back-to-store-link">
              Create a new admin account →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;