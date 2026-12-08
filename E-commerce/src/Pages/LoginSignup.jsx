import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './CSS/LoginSignup.css';

const LoginSignup = ({ isSignupPage = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = isSignupPage || location.pathname === '/signup';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    agree: false,
  });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleToggle = (nextMode) => {
    const targetRoute = nextMode === 'signup' ? '/signup' : '/login';
    navigate(targetRoute);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email and password are required.');
      return;
    }

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem('shopperUsers') || '[]');
    } catch {
      setError('Saved account data is unavailable. Please try signing up again.');
      return;
    }

    if (!Array.isArray(users)) {
      setError('Saved account data is unavailable. Please try signing up again.');
      return;
    }

    if (isSignup) {
      if (!formData.name) {
        setError('Your name is required to create an account.');
        return;
      }

      if (!formData.agree) {
        setError('Please agree to the Terms of Use & Privacy Policy.');
        return;
      }

      const existingUser = users.find(
        (user) => user.email.toLowerCase() === formData.email.toLowerCase()
      );

      if (existingUser) {
        setError('An account with this email already exists.');
        return;
      }

      const newUser = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };

      users.push(newUser);
      localStorage.setItem('shopperUsers', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      alert('Signup successful!');
      navigate('/');
      return;
    }

    const matchedUser = users.find(
      (user) =>
        user.email.toLowerCase() === formData.email.toLowerCase() &&
        user.password === formData.password
    );

    if (!matchedUser) {
      setError('Invalid email or password. Please try again.');
      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(matchedUser));
    alert(`Welcome back, ${matchedUser.name}!`);
    navigate('/');
  };

  return (
    <div className="loginsignup">
      <div className="loginsignup-container">
        <h1>{isSignup ? 'Sign Up' : 'Login'}</h1>

        <form onSubmit={handleSubmit}>
          <div className="loginsignup-fields">
            {isSignup && (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your Name"
              />
            )}

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
            />

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
            />
          </div>

          {error && <p className="loginsignup-error">{error}</p>}

          <button type="submit">{isSignup ? 'Continue' : 'Login'}</button>

          <p className="loginsignup-login">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <span onClick={() => handleToggle(isSignup ? 'login' : 'signup')}>
              {isSignup ? 'Login here' : 'Sign up here'}
            </span>
          </p>

          {isSignup && (
            <div className="loginsignup-agree">
              <input
                type="checkbox"
                name="agree"
                checked={formData.agree}
                onChange={handleChange}
              />
              <p>By continuing, I agree to the Terms of Use & Privacy Policy</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default LoginSignup;
