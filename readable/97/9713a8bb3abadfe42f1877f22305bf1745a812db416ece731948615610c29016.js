export function renderWorldTab(state) {
  const s = state.get();
  const data = state.data;
  const activeSubtab = s.workspace.activeSubtabs.world;

  const act = state.getActiveAct();
  const region = state.getActiveRegion();
  const chamber = state.getActiveChamber();
  const actRegions = data.regions.filter(
    (r) => r.actId === s.scene.selectedActId
  );
  const regionChambers = data.chambers.filter(
    (c) => c.regionId === s.scene.selectedRegionId
  );

  if (activeSubtab === "compare") {
    return `
      <div class="group">
        <h3>Scene Slots</h3>

        <div class="col">
          <label>View Mode</label>
          <select id="world-viewmode-select">
            <option value="single" ${s.scene.sandboxViewMode === "single" ? "selected" : ""}>Single View</option>
            <option value="quad" ${s.scene.sandboxViewMode === "quad" ? "selected" : ""}>Quad Compare</option>
            <option value="custom" ${s.scene.sandboxViewMode === "custom" ? "selected" : ""}>Custom Compare</option>
          </select>
        </div>

        <div class="col">
          <label>Active Slot</label>
          <select id="world-slot-select">
            ${(s.scene.sceneSlots || [])
              .map(
                (sceneSlot) => `
                  <option value="${sceneSlot.slotId}" ${
                  sceneSlot.slotId === s.scene.activeSceneSlotId ? "selected" : ""
                }>
                    ${sceneSlot.label}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="group">
          ${(s.scene.sceneSlots || [])
            .map(
              (sceneSlot) => `
                <label class="check-row">
                  <input
                    type="checkbox"
                    data-slot-enable="${sceneSlot.slotId}"
                    ${sceneSlot.enabled ? "checked" : ""}
                    ${
                      s.scene.sandboxViewMode === "single" &&
                      sceneSlot.slotId !== s.scene.activeSceneSlotId
                        ? "disabled"
                        : ""
                    }
                  />
                  <span>${sceneSlot.label} enabled</span>
                </label>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  if (activeSubtab === "session") {
    return `
      <div class="group">
        <h3>Session</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Act</strong><br>${act?.name || "n/a"}</div>
          <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
          <div class="mini-card"><strong>Chamber</strong><br>${chamber?.name || "n/a"}</div>
          <div class="mini-card"><strong>Mode</strong><br>${s.scene.sandboxViewMode}</div>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>World Setup</h3>

      <div class="col">
        <label>Act</label>
        <select id="world-act-select">
          ${data.acts
            .map(
              (item) => `
                <option value="${item.actId}" ${
                  item.actId === s.scene.selectedActId ? "selected" : ""
                }>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Region</label>
        <select id="world-region-select">
          ${actRegions
            .map(
              (item) => `
                <option value="${item.regionId}" ${
                  item.regionId === s.scene.selectedRegionId ? "selected" : ""
                }>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Chamber</label>
        <select id="world-chamber-select">
          ${regionChambers
            .map(
              (item) => `
                <option value="${item.chamberId}" ${
                  item.chamberId === s.scene.selectedChamberId ? "selected" : ""
                }>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>
    </div>
  `;
}
