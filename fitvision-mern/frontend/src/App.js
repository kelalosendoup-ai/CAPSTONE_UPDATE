import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import Home from './components/pages/Home';
import SustainabilityPage from './components/pages/SustainabilityPage';
import LandingPage from './components/LandingPage';
import ProfilePage from './components/ProfilePage';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
      return <Navigate to="/signin" />;
    }
    return children;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #D5E8F0 0%, #B8D9E8 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <i className="fa-solid fa-cube fa-spin" style={{ fontSize: '3rem', color: '#4ECDC4', marginBottom: '1rem' }}></i>
          <p style={{ color: '#555', fontSize: '1.1rem' }}>Loading FitVision...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/sustainability" element={<SustainabilityPage />} />
        
        {/* Auth Routes */}
        <Route 
          path="/signin" 
          element={
            user ? <Navigate to="/landing" /> : <Login />
          } 
        />
        <Route 
          path="/login" 
          element={
            user ? <Navigate to="/landing" /> : <Login />
          } 
        />
        <Route 
          path="/signup" 
          element={
            user ? <Navigate to="/landing" /> : <Signup />
          } 
        />
        
        {/* Protected Routes */}
        <Route 
          path="/landing" 
          element={
            <ProtectedRoute>
              <LandingPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/create-profile" 
          element={
            <ProtectedRoute>
              <Dashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />
        
        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;