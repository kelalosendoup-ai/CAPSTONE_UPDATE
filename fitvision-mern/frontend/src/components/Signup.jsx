import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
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
      const response = await fetch('http://localhost:5000/api/auth/signup', {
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
        setError(data.message || 'Signup failed');
      }
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
      console.error('Signup error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      {/* LEFT SIDE - Cyan Background */}
      <div className="signup-visual">
        <div className="visual-content">
          <h1 className="visual-title">Welcome Back!</h1>
          <div className="visual-underline"></div>
          <p className="visual-subtitle">
            We saved your fits. Let's pick up where you left off.
          </p>
          <Link to="/signin">
            <button className="visual-button">Sign In</button>
          </Link>
        </div>
      </div>

      {/* RIGHT SIDE - White Form */}
      <div className="signup-form-section">
        <div className="form-container">
          <h2 className="form-title">Create Your Account</h2>
          <div className="title-underline"></div>
          <p className="form-subtitle">
            Start your FitVision journey and never settle for guesswork
          </p>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="signup-form">
            <div className="input-wrapper">
              <label>Username</label>
              <input 
                type="text" 
                name="username"
                placeholder="Enter your username" 
                className="form-input"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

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
                  placeholder="Create a password" 
                  className="form-input"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                />
                <i className="fa-regular fa-eye password-toggle"></i>
              </div>
            </div>

            <button 
              type="submit" 
              className={`btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'SIGN UP'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;