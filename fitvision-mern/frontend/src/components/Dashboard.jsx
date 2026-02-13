import React, { useState } from "react";
import BodyModelViewer from "./BodyModelViewer";
import "./Dashboard.css";

// Measurement configurations
const MALE_MEASUREMENTS = [
  "height", 
  "weight", 
  "age", 
  "muscle", 
  "proportions",
  "hip",
  "torso", 
  "leg", 
  "waist"
];

const FEMALE_MEASUREMENTS = [
  "height", 
  "chest",
  "weight", 
  "age", 
  "muscle", 
  "proportions",
  "leg",
  "torso",
  "hip",
  "waist"
];

const LABELS = {
  height: "Height",
  chest: "Chest",
  weight: "Weight",
  age: "Age",
  muscle: "Muscle",
  proportions: "Proportions",
  hip: "Hip",
  torso: "Torso",
  leg: "Leg",
  waist: "Waist",
};

const UNITS = {
  height: "cm",
  chest: "cm",
  weight: "kg",
  age: "yrs",
  muscle: "%",
  proportions: "%",
  hip: "cm",
  torso: "cm",
  leg: "cm",
  waist: "cm",
};

const RANGES = {
  height: { min: 140, max: 200, default: 170 },
  chest: { min: 70, max: 120, default: 90 },
  weight: { min: 40, max: 150, default: 70 },
  age: { min: 10, max: 80, default: 25 },
  muscle: { min: 0, max: 100, default: 30 },
  proportions: { min: 0, max: 100, default: 50 },
  hip: { min: 70, max: 130, default: 95 },
  torso: { min: 60, max: 120, default: 85 },
  leg: { min: 70, max: 140, default: 100 },
  waist: { min: 55, max: 110, default: 75 },
};

const SKIN_TONES = [
  { name: "light", color: "#F5D7C3", label: "Fair" },
  { name: "medium", color: "#C4906B", label: "Moreno" },
  { name: "dark", color: "#6B4A3A", label: "Dark" },
];

const Dashboard = ({ user, onLogout }) => {
  const [selectedGender, setSelectedGender] = useState("female");
  const [selectedSkinTone, setSelectedSkinTone] = useState("medium");
  const [measurements, setMeasurements] = useState({
    height: RANGES.height.default,
    chest: RANGES.chest.default,
    weight: RANGES.weight.default,
    age: RANGES.age.default,
    muscle: RANGES.muscle.default,
    proportions: RANGES.proportions.default,
    hip: RANGES.hip.default,
    torso: RANGES.torso.default,
    leg: RANGES.leg.default,
    waist: RANGES.waist.default,
  });
  const [unit, setUnit] = useState("cm");

  const currentMeasurements = selectedGender === "male" 
    ? MALE_MEASUREMENTS 
    : FEMALE_MEASUREMENTS;

  const handleMeasurementChange = (key, value) => {
    const v = parseFloat(value);
    if (isNaN(v)) return;
    setMeasurements((prev) => ({ ...prev, [key]: v }));
  };

  const handleGenderChange = (gender) => {
    setSelectedGender(gender);
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="#4ECDC4"/>
              <path d="M16 8L20 12L16 16L12 12L16 8Z" fill="white"/>
              <path d="M16 16L20 20L16 24L12 20L16 16Z" fill="white" opacity="0.7"/>
            </svg>
          </div>
          <span className="logo-text">fitvision</span>
        </div>
        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="login-button">Login</button>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {/* Title Section */}
        <div className="title-section">
          <h1 className="main-title">Customize Your Body Profile</h1>
          <p className="subtitle">
            Select your body measurements to generate a personalized 3D body model for Virtual try-ons.
          </p>
        </div>

        <div className="content-wrapper">
          {/* ============================================ */}
          {/* LEFT COLUMN - MEASUREMENTS ONLY */}
          {/* ============================================ */}
          <div className="left-section">
            <div className="measurements-form">
              {currentMeasurements.map((key) => {
                const { min, max } = RANGES[key];
                const value = measurements[key];
                
                return (
                  <div key={key} className="measurement-row">
                    <div className="measurement-header">
                      <label className="measurement-label">
                        {LABELS[key]} ({UNITS[key]})
                      </label>
                      <div className="measurement-value">
                        {Math.round(value)}
                      </div>
                    </div>
                    
                    <div className="slider-container">
                      <input
                        type="range"
                        className="measurement-slider"
                        min={min}
                        max={max}
                        step="1"
                        value={value}
                        onChange={(e) => handleMeasurementChange(key, e.target.value)}
                      />
                      <div className="slider-track-bg"></div>
                      <div 
                        className="slider-track-fill"
                        style={{ width: `${((value - min) / (max - min)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Unit Toggle */}
            <div className="unit-toggle">
              <button
                className={`unit-btn ${unit === "cm" ? "active" : ""}`}
                onClick={() => setUnit("cm")}
              >
                ✓ Centimeters (cm)
              </button>
              <button
                className={`unit-btn ${unit === "in" ? "active" : ""}`}
                onClick={() => setUnit("in")}
              >
                Inches (in)
              </button>
            </div>

            <p className="privacy-note">*Measurements remain private and secure.</p>
          </div>

          {/* ============================================ */}
          {/* CENTER COLUMN - 3D MODEL VIEWER */}
          {/* ============================================ */}
          <div className="viewer-section">
            <div className="model-viewer-card">
              <BodyModelViewer
                measurements={measurements}
                gender={selectedGender}
                skinTone={selectedSkinTone}
              />
            </div>

            <button className="try-on-button">
              <span className="try-on-icon">👔</span>
              Try It On
              <span className="arrow">→</span>
            </button>
          </div>

          {/* ============================================ */}
          {/* RIGHT COLUMN - GENDER & SKIN TONE */}
          {/* ============================================ */}
          <div className="form-group">
            <h3 className="form-label">Select Your Gender & Skin Tone</h3>
            
            {/* Gender Selection */}
            <div className="gender-buttons">
              <button
                className={`gender-btn ${selectedGender === "male" ? "active" : ""}`}
                onClick={() => handleGenderChange("male")}
              >
                <span className="gender-icon">👤</span>
                Male
              </button>
              <button
                className={`gender-btn ${selectedGender === "female" ? "active" : ""}`}
                onClick={() => handleGenderChange("female")}
              >
                <span className="gender-icon">👤</span>
                Female
              </button>
            </div>

            {/* Skin Tone Selection */}
            <div className="skin-tone-selector">
              {SKIN_TONES.map((tone) => (
                <button
                  key={tone.name}
                  className={`skin-tone-btn ${selectedSkinTone === tone.name ? "active" : ""}`}
                  onClick={() => setSelectedSkinTone(tone.name)}
                  title={tone.label}
                >
                  <div 
                    className="skin-tone-circle"
                    style={{ backgroundColor: tone.color }}
                  />
                  <span className="skin-tone-label">{tone.label}</span>
                </button>
              ))}
            </div>

            <button className="ok-button">Ok</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;