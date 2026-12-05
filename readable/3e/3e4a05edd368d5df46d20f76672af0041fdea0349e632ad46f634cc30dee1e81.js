function rows(items, leftKey, rightKey) {
  if (!items?.length) return '<p class="subtle">No data loaded.</p>';
  return `<div class="stack-list">${items
    .map(
      (item) => `
        <div class="stack-row">
          <span>${item[leftKey] ?? "—"}</span>
          <strong>${
            Array.isArray(item[rightKey])
              ? item[rightKey].join(", ")
              : (item[rightKey] ?? "—")
          }</strong>
        </div>`
    )
    .join("")}</div>`;
}

function section(title, body) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      ${body}
    </div>
  `;
}

export function renderCameraTab(state) {
  const s = state.get();
  const mode = s.camera?.mode || "World";

  const modeRows = [
    { name: "True First", value: "Direct first-person view" },
    { name: "Third", value: "Default dynamic follow gameplay view" },
    { name: "Aerial", value: "High tracking overview" },
    { name: "World", value: "Wide framing / manual-feel overview" }
  ];

  const controlRows = [
    { name: "Keyboard Cycle", value: "C" },
    { name: "Keyboard Direct Modes", value: "1, 2, 3, 4" },
    { name: "Gamepad Cycle", value: "Right Stick Click (R3)" },
    { name: "Look / Turn", value: "Arrow Keys / Right Stick" }
  ];

  const statusRows = [
    { name: "Mode", value: mode },
    { name: "Default Gameplay Mode", value: "Third" },
    { name: "Follow Behavior", value: "Dynamic camera follow" },
    { name: "Use", value: "Traversal / framing / runtime reads" }
  ];

  return `
    <div class="group">
      <h3>Camera</h3>

      <label for="camera-mode-select">Mode</label>
      <select id="camera-mode-select">
        ${["True First", "Third", "Aerial", "World"]
          .map(
            (value) => `
              <option value="${value}" ${mode === value ? "selected" : ""}>
                ${value}
              </option>
            `
          )
          .join("")}
      </select>
    </div>

    ${section("Camera Modes", rows(modeRows, "name", "value"))}

    ${section("Camera Controls", rows(controlRows, "name", "value"))}

    ${section("Camera Status", rows(statusRows, "name", "value"))}
  `;
}
