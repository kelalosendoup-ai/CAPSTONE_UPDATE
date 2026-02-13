import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import './ProfilePage.css';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [selectedGender, setSelectedGender] = useState('male');
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState(null);
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const modelRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const animationIdRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    const w = mountRef.current.clientWidth;
    const h = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2A2E3F);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
    camera.position.set(0, 1.5, 3);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 1.5;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI / 1.5;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 8, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const fillLight = new THREE.DirectionalLight(0x4ECDC4, 0.4);
    fillLight.position.set(-5, 3, -5);
    scene.add(fillLight);

    const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
    backLight.position.set(0, 3, -5);
    scene.add(backLight);

    // Ground
    const groundGeometry = new THREE.CircleGeometry(8, 64);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x1E2232, 
      roughness: 0.8,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Animation loop
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Load initial model
    loadModel(selectedGender);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (mountRef.current && rendererRef.current && mountRef.current.contains(rendererRef.current.domElement)) {
        mountRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, []);

  // Load model based on gender
  const loadModel = async (gender) => {
    if (!sceneRef.current) return;

    setModelLoading(true);
    setModelError(null);

    // Remove previous model
    if (modelRef.current) {
      sceneRef.current.remove(modelRef.current);
      modelRef.current.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach(mat => mat.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });
      modelRef.current = null;
    }

    // Load new model
    const loader = new GLTFLoader();
    const modelPath = `/models/${gender}-profile.glb`;

    console.log(`Attempting to load model from: ${modelPath}`);

    loader.load(
      modelPath,
      (gltf) => {
        const model = gltf.scene;
        
        // Apply better materials
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            if (child.material) {
              child.material.roughness = 0.7;
              child.material.metalness = 0.1;
            }
          }
        });
        
        // Center and scale model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 1.8 / maxDim;
        model.scale.setScalar(scale);
        
        model.position.x = -center.x * scale;
        model.position.y = -box.min.y * scale;
        model.position.z = -center.z * scale;

        sceneRef.current.add(model);
        modelRef.current = model;
        
        setModelLoading(false);
        setModelError(null);
        
        console.log(`✅ ${gender} profile model loaded successfully`);
      },
      (progress) => {
        const percentComplete = (progress.loaded / progress.total * 100).toFixed(2);
        console.log(`Loading ${gender} model: ${percentComplete}%`);
      },
      (error) => {
        console.error(`Error loading ${gender} model:`, error);
        setModelLoading(false);
        setModelError(`Could not load ${gender} model. Make sure ${gender}-profile.glb is in /public/models/`);
      }
    );
  };

  // Handle gender change
  useEffect(() => {
    if (sceneRef.current) {
      loadModel(selectedGender);
    }
  }, [selectedGender]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleBack = () => {
    navigate('/landing');
  };

  const handleDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="profile-page">
      {/* Top Navigation */}
      <div className="profile-nav">
        <div className="fitvision-logo">
          <i className="fa-solid fa-cube"></i>
          <span>FitVision</span>
        </div>

        <div className="nav-icons">
          <button className="nav-icon-btn" onClick={handleBack} title="Back">
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <button className="nav-icon-btn" onClick={handleLogout} title="Logout">
            <i className="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">
        {/* Left Side - User Info */}
        <div className="profile-info">
          <div className="user-avatar">
            <i className="fa-solid fa-user"></i>
          </div>
          
          <h2>Welcome, {user.username || 'User'}!</h2>
          <p className="user-email">{user.email || 'user@example.com'}</p>

          <div className="profile-stats">
            <div className="stat-item">
              <i className="fa-solid fa-calendar"></i>
              <span>Member since {new Date().getFullYear()}</span>
            </div>
            <div className="stat-item">
              <i className="fa-solid fa-dumbbell"></i>
              <span>0 Workouts</span>
            </div>
          </div>

          {/* Gender Selection */}
          <div className="gender-selection">
            <h3>Select Profile Model</h3>
            <div className="gender-buttons">
              <button 
                className={`gender-btn ${selectedGender === 'male' ? 'active' : ''}`}
                onClick={() => setSelectedGender('male')}
              >
                <i className="fa-solid fa-mars"></i>
                Male
              </button>
              <button 
                className={`gender-btn ${selectedGender === 'female' ? 'active' : ''}`}
                onClick={() => setSelectedGender('female')}
              >
                <i className="fa-solid fa-venus"></i>
                Female
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <button className="dashboard-btn" onClick={handleDashboard}>
            <i className="fa-solid fa-sliders"></i>
            Customize Body Profile
          </button>
        </div>

        {/* Right Side - 3D Model */}
        <div className="model-viewer">
          <div ref={mountRef} className="model-canvas"></div>
          
          {/* Loading indicator */}
          {modelLoading && (
            <div className="model-loading">
              <i className="fa-solid fa-spinner fa-spin"></i>
              <span>Loading {selectedGender} model...</span>
            </div>
          )}
          
          {/* Error message */}
          {modelError && (
            <div className="model-error">
              <i className="fa-solid fa-exclamation-triangle"></i>
              <span>{modelError}</span>
            </div>
          )}
          
          {/* Model label */}
          {!modelLoading && !modelError && (
            <div className="model-label">
              {selectedGender === 'male' ? 'Male' : 'Female'} Profile Model
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;