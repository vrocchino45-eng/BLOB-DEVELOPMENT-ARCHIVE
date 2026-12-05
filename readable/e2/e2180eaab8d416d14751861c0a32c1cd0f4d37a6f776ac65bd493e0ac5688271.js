export function renderCameraTab(state) {
  const s = state.get();
  const activeSubtab = s.workspace.activeSubtabs.camera;
  const cam = s.camera;

  if (activeSubtab === "lens") {
    return `
      <div class="group">
        <h3>Lens</h3>
        <div class="col">
          <label>Lens Preset</label>
          <select id="camera-lens-select">
            <option value="wide_18" ${cam.lensPreset === "wide_18" ? "selected" : ""}>Wide 18</option>
            <option value="standard_35" ${cam.lensPreset === "standard_35" ? "selected" : ""}>Standard 35</option>
            <option value="portrait_50" ${cam.lensPreset === "portrait_50" ? "selected" : ""}>Portrait 50</option>
            <option value="tele_85" ${cam.lensPreset === "tele_85" ? "selected" : ""}>Tele 85</option>
          </select>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "framing") {
    return `
      <div class="group">
        <h3>Framing</h3>
        <div class="stack-list">
          <div class="stack-row"><span>Frame Guide</span><strong>${cam.showFrameGuide ? "On" : "Off"}</strong></div>
          <div class="stack-row"><span>Safe Frame</span><strong>${cam.showSafeFrame ? "On" : "Off"}</strong></div>
          <div class="stack-row"><span>Letterbox</span><strong>${cam.showLetterbox ? "On" : "Off"}</strong></div>
          <div class="stack-row"><span>Aspect</span><strong>${cam.aspectRatioPreset}</strong></div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "cinematic") {
    return `
      <div class="group">
        <h3>Cinematic</h3>
        <div class="stack-list">
          <div class="stack-row"><span>Enabled</span><strong>${cam.cinematic.enabled ? "Yes" : "No"}</strong></div>
          <div class="stack-row"><span>Profile</span><strong>${cam.cinematic.profile}</strong></div>
          <div class="stack-row"><span>Transition</span><strong>${cam.cinematic.transitionSpeed}</strong></div>
          <div class="stack-row"><span>Rail Mode</span><strong>${cam.cinematic.railMode ? "On" : "Off"}</strong></div>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Mode</h3>

      <div class="col">
        <label>Camera Mode</label>
        <select id="camera-mode-select">
          <option value="world_manual" ${cam.mode === "world_manual" ? "selected" : ""}>World Manual</option>
          <option value="third_person" ${cam.mode === "third_person" ? "selected" : ""}>Third Person</option>
          <option value="orbit" ${cam.mode === "orbit" ? "selected" : ""}>Orbit</option>
          <option value="shoulder" ${cam.mode === "shoulder" ? "selected" : ""}>Shoulder</option>
        </select>
      </div>

      <div class="col">
        <label>Yaw</label>
        <input id="camera-yaw-input" type="range" min="-3.14" max="3.14" step="0.01" value="${cam.manualYaw}">
      </div>

      <div class="col">
        <label>Pitch</label>
        <input id="camera-pitch-input" type="range" min="0.1" max="1.25" step="0.01" value="${cam.manualPitch}">
      </div>

      <div class="col">
        <label>Zoom</label>
        <input id="camera-zoom-input" type="range" min="18" max="160" step="1" value="${cam.worldZoom}">
      </div>
    </div>
  `;
}
