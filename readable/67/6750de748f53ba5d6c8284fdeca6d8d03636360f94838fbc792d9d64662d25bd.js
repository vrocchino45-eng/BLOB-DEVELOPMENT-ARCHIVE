export function renderCoreTab(state) {
  const s = state.get();
  const data = state.data;
  const activeSubtab = s.workspace.activeSubtabs.core;
  const core = state.getResolvedCoreProfile();

  if (activeSubtab === "growth") {
    return `
      <div class="group">
        <h3>Growth State</h3>

        <div class="col">
          <label>Runtime Scale</label>
          <input
            id="core-runtimeScale"
            type="range"
            min="0.5"
            max="3"
            step="0.05"
            value="${s.core.runtimeScale}"
          >
          <div class="subtle">Current: ${s.core.runtimeScale.toFixed(2)}</div>
        </div>

        <div class="col">
          <label>Runtime Speed</label>
          <input
            id="core-runtimeSpeed"
            type="range"
            min="0.5"
            max="3"
            step="0.05"
            value="${s.core.runtimeSpeed}"
          >
          <div class="subtle">Current: ${s.core.runtimeSpeed.toFixed(2)}</div>
        </div>

        <div class="col">
          <label>Runtime Glow</label>
          <input
            id="core-runtimeGlow"
            type="range"
            min="0.2"
            max="3"
            step="0.05"
            value="${s.core.runtimeGlow}"
          >
          <div class="subtle">Current: ${s.core.runtimeGlow.toFixed(2)}</div>
        </div>

        <div class="stack-list">
          <div class="stack-row"><span>Growth State</span><strong>${s.core.growthStateId}</strong></div>
          <div class="stack-row"><span>Orbiter Slots</span><strong>${s.core.orbiterSlotCount}</strong></div>
          <div class="stack-row"><span>Pulse Profile</span><strong>${s.core.pulseProfile}</strong></div>
          <div class="stack-row"><span>Movement</span><strong>${s.core.movementProfile}</strong></div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "abilities") {
    return `
      <div class="group">
        <h3>Abilities</h3>

        <div class="col">
          <label>Pulse Profile</label>
          <select id="core-pulseProfile">
            ${pulseOptions(s.core.pulseProfile)}
          </select>
        </div>

        <div class="col">
          <label>Movement Profile</label>
          <select id="core-movementProfile">
            ${movementOptions(s.core.movementProfile)}
          </select>
        </div>

        <p class="subtle">
          Next pass can bind this to workbook-driven player ability registries.
        </p>
      </div>
    `;
  }

  if (activeSubtab === "chemistry_bias") {
    return `
      <div class="group">
        <h3>Chemistry Bias</h3>
        <p class="subtle">
          This is where chemistry affinities will become part of core runtime.
        </p>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Core Identity</h3>

      <div class="col">
        <label>Core Profile</label>
        <select id="core-core-select">
          ${data.cores
            .map(
              (item) => `
                <option value="${item.coreId}" ${
                  item.coreId === s.core.coreId ? "selected" : ""
                }>
                  ${item.name || item.coreId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="diagram-readout">
        <div class="mini-card"><strong>Name</strong><br>${core?.name || "n/a"}</div>
        <div class="mini-card"><strong>Tier</strong><br>${core?.tier || "n/a"}</div>
        <div class="mini-card"><strong>Scale</strong><br>${core?.scale || "n/a"}</div>
        <div class="mini-card"><strong>Slots</strong><br>${s.core.orbiterSlotCount}</div>
      </div>
    </div>
  `;
}

function pulseOptions(selected) {
  const items = [
    "standard_pulse",
    "wide_pulse",
    "focused_pulse",
    "slow_heavy_pulse",
    "fast_light_pulse"
  ];

  return items
    .map(
      (item) => `
        <option value="${item}" ${item === selected ? "selected" : ""}>
          ${humanize(item)}
        </option>
      `
    )
    .join("");
}

function movementOptions(selected) {
  const items = ["glide", "heavy", "nimble", "drift", "surge"];

  return items
    .map(
      (item) => `
        <option value="${item}" ${item === selected ? "selected" : ""}>
          ${humanize(item)}
        </option>
      `
    )
    .join("");
}

function humanize(v) {
  return String(v || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}
