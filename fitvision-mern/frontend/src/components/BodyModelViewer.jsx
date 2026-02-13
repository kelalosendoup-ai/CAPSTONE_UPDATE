import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader }    from "three/examples/jsm/loaders/GLTFLoader";
import { OBJLoader }     from "three/examples/jsm/loaders/OBJLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

// ─── Skin tones ───────────────────────────────────────────────────
const SKIN_TONES = {
  light:  new THREE.Color(0xFFDFC4),
  medium: new THREE.Color(0xC68642),
  dark:   new THREE.Color(0x6B3A2A),
};

// ─── Convert measurements to morph values ─────────────────────────
function toMorphValues(m = {}, gender = "male") {
  const {
    height      = 170,
    weight      = 70,
    age         = 25,
    muscle      = 30,
    proportions = 50,
    // Female-specific
    chest       = 90,
    // Body parts (both genders)
    hip         = 95,
    torso       = 85,
    leg         = 100,
    waist       = 75,
  } = m;

  const norm = (v, neutral, onePoint) => (v - neutral) / Math.abs(onePoint - neutral);

  const baseValues = {
    height:      norm(height,      170,  195),
    weight:      norm(weight,       70,  100),
    age:         norm(age,          25,   55),
    muscle:      norm(muscle,       30,   70),
    proportions: norm(proportions,  50,   80),
    hip:         norm(hip,          95,  120),
    torso:       norm(torso,        85,  110),
    leg:         norm(leg,         100,  125),
    waist:       norm(waist,        75,  100),
  };

  if (gender === "female") {
    baseValues.chest = norm(chest, 90, 110);
  }

  return baseValues;
}

// ─── Apply GLB blend shape influences ─────────────────────────────
function applyGLBMorphs(model, mv) {
  model.traverse((child) => {
    if (!child.isMesh || !child.morphTargetDictionary) return;
    const d = child.morphTargetDictionary;
    
    for (const [k, v] of Object.entries(mv)) {
      const hi = `${k}_max`, lo = `${k}_min`;
      if (v >= 0) {
        if (hi in d) child.morphTargetInfluences[d[hi]] = v;
        if (lo in d) child.morphTargetInfluences[d[lo]] = 0;
      } else {
        if (lo in d) child.morphTargetInfluences[d[lo]] = -v;
        if (hi in d) child.morphTargetInfluences[d[hi]] = 0;
      }
    }
  });
}

// ─── Apply OBJ delta morphs from morphs.json ──────────────────────
function applyOBJMorphs(model, mv, data) {
  if (!data) return;
  model.traverse((child) => {
    if (!child.isMesh || !child.userData.basePositions) return;
    const base = child.userData.basePositions;
    const pos  = child.geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i++) pos[i] = base[i];
    
    for (const [k, v] of Object.entries(mv)) {
      if (!v) continue;
      const delta = data.morphs?.[v > 0 ? `${k}_max` : `${k}_min`];
      if (!delta) continue;
      const t = Math.abs(v);
      const n = Math.min(pos.length, delta.length);
      for (let i = 0; i < n; i++) pos[i] += delta[i] * t;
    }
    
    child.geometry.attributes.position.needsUpdate = true;
    child.geometry.computeVertexNormals();
  });
}

// ─── Safe material replacement ───────────────────────────────────
function setSkinMaterial(child, color) {
  const old = Array.isArray(child.material) ? child.material : [child.material];
  old.forEach((mat) => {
    if (!mat) return;
    ["map","normalMap","roughnessMap","metalnessMap",
     "aoMap","emissiveMap","alphaMap","bumpMap","envMap"]
      .forEach((s) => { if (mat[s]) { mat[s].dispose(); mat[s]=null; } });
    mat.dispose();
  });
  const isEye = (child.name||"").toLowerCase().includes("eye");
  child.material = new THREE.MeshStandardMaterial({
    color:     isEye ? new THREE.Color(0x2B1A0A) : color,
    roughness: isEye ? 0.2 : 0.65,
    metalness: 0,
    side:      THREE.DoubleSide,
  });
}

function applySkinTone(model, tone) {
  const c = SKIN_TONES[tone] ?? SKIN_TONES.medium;
  model.traverse((ch) => { if (ch.isMesh) setSkinMaterial(ch, c); });
}

// ─── PORTRAIT MODE - ZOOMED IN ────────────────────────────────────
function wrapAndFit(rawModel, camera, controls) {
  const wrapper = new THREE.Group();
  wrapper.add(rawModel);

  const rawBox  = new THREE.Box3().setFromObject(rawModel);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  const maxDim  = Math.max(rawSize.x, rawSize.y, rawSize.z);
  
  // INCREASED scale for closer zoom (10 instead of 8)
  const scale   = maxDim > 0 ? 10 / maxDim : 1;
  wrapper.scale.setScalar(scale);

  const sBox    = new THREE.Box3().setFromObject(wrapper);
  const sCenter = sBox.getCenter(new THREE.Vector3());
  const sSize   = sBox.getSize(new THREE.Vector3());
  wrapper.position.set(-sCenter.x, -sCenter.y, -sCenter.z);

  // PORTRAIT MODE: Tighter vertical framing
  const dist = sSize.y * 1.4;  // Changed from 2.2 to 1.4
  camera.position.set(0, sSize.y * 0.15, dist);
  camera.lookAt(0, 0, 0);
  camera.near = 0.01;
  camera.far  = dist * 20;
  camera.updateProjectionMatrix();
  
  controls.target.set(0, 0, 0);
  controls.minDistance = dist * 0.5;
  controls.maxDistance = dist * 3;
  controls.update();

  console.log(`[Viewer] Portrait mode | scale: ${scale.toFixed(4)} | distance: ${dist.toFixed(2)}`);
  return wrapper;
}

// ─── Component ────────────────────────────────────────────────────
const BodyModelViewer = ({ gender = "male", measurements = {}, skinTone = "medium" }) => {
  const mountRef     = useRef(null);
  const sceneRef     = useRef(null);
  const cameraRef    = useRef(null);
  const rendererRef  = useRef(null);
  const controlsRef  = useRef(null);
  const wrapperRef   = useRef(null);
  const morphDataRef = useRef(null);
  const modeRef      = useRef("glb");
  const hasLoadedRef = useRef(false);

  const genderRef   = useRef(gender);
  const skinToneRef = useRef(skinTone);
  const measureRef  = useRef(measurements);
  genderRef.current   = gender;
  skinToneRef.current = skinTone;
  measureRef.current  = measurements;

  const clearModel = () => {
    if (!wrapperRef.current || !sceneRef.current) return;
    
    console.log("[Viewer] Clearing old model...");
    sceneRef.current.remove(wrapperRef.current);
    
    wrapperRef.current.traverse((child) => {
      if (!child.isMesh) return;
      if (child.geometry) child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (!mat) return;
        Object.keys(mat).forEach((key) => {
          if (mat[key] && mat[key].isTexture) mat[key].dispose();
        });
        mat.dispose();
      });
    });
    
    while (wrapperRef.current.children.length > 0) {
      wrapperRef.current.remove(wrapperRef.current.children[0]);
    }
    
    wrapperRef.current = null;
    console.log("[Viewer] ✓ Model cleared");
  };

  const loadGLBAsync = (g) => new Promise((res, rej) =>
    new GLTFLoader().load(`/models/${g}-body-morphs.glb`,
      (gltf) => { 
        modeRef.current="glb"; 
        console.log(`[Viewer] GLB loaded: ${g}-body-morphs.glb`);
        res(gltf.scene); 
      }, 
      undefined, 
      rej
    )
  );

  const loadOBJAsync = async (g) => {
    modeRef.current = "obj";
    morphDataRef.current = null;
    try {
      const r = await fetch(`/models/${g}-morphs.json`);
      if (r.ok) morphDataRef.current = await r.json();
    } catch(_) {}
    return new Promise((res, rej) =>
      new OBJLoader().load(`/models/${g}-base.obj`, (obj) => {
        if (morphDataRef.current) {
          obj.traverse((c) => {
            if (c.isMesh)
              c.userData.basePositions = c.geometry.attributes.position.array.slice();
          });
        }
        console.log(`[Viewer] OBJ loaded: ${g}-base.obj`);
        res(obj);
      }, undefined, rej)
    );
  };

  const loadModel = async (g) => {
    console.log(`[Viewer] === Loading ${g} model ===`);
    clearModel();
    
    let rawModel;
    try {
      console.log(`[Viewer] Trying GLB: /models/${g}-body-morphs.glb`);
      rawModel = await loadGLBAsync(g);
      console.log("[Viewer] ✓ GLB loaded successfully");
    } catch(e1) {
      console.warn("[Viewer] GLB failed:", e1.message, "→ OBJ fallback");
      try {
        rawModel = await loadOBJAsync(g);
        console.log("[Viewer] ✓ OBJ loaded successfully");
      } catch(e2) {
        console.error("[Viewer] All loaders failed:", e2.message);
        rawModel = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.4, 1.6, 8, 16),
          new THREE.MeshStandardMaterial({ color:0xff4444, wireframe:true })
        );
      }
    }
    
    applySkinTone(rawModel, skinToneRef.current);
    const wrapper = wrapAndFit(rawModel, cameraRef.current, controlsRef.current);
    sceneRef.current.add(wrapper);
    wrapperRef.current = wrapper;
    
    console.log("[Viewer] ✓ Model added to scene");

    const mv = toMorphValues(measureRef.current, genderRef.current);
    if (modeRef.current === "glb") applyGLBMorphs(rawModel, mv);
    else                           applyOBJMorphs(rawModel, mv, morphDataRef.current);
    
    console.log("[Viewer] ✓ Morphs applied");
  };

  // Init scene once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = mount.clientWidth || 400;
    const h = mount.clientHeight || 600;  // Portrait height

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, w/h, 0.01, 10000);
    camera.position.set(0, 0, 20);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xfff4e0, 2.0);
    key.position.set(4, 8, 6);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd0e8ff, 0.6);
    fill.position.set(-4, 2, -4);
    scene.add(fill);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(6, 64),
      new THREE.MeshStandardMaterial({ color: 0x1e1e36, roughness:1 })
    );
    ground.rotation.x = -Math.PI/2;
    ground.position.y = -4.1;
    scene.add(ground);

    const animate = () => { 
      requestAnimationFrame(animate); 
      controls.update(); 
      renderer.render(scene, camera); 
    };
    animate();

    const onResize = () => {
      camera.aspect = mount.clientWidth/mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      loadModel(genderRef.current);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      clearModel();
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gender change
  const prevGenderRef = useRef(gender);
  useEffect(() => {
    if (prevGenderRef.current === gender) return;
    
    console.log(`[Viewer] Gender changed: ${prevGenderRef.current} → ${gender}`);
    prevGenderRef.current = gender;
    
    if (sceneRef.current) {
      loadModel(gender);
    }
  }, [gender]);

  // Skin tone change
  useEffect(() => {
    if (!wrapperRef.current) return;
    applySkinTone(wrapperRef.current, skinTone);
  }, [skinTone]);

  // Measurement change
  useEffect(() => {
    if (!wrapperRef.current) return;
    const mv = toMorphValues(measurements, gender);
    const rawModel = wrapperRef.current.children[0];
    if (!rawModel) return;
    if (modeRef.current === "glb") applyGLBMorphs(rawModel, mv);
    else                           applyOBJMorphs(rawModel, mv, morphDataRef.current);
  }, [measurements, gender]);

  return (
    <div ref={mountRef} style={{
      width:"100%", 
      height:"100%",
      borderRadius:"12px", 
      overflow:"hidden", 
      background:"#1a1a2e"
    }} />
  );
};

export default BodyModelViewer;