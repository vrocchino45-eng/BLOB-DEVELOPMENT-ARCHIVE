export function renderControlsTab(state) {
  const s = state.get();
  const activeSubtab = s.workspace.activeSubtabs.controls;
  const controls = s.controls;

  if (activeSubtab === "mouse") {
    return `
      <div class="group">
        <h3>Mouse</h3>

        <div class="col">
          <label>Invert Y</label>
          <select id="controls-mouse-invertY">
            <option value="false" ${controls.mouse.invertY ? "" : "selected"}>Off</option>
            <option value="true" ${controls.mouse.invertY ? "selected" : ""}>On</option>
          </select>
        </div>

        <div class="col">
          <label>Sensitivity</label>
          <input id="controls-mouse-sensitivity" type="range" min="0.2" max="2" step="0.05" value="${controls.mouse.sensitivity}">
        </div>
      </div>
    `;
  }

  if (activeSubtab === "gamepad") {
    return `
      <div class="group">
        <h3>Xbox Controller</h3>

        <div class="col">
          <label>Enabled</label>
          <select id="controls-gamepad-enabled">
            <option value="true" ${controls.gamepad.enabled ? "selected" : ""}>Yes</option>
            <option value="false" ${controls.gamepad.enabled ? "" : "selected"}>No</option>
          </select>
        </div>

        <div class="col">
          <label>Pulse Button</label>
          <select id="controls-gamepad-pulseButton">
            ${buttonOptions(controls.gamepad.pulseButton)}
          </select>
        </div>

        <div class="col">
          <label>Interact Button</label>
          <select id="controls-gamepad-interactButton">
            ${buttonOptions(controls.gamepad.interactButton)}
          </select>
        </div>

        <div class="col">
          <label>Boost Button</label>
          <select id="controls-gamepad-boostButton">
            ${triggerOptions(controls.gamepad.boostButton)}
          </select>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "accessibility") {
    return `
      <div class="group">
        <h3>Accessibility</h3>

        <div class="col">
          <label>Hold To Pulse</label>
          <select id="controls-accessibility-holdToPulse">
            <option value="false" ${controls.accessibility.holdToPulse ? "" : "selected"}>Off</option>
            <option value="true" ${controls.accessibility.holdToPulse ? "selected" : ""}>On</option>
          </select>
        </div>

        <div class="col">
          <label>Reduce Motion</label>
          <select id="controls-accessibility-reduceMotion">
            <option value="false" ${controls.accessibility.reduceMotion ? "" : "selected"}>Off</option>
            <option value="true" ${controls.accessibility.reduceMotion ? "selected" : ""}>On</option>
          </select>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Keyboard</h3>

      <div class="col">
        <label>Move Up</label>
        <select id="controls-keyboard-moveUp">${keyOptions(controls.keyboard.moveUp)}</select>
      </div>

      <div class="col">
        <label>Move Down</label>
        <select id="controls-keyboard-moveDown">${keyOptions(controls.keyboard.moveDown)}</select>
      </div>

      <div class="col">
        <label>Move Left</label>
        <select id="controls-keyboard-moveLeft">${keyOptions(controls.keyboard.moveLeft)}</select>
      </div>

      <div class="col">
        <label>Move Right</label>
        <select id="controls-keyboard-moveRight">${keyOptions(controls.keyboard.moveRight)}</select>
      </div>

      <div class="col">
        <label>Pulse</label>
        <select id="controls-keyboard-pulse">${keyOptions(controls.keyboard.pulse)}</select>
      </div>

      <div class="col">
        <label>Boost</label>
        <select id="controls-keyboard-boost">${keyOptions(controls.keyboard.boost)}</select>
      </div>

      <div class="col">
        <label>Camera Toggle</label>
        <select id="controls-keyboard-cameraToggle">${keyOptions(controls.keyboard.cameraToggle)}</select>
      </div>
    </div>
  `;
}

function keyOptions(selected) {
  const options = [
    "KeyW", "KeyA", "KeyS", "KeyD",
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
    "KeyQ", "KeyE", "KeyR", "KeyF", "KeyC", "Space",
    "ShiftLeft", "ShiftRight"
  ];

  return options
    .map((code) => `<option value="${code}" ${code === selected ? "selected" : ""}>${code}</option>`)
    .join("");
}

function buttonOptions(selected) {
  return ["A", "B", "X", "Y"]
    .map((code) => `<option value="${code}" ${code === selected ? "selected" : ""}>${code}</option>`)
    .join("");
}

function triggerOptions(selected) {
  return ["LT", "RT", "LB", "RB"]
    .map((code) => `<option value="${code}" ${code === selected ? "selected" : ""}>${code}</option>`)
    .join("");
}
