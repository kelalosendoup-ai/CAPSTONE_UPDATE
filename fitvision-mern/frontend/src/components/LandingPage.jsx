import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleProfile = () => {
    navigate('/profile');
  };

  const handleHome = () => {
    navigate('/');
  };

  return (
    <div className="landing-page">
      {/* Navigation Icons - Top Right */}
      <div className="nav-icons">
        <button className="nav-icon-btn" onClick={handleHome} title="Home">
          <i className="fa-solid fa-house"></i>
        </button>
        <button className="nav-icon-btn" onClick={handleProfile} title="Profile">
          <i className="fa-solid fa-user"></i>
        </button>
        <button className="nav-icon-btn logout-btn" onClick={handleLogout} title="Logout">
          <i className="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>

      {/* FitVision Logo - Top Left */}
      <div className="fitvision-logo">
        <i className="fa-solid fa-cube"></i>
        <span>FitVision</span>
      </div>

      {/* Main Content Card */}
      <div className="landing-content">
        <div className="profile-card">
          <div className="profile-icon-large">
            <i className="fa-solid fa-user"></i>
          </div>
          
          <h1>CREATE YOUR BODY<br/>PROFILE</h1>
          
          <p className="subtitle">
            Edit and measure<br/>
            your own profiles<br/>
            with your imagination
          </p>

          {/* Social Icons */}
          <div className="social-icons">
            <button className="social-btn facebook" aria-label="Facebook">
              <i className="fa-brands fa-facebook-f"></i>
            </button>
            <button className="social-btn twitter" aria-label="Twitter">
              <i className="fa-brands fa-twitter"></i>
            </button>
            <button className="social-btn behance" aria-label="Behance">
              <i className="fa-brands fa-behance"></i>
            </button>
          </div>

          {/* Profile Button */}
          <button className="create-profile-btn" onClick={handleProfile}>
            <i className="fa-solid fa-user"></i> 
            Create Your Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;