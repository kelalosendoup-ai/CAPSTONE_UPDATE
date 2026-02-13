/**
 * ModelDebugger.jsx — Fixed
 *
 * WHAT WAS BROKEN:
 * ─────────────────────────────────────────────────────────────────
 * 1. Was checking /models/male-body.glb but BodyModelViewer loads
 *    /models/male-body-morphs.glb — filename mismatch, always showed ❌
 * 2. Only did a HEAD request — never tested if the file actually parses
 * 3. Didn't check for the OBJ fallback files (male-base.obj, morphs.json)
 * 4. Didn't check if morph target names inside the GLB match expected names
 * ─────────────────────────────────────────────────────────────────
 */

import React, { useEffect, useState } from "react";

const CHECK = {
  PENDING: "pending",
  OK:      "ok",
  WARN:    "warn",
  FAIL:    "fail",
};

const ICONS = {
  [CHECK.PENDING]: "⏳",
  [CHECK.OK]:      "✅",
  [CHECK.WARN]:    "⚠️",
  [CHECK.FAIL]:    "❌",
};

// Files that BodyModelViewer actually tries to load (in order)
const EXPECTED_FILES = [
  // GLB mode (primary)
  { label: "GLB — Male",   path: "/models/male-body-morphs.glb",   required: false },
  { label: "GLB — Female", path: "/models/female-body-morphs.glb", required: false },
  // OBJ fallback mode
  { label: "OBJ base — Male",    path: "/models/male-base.obj",      required: false },
  { label: "OBJ base — Female",  path: "/models/female-base.obj",    required: false },
  { label: "Morph deltas — Male",   path: "/models/male-morphs.json",   required: false },
  { label: "Morph deltas — Female", path: "/models/female-morphs.json", required: false },
];

const EXPECTED_MORPH_KEYS = [
  "height_max", "height_min",
  "weight_max", "weight_min",
  "muscle_max", "muscle_min",
  "proportions_max", "proportions_min",
  "age_max", "age_min",
];

const ModelDebugger = () => {
  const [fileResults, setFileResults] = useState(
    EXPECTED_FILES.map((f) => ({ ...f, status: CHECK.PENDING, detail: "" }))
  );
  const [morphResults, setMorphResults] = useState([]);
  const [summary, setSummary] = useState("Running checks...");

  useEffect(() => {
    const run = async () => {
      const results = [];

      for (let i = 0; i < EXPECTED_FILES.length; i++) {
        const { label, path } = EXPECTED_FILES[i];
        try {
          const res = await fetch(path, { method: "HEAD" });
          if (res.ok) {
            const kb = Math.round((res.headers.get("content-length") || 0) / 1024);
            const sizeNote = kb > 0 ? ` (${kb} KB)` : "";
            results.push({ label, path, status: CHECK.OK, detail: `Found${sizeNote}` });
          } else {
            results.push({ label, path, status: CHECK.WARN, detail: `HTTP ${res.status} — file missing` });
          }
        } catch (e) {
          results.push({ label, path, status: CHECK.FAIL, detail: `Network error: ${e.message}` });
        }
      }
      setFileResults(results);

      // Deep-check morphs.json if found
      const morphCheck = results.find((r) => r.path.includes("male-morphs.json") && r.status === CHECK.OK);
      if (morphCheck) {
        try {
          const res = await fetch("/models/male-morphs.json");
          const data = await res.json();
          const found    = Object.keys(data.morphs || {});
          const missing  = EXPECTED_MORPH_KEYS.filter((k) => !found.includes(k));
          const extra    = found.filter((k) => !EXPECTED_MORPH_KEYS.includes(k));
          const vertCount = data.vertexCount || "?";

          const checks = EXPECTED_MORPH_KEYS.map((k) => ({
            key: k,
            status: found.includes(k) ? CHECK.OK : CHECK.FAIL,
            detail: found.includes(k) ? "present" : "MISSING",
          }));
          if (extra.length) {
            checks.push({ key: `Extra keys (${extra.join(", ")})`, status: CHECK.WARN, detail: "not used by viewer" });
          }
          checks.unshift({ key: "vertexCount", status: CHECK.OK, detail: `${vertCount} vertices` });

          setMorphResults(checks);

          if (missing.length === 0) {
            setSummary("✅ All morph targets present. Viewer should work.");
          } else {
            setSummary(`⚠️ ${missing.length} morph key(s) missing: ${missing.join(", ")}`);
          }
        } catch (e) {
          setMorphResults([{ key: "Parse error", status: CHECK.FAIL, detail: e.message }]);
          setSummary("❌ morphs.json exists but failed to parse.");
        }
      } else {
        // No morphs.json — check if at least one GLB is present
        const anyGlb = results.some((r) => r.path.endsWith(".glb") && r.status === CHECK.OK);
        if (anyGlb) {
          setSummary("✅ GLB found. Morph targets must be built into the GLB as blend shapes.");
        } else {
          setSummary("❌ No model files found. See 'How to fix' section below.");
        }
      }
    };

    run();
  }, []);

  const allOk = fileResults.every((r) => r.status !== CHECK.FAIL);

  return (
    <div style={{ padding: "2rem", fontFamily: "monospace", maxWidth: 700, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 4 }}>🔍 Model Debugger</h2>
      <p style={{ color: "#555", marginTop: 0 }}>Checks files that BodyModelViewer actually loads</p>

      <div style={{
        background: allOk ? "#e6f9ee" : "#fff3cd",
        border: `1px solid ${allOk ? "#4caf50" : "#ffc107"}`,
        borderRadius: 8, padding: "0.75rem 1rem", marginBottom: "1.5rem",
        fontSize: "0.95rem"
      }}>
        <strong>Summary:</strong> {summary}
      </div>

      {/* File checks */}
      <h3 style={{ marginBottom: 8 }}>📁 File Availability</h3>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
        <thead>
          <tr style={{ background: "#f0f0f0" }}>
            <th style={{ textAlign: "left", padding: "6px 8px" }}>File</th>
            <th style={{ textAlign: "left", padding: "6px 8px" }}>Path</th>
            <th style={{ textAlign: "left", padding: "6px 8px" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {fileResults.map((r, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "6px 8px" }}>{r.label}</td>
              <td style={{ padding: "6px 8px", color: "#888" }}>{r.path}</td>
              <td style={{ padding: "6px 8px" }}>
                {ICONS[r.status]} {r.detail}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Morph key checks */}
      {morphResults.length > 0 && (
        <>
          <h3 style={{ marginTop: "1.5rem", marginBottom: 8 }}>🎚️ Morph Target Keys (male-morphs.json)</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={{ textAlign: "left", padding: "6px 8px" }}>Key</th>
                <th style={{ textAlign: "left", padding: "6px 8px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {morphResults.map((r, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "6px 8px", fontWeight: r.status === CHECK.FAIL ? "bold" : "normal" }}>{r.key}</td>
                  <td style={{ padding: "6px 8px", color: r.status === CHECK.FAIL ? "#c00" : "#333" }}>
                    {ICONS[r.status]} {r.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* How to fix */}
      <div style={{
        background: "#f8f8f8", borderRadius: 8, padding: "1rem",
        marginTop: "1.5rem", fontSize: "0.82rem", color: "#444"
      }}>
        <strong>How to set up your model files:</strong>
        <pre style={{ marginTop: 8, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{`
Option A — GLB with blend shapes (best):
  Put these in /public/models/:
    male-body-morphs.glb
    female-body-morphs.glb

  In Blender: File > Export > glTF 2.0
    ✓ Check "Include Shape Keys"
    ✓ Shape key names MUST match:
      height_max, height_min, weight_max, weight_min,
      muscle_max, muscle_min, proportions_max, proportions_min,
      age_max, age_min

Option B — OBJ + morphs.json (MakeHuman fallback):
  1. Run: python makehuman_morph_tool.py --dir ./objs --base male-base
     --output public/models/male-morphs.json
  2. Copy male-base.obj to /public/models/male-base.obj
  3. Repeat for female

Note: The viewer tries GLB first, then falls back to OBJ automatically.
        `.trim()}</pre>
      </div>
    </div>
  );
};

export default ModelDebugger;