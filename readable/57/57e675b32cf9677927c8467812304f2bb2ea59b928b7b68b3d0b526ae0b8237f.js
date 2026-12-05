export function renderRegionTab(state) {
  const s = state.get();
  const region = state.getActiveRegion();
  const activeSubtab = s.workspace.activeSubtabs.region;

  if (activeSubtab === "ecology") {
    return `
      <div class="group">
        <h3>Ecology</h3>
        <p class="subtle">
          Next pass will bind region ecology to live entity density and chemistry fields.
        </p>
      </div>
    `;
  }

  if (activeSubtab === "chemistry") {
    return `
      <div class="group">
        <h3>Chemistry</h3>
        <p class="subtle">
          This tab will become the region-level chemistry profile bridge.
        </p>
      </div>
    `;
  }

  if (activeSubtab === "objectives") {
    return `
      <div class="group">
        <h3>Objectives</h3>
        <p class="subtle">
          Region objectives will be linked here in a later pass.
        </p>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Region Identity</h3>

      <p><strong>${region?.name || "n/a"}</strong></p>

      <div class="col">
        <label>Runtime Radius</label>
        <input
          id="region-runtimeRadius"
          type="range"
          min="24"
          max="240"
          step="2"
          value="${s.region.runtimeRadius}"
        >
        <div class="subtle">Current: ${s.region.runtimeRadius}</div>
      </div>

      <div class="col">
        <label>Runtime Width</label>
        <input
          id="region-runtimeWidth"
          type="range"
          min="48"
          max="360"
          step="4"
          value="${s.region.runtimeWidth}"
        >
        <div class="subtle">Current: ${s.region.runtimeWidth}</div>
      </div>

      <div class="col">
        <label>Runtime Depth</label>
        <input
          id="region-runtimeDepth"
          type="range"
          min="48"
          max="360"
          step="4"
          value="${s.region.runtimeDepth}"
        >
        <div class="subtle">Current: ${s.region.runtimeDepth}</div>
      </div>

      <div class="col">
        <label>Perimeter Style</label>
        <select id="region-perimeterStyle">
          ${perimeterOptions(s.region.perimeterStyle)}
        </select>
      </div>
    </div>
  `;
}

function perimeterOptions(selected) {
  const items = ["ring", "wall", "pillars", "open"];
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
