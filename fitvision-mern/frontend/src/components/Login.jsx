import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

const SignIn = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate('/dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-page">
      {/* LEFT SIDE - White Form */}
      <div className="signin-form-section">
        <div className="form-container">
          <h2 className="form-title">Welcome Back!</h2>
          <div className="title-underline"></div>
          <p className="form-subtitle">
            We saved your fits. Let's pick up where you left off.
          </p>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="signin-form">
            <div className="input-wrapper">
              <label>Email</label>
              <input 
                type="email" 
                name="email"
                placeholder="Enter your email" 
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="input-wrapper">
              <label>Password</label>
              <div className="password-input-wrapper">
                <input 
                  type="password" 
                  name="password"
                  placeholder="Enter your password" 
                  className="form-input"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <i className="fa-regular fa-eye password-toggle"></i>
              </div>
            </div>

            <div className="forgot-password-wrapper">
              <a href="#" className="forgot-password">
                Forgot Password?
              </a>
            </div>

            <button 
              type="submit" 
              className={`btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'SIGN IN'}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE - Cyan Background */}
      <div className="signin-visual">
        <div className="visual-content">
          <h1 className="visual-title">Hello, Friend!</h1>
          <div className="visual-underline"></div>
          <p className="visual-subtitle">
            Create an account and start your journey with us.
          </p>
          <Link to="/signup">
            <button className="visual-button">Sign Up</button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignIn;