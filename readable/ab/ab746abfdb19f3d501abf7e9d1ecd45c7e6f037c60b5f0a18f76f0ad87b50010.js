export class SandboxUI {
  constructor(overlayEl, hudEl, sandboxState, sandboxWorld) {
    this.overlayEl = overlayEl;
    this.hudEl = hudEl;
    this.state = sandboxState;
    this.world = sandboxWorld;
  }

  render() {
    const s = this.state.get();
    const data = this.state.data;
    const activeTab = s.ui.activeBuilderTab;
    const sub = s.ui.activeSubtabs;
    const act = this.state.getActiveAct();
    const region = this.state.getActiveRegion();
    const chamber = this.state.getActiveChamber();
    const slot = this.state.getActiveSceneSlot();
    const chemistry = this.state.getRegionChemistryBreakdown();

    this.overlayEl.innerHTML = `
      <div class="builder-shell ${s.ui.builderCollapsed ? "builder-collapsed" : ""}">
        <div class="builder-head">
          ${
            s.ui.builderCollapsed
              ? ""
              : `<div><div class="panel-title">BLOB SANDBOX REBUILD</div><div class="subtle">Chemistry workbook-driven base · builder with diagram previews</div></div>`
          }
          <button id="builder-toggle" class="icon-btn">${s.ui.builderCollapsed ? "+" : "−"}</button>
        </div>

        ${
          s.ui.builderCollapsed
            ? ""
            : `
          <div id="builder-body" class="builder-body">
            <div class="builder-grid">
              <div>
                <div class="builder-tabs">
                  ${tabBtn("world", "World", activeTab)}
                  ${tabBtn("region", "Region", activeTab)}
                  ${tabBtn("chamber", "Chamber", activeTab)}
                  ${tabBtn("chemistry", "Chemistry", activeTab)}
                  ${tabBtn("camera", "Camera", activeTab)}
                </div>

                <div class="builder-subtabs">
                  ${getSubtabsMarkup(activeTab, sub)}
                </div>

                ${activeTab === "world" ? getWorldPanel(s, data, act, region, chamber, slot, sub.world) : ""}
                ${activeTab === "region" ? getRegionPanel(data, act, region, chemistry, sub.region) : ""}
                ${activeTab === "chamber" ? getChamberPanel(data, region, chamber, sub.chamber) : ""}
                ${activeTab === "chemistry" ? getChemistryPanel(data, act, region, chemistry, sub.chemistry) : ""}
                ${activeTab === "camera" ? getCameraPanel(s.cameraState) : ""}
              </div>

              <div class="diagram-panel">
                ${getDiagramPanel(activeTab, data, act, region, chamber, slot, s, chemistry, sub)}
              </div>
            </div>
          </div>
        `
        }
      </div>
    `;

    const dominant = region?.name || "n/a";

    this.hudEl.innerHTML = `
      <div class="runtime-shell">
        <div class="runtime-head">
          <div><div class="panel-title runtime-title">Runtime HUD</div><div class="subtle">Clean rebuild baseline</div></div>
          <button id="runtime-toggle" class="icon-btn">${s.ui.hudCollapsed ? "+" : "−"}</button>
        </div>

        ${
          s.ui.hudCollapsed
            ? ""
            : `
          <div class="runtime-grid">
            ${slotCards(s.sceneSlots)}
            <div class="runtime-card"><div class="runtime-card-title">Act</div><div class="runtime-card-body">${act?.name || "n/a"}</div></div>
            <div class="runtime-card"><div class="runtime-card-title">Region</div><div class="runtime-card-body">${region?.name || "n/a"}<br>${humanize(region?.stageType || "")}</div></div>
            <div class="runtime-card"><div class="runtime-card-title">Chamber</div><div class="runtime-card-body">${chamber?.name || "n/a"}</div></div>
            <div class="runtime-card"><div class="runtime-card-title">Dominant</div><div class="runtime-card-body">${dominant}<br>${slot?.label || "n/a"}</div></div>
            <div class="runtime-card"><div class="runtime-card-title">Position</div><div class="runtime-card-body">P ${s.player.x.toFixed(1)}, ${s.player.z.toFixed(1)}<br>S ${s.world.playerSpawn.x.toFixed(1)}, ${s.world.playerSpawn.z.toFixed(1)}</div></div>
            <div class="runtime-card"><div class="runtime-card-title">Counts</div><div class="runtime-card-body">Entities ${this.world.getEntityCount()}<br>Orbiters ${this.world.getOrbiterCount()}</div></div>
          </div>
        `
        }
      </div>
    `;

    this.bindEvents();
    this.restoreBuilderScroll();
  }

  bindEvents() {
    const s = this.state.get();

    byId("builder-toggle")?.addEventListener("click", () =>
      this.state.setBuilderCollapsed(!s.ui.builderCollapsed)
    );
    byId("runtime-toggle")?.addEventListener("click", () =>
      this.state.setHudCollapsed(!s.ui.hudCollapsed)
    );

    document.querySelectorAll(".builder-tab").forEach((el) => {
      el.onclick = () => this.state.setActiveBuilderTab(el.dataset.builderTab);
    });

    document.querySelectorAll(".builder-subtab").forEach((el) => {
      el.onclick = () =>
        this.state.setActiveBuilderSubtab(
          el.dataset.builderSubtabTab,
          el.dataset.builderSubtab
        );
    });

    bindSelect("world-act-select", (v) => this.state.setSelectedAct(v));
    bindSelect("world-region-select", (v) => this.state.setSelectedRegion(v));
    bindSelect("world-chamber-select", (v) => this.state.setSelectedChamber(v));
    bindSelect("world-viewmode-select", (v) => this.state.setSandboxViewMode(v));
    bindSelect("world-slot-select", (v) => this.state.setActiveSceneSlot(v));

    bindSelect("region-select", (v) => this.state.setSelectedRegion(v));
    bindSelect("chamber-select", (v) => this.state.setSelectedChamber(v));

    bindSelect("camera-mode-select", (v) => this.state.setCameraConfig("mode", v));
    bindSelect("camera-lens-select", (v) => this.state.setCameraConfig("lensPreset", v));
    bindRange("camera-yaw-input", (v) => this.state.setCameraConfig("manualYaw", Number(v)));
    bindRange("camera-pitch-input", (v) => this.state.setCameraConfig("manualPitch", Number(v)));
    bindRange("camera-zoom-input", (v) => this.state.setCameraConfig("worldZoom", Number(v)));

    document.querySelectorAll("[data-slot-enable]").forEach((el) => {
      el.onchange = () =>
        this.state.updateSceneSlot(el.dataset.slotEnable, {
          enabled: !!el.checked
        });
    });

    document.querySelectorAll("[data-slot-activate]").forEach((el) => {
      el.onclick = () => this.state.setActiveSceneSlot(el.dataset.slotActivate);
    });

    const body = byId("builder-body");
    if (body) {
      body.addEventListener("scroll", () => {
        this.state.setBuilderScrollTop(body.scrollTop);
      });
    }
  }

  restoreBuilderScroll() {
    const body = byId("builder-body");
    if (!body) return;
    requestAnimationFrame(() => {
      body.scrollTop = this.state.get().ui.builderScrollTop || 0;
    });
  }
}

function getWorldPanel(s, data, act, region, chamber, slot, subtab) {
  const actRegions = data.regions.filter((r) => r.actId === s.selectedActId);
  const regionChambers = data.chambers.filter((c) => c.regionId === s.selectedRegionId);

  if (subtab === "compare") {
    return `
      <div class="group">
        <h3>Scene Slots</h3>

        <div class="col">
          <label>View Mode</label>
          <select id="world-viewmode-select">
            <option value="single" ${s.sandboxViewMode === "single" ? "selected" : ""}>Single View</option>
            <option value="quad" ${s.sandboxViewMode === "quad" ? "selected" : ""}>Quad Compare</option>
            <option value="custom" ${s.sandboxViewMode === "custom" ? "selected" : ""}>Custom Compare</option>
          </select>
        </div>

        <div class="col">
          <label>Active Slot</label>
          <select id="world-slot-select">
            ${s.sceneSlots
              .map(
                (sceneSlot) => `
                  <option value="${sceneSlot.slotId}" ${sceneSlot.slotId === s.activeSceneSlotId ? "selected" : ""}>
                    ${sceneSlot.label}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="group">
          ${s.sceneSlots
            .map(
              (sceneSlot) => `
                <label class="check-row">
                  <input
                    type="checkbox"
                    data-slot-enable="${sceneSlot.slotId}"
                    ${sceneSlot.enabled ? "checked" : ""}
                    ${
                      s.sandboxViewMode === "single" &&
                      sceneSlot.slotId !== s.activeSceneSlotId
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

  if (subtab === "environment") {
    return `
      <div class="group">
        <h3>World Environment</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Act</strong><br>${act?.name || "n/a"}</div>
          <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
          <div class="mini-card"><strong>Chamber</strong><br>${chamber?.name || "n/a"}</div>
          <div class="mini-card"><strong>Primary Slot</strong><br>${slot?.label || "n/a"}</div>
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
                <option value="${item.actId}" ${item.actId === s.selectedActId ? "selected" : ""}>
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
                <option value="${item.regionId}" ${item.regionId === s.selectedRegionId ? "selected" : ""}>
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
                <option value="${item.chamberId}" ${item.chamberId === s.selectedChamberId ? "selected" : ""}>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="row">
        <div class="mini-card"><strong>Stage Type</strong><br>${humanize(region?.stageType || "")}</div>
        <div class="mini-card"><strong>Role</strong><br>${region?.oneSentenceRole || "n/a"}</div>
      </div>
    </div>
  `;
}

function getRegionPanel(data, act, region, chemistry, subtab) {
  const actRegions = data.regions.filter((r) => r.actId === region.actId);

  if (subtab === "terrain") {
    return `
      <div class="group">
        <h3>Region Terrain</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Footprint</strong><br>${humanize(region.footprint?.shape)}</div>
          <div class="mini-card"><strong>Width</strong><br>${region.footprint?.width ?? 0}</div>
          <div class="mini-card"><strong>Depth</strong><br>${region.footprint?.depth ?? 0}</div>
          <div class="mini-card"><strong>Height Range</strong><br>${formatRange(region.footprint?.heightRange)}</div>
          <div class="mini-card"><strong>Perimeter</strong><br>${humanize(region.perimeter?.type)}</div>
          <div class="mini-card"><strong>Closure</strong><br>${humanize(region.perimeter?.closureMode)}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "environment") {
    return `
      <div class="group">
        <h3>Region Environment</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Outer Material</strong><br>${resolveMaterialName(data, region.outerMaterialId)}</div>
          <div class="mini-card"><strong>Mid Material</strong><br>${resolveMaterialName(data, region.midMaterialId)}</div>
          <div class="mini-card"><strong>Core Material</strong><br>${resolveMaterialName(data, region.coreMaterialId)}</div>
          <div class="mini-card"><strong>Lighting</strong><br>${humanize(region.lightingId)}</div>
          <div class="mini-card"><strong>Visual Intensity</strong><br>${Number(region.visualIntensity ?? 1).toFixed(2)}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "resources") {
    return `
      <div class="group">
        <h3>Region Resources</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Spawn Count</strong><br>${region.spawnCount}</div>
          <div class="mini-card"><strong>Runtime Radius</strong><br>${region.runtimeRadius}</div>
          <div class="mini-card"><strong>Resource Profile</strong><br>${humanize(region.resourceProfileId)}</div>
          <div class="mini-card"><strong>Chemistry Profile</strong><br>${humanize(region.chemistryProfileId)}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "chemistry") {
    return `
      <div class="group">
        <h3>Region Chemistry</h3>
        <div class="subtle">Chemistry workbook is the source of truth for region breakdowns.</div>
        <div class="diagram-readout">
          ${chemistry.nutrients.slice(0, 4).map((item) => `
            <div class="mini-card">
              <strong>${item.name}</strong><br>${item.family}<br>${item.gameplayFunction || item.risk || "n/a"}
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Region Profile</h3>

      <div class="col">
        <label>Selected Region</label>
        <select id="region-select">
          ${actRegions
            .map(
              (item) => `
                <option value="${item.regionId}" ${item.regionId === region.regionId ? "selected" : ""}>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="diagram-readout">
        <div class="mini-card"><strong>Act</strong><br>${act?.name || "n/a"}</div>
        <div class="mini-card"><strong>Region Type</strong><br>${region.regionType || "n/a"}</div>
        <div class="mini-card"><strong>Stage Type</strong><br>${humanize(region.stageType)}</div>
        <div class="mini-card"><strong>Role</strong><br>${region.oneSentenceRole || "n/a"}</div>
        <div class="mini-card"><strong>Outer Material</strong><br>${resolveMaterialName(data, region.outerMaterialId)}</div>
        <div class="mini-card"><strong>Chemistry Profile</strong><br>${humanize(region.chemistryProfileId)}</div>
      </div>
    </div>
  `;
}

function getChamberPanel(data, region, chamber, subtab) {
  const chambers = data.chambers.filter((c) => c.regionId === region.regionId);

  if (subtab === "layout") {
    return `
      <div class="group">
        <h3>Chamber Layout</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Layout</strong><br>${humanize(chamber.layoutType)}</div>
          <div class="mini-card"><strong>Perimeter</strong><br>${humanize(chamber.perimeterType)}</div>
          <div class="mini-card"><strong>Entry Anchors</strong><br>${formatAnchors(chamber.entryAnchors)}</div>
          <div class="mini-card"><strong>Exit Anchors</strong><br>${formatAnchors(chamber.exitAnchors)}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "anchors") {
    return `
      <div class="group">
        <h3>Chamber Anchors</h3>
        <div class="diagram-readout">
          <div class="mini-card"><strong>Entry Anchors</strong><br>${formatAnchors(chamber.entryAnchors)}</div>
          <div class="mini-card"><strong>Exit Anchors</strong><br>${formatAnchors(chamber.exitAnchors)}</div>
          <div class="mini-card"><strong>Notes</strong><br>${chamber.notes || "n/a"}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "contents") {
    const entities = data.entities
      .filter((entity) => String(entity.primaryRegions || "").includes(region.name))
      .slice(0, 4);

    return `
      <div class="group">
        <h3>Chamber Contents</h3>
        <div class="diagram-readout">
          ${
            entities.length
              ? entities
                  .map(
                    (entity) => `
                <div class="mini-card">
                  <strong>${entity.name}</strong><br>${entity.playerFunction || "n/a"}
                </div>
              `
                  )
                  .join("")
              : `<div class="mini-card"><strong>No linked entities yet</strong><br>Use this section for local contents next.</div>`
          }
        </div>
      </div>
    `;
  }

  if (subtab === "overrides") {
    return `
      <div class="group">
        <h3>Chamber Overrides</h3>
        <div class="subtle">This chamber is the correct place for local overrides to the selected region: layout, anchors, contents, and encounter-specific changes.</div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Chamber Customization</h3>

      <div class="col">
        <label>Assigned Chamber</label>
        <select id="chamber-select">
          ${chambers
            .map(
              (item) => `
                <option value="${item.chamberId}" ${item.chamberId === chamber.chamberId ? "selected" : ""}>
                  ${item.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="diagram-readout">
        <div class="mini-card"><strong>Region</strong><br>${region.name}</div>
        <div class="mini-card"><strong>Chamber</strong><br>${chamber.name}</div>
        <div class="mini-card"><strong>Type</strong><br>${humanize(chamber.chamberType)}</div>
        <div class="mini-card"><strong>Layout</strong><br>${humanize(chamber.layoutType)}</div>
      </div>

      <div class="subtle">Chamber customizes the selected region through layout, anchors, contents, and overrides.</div>
    </div>
  `;
}

function getChemistryPanel(data, act, region, chemistry, subtab) {
  if (subtab === "recipes") {
    return `
      <div class="group">
        <h3>Recipes</h3>
        ${
          chemistry.recipes.length
            ? chemistry.recipes
                .slice(0, 6)
                .map(
                  (recipe) => `
              <div class="group">
                <h3>${recipe.name}</h3>
                <div class="subtle">${recipe.inputs || "inputs"} → ${recipe.outputsOrEffects || "outputs"}</div>
              </div>
            `
                )
                .join("")
            : `<div class="subtle">No recipes linked to this region yet.</div>`
        }
      </div>
    `;
  }

  if (subtab === "materials") {
    const materials = data.materials.filter(
      (material) => material.firstAct === act.actId || material.firstRegion === region.name
    );

    return `
      <div class="group">
        <h3>Materials</h3>
        <div class="diagram-readout">
          ${materials
            .slice(0, 8)
            .map(
              (material) => `
                <div class="mini-card">
                  <strong>${material.name}</strong><br>${material.family}<br>${material.riskSignature}
                </div>
              `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  if (subtab === "affinities") {
    return `
      <div class="group">
        <h3>Affinities</h3>
        <div class="diagram-readout">
          ${
            chemistry.affinities?.length
              ? chemistry.affinities.slice(0, 6).map((item) => `
                <div class="mini-card">
                  <strong>${item.name || item.pairing || "Affinity"}</strong><br>${item.effect || item.relationship || "n/a"}
                </div>
              `).join("")
              : `<div class="mini-card"><strong>No affinity records yet</strong><br>Add workbook rows later.</div>`
          }
        </div>
      </div>
    `;
  }

  if (subtab === "effects") {
    return `
      <div class="group">
        <h3>Runtime Effects</h3>
        <div class="diagram-readout">
          ${
            chemistry.effects?.length
              ? chemistry.effects.slice(0, 6).map((item) => `
                <div class="mini-card">
                  <strong>${item.name || "Effect"}</strong><br>${item.trigger || item.description || "n/a"}
                </div>
              `).join("")
              : `<div class="mini-card"><strong>No effect records yet</strong><br>This is where runtime chemistry effects should expand next.</div>`
          }
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Nutrients</h3>
      <div class="subtle">These breakdowns are seeded from the chemistry workbook and should become editable/customizable over time.</div>
      <div class="diagram-readout">
        ${chemistry.nutrients
          .slice(0, 8)
          .map(
            (item) => `
              <div class="mini-card">
                <strong>${item.name}</strong><br>${item.family}<br>${item.gameplayFunction || item.risk || "n/a"}
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function getCameraPanel(cam) {
  return `
    <div class="group">
      <h3>Camera</h3>

      <div class="col">
        <label>Mode</label>
        <select id="camera-mode-select">
          <option value="world_manual" ${cam.mode === "world_manual" ? "selected" : ""}>World Manual</option>
          <option value="third_person" ${cam.mode === "third_person" ? "selected" : ""}>Third Person</option>
        </select>
      </div>

      <div class="col">
        <label>Lens Preset</label>
        <select id="camera-lens-select">
          <option value="wide_18" ${cam.lensPreset === "wide_18" ? "selected" : ""}>Wide 18</option>
          <option value="standard_35" ${cam.lensPreset === "standard_35" ? "selected" : ""}>Standard 35</option>
          <option value="portrait_50" ${cam.lensPreset === "portrait_50" ? "selected" : ""}>Portrait 50</option>
          <option value="tele_85" ${cam.lensPreset === "tele_85" ? "selected" : ""}>Tele 85</option>
        </select>
      </div>

      <div class="col">
        <label>Yaw · ${Number(cam.manualYaw).toFixed(2)}</label>
        <input id="camera-yaw-input" type="range" min="-3.14" max="3.14" step="0.01" value="${cam.manualYaw}">
      </div>

      <div class="col">
        <label>Pitch · ${Number(cam.manualPitch).toFixed(2)}</label>
        <input id="camera-pitch-input" type="range" min="0.12" max="1.2" step="0.01" value="${cam.manualPitch}">
      </div>

      <div class="col">
        <label>World Zoom · ${Number(cam.worldZoom).toFixed(0)}</label>
        <input id="camera-zoom-input" type="range" min="18" max="160" step="1" value="${cam.worldZoom}">
      </div>
    </div>
  `;
}

function getDiagramPanel(activeTab, data, act, region, chamber, slot, s, chemistry, sub) {
  if (activeTab === "world") {
    return `
      <h3 class="diagram-title">World Diagram</h3>
      <div class="subtle">Base tabs with sub-breakdowns. Scene slots remain a compare/testing layer.</div>
      <svg class="build-diagram" viewBox="0 0 360 360">
        ${slotBlocks(s.sceneSlots, s.activeSceneSlotId)}
      </svg>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Selected Slot</strong><br>${slot?.label || "n/a"}</div>
        <div class="mini-card"><strong>World Mode</strong><br>${humanize(s.sandboxViewMode)}</div>
        <div class="mini-card"><strong>Act</strong><br>${act?.name || "n/a"}</div>
        <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
      </div>
    `;
  }

  if (activeTab === "region") {
    return `
      <h3 class="diagram-title">Region Diagram</h3>
      <div class="subtle">2D stage preview of the selected region profile.</div>
      <svg class="build-diagram" viewBox="0 0 360 360">
        ${regionDiagram(region)}
      </svg>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Stage Type</strong><br>${humanize(region?.stageType)}</div>
        <div class="mini-card"><strong>Footprint</strong><br>${humanize(region?.footprint?.shape)}</div>
        <div class="mini-card"><strong>Perimeter</strong><br>${humanize(region?.perimeter?.type)}</div>
        <div class="mini-card"><strong>Role</strong><br>${region?.oneSentenceRole || "n/a"}</div>
      </div>
    `;
  }

  if (activeTab === "chamber") {
    return `
      <h3 class="diagram-title">Chamber Diagram</h3>
      <div class="subtle">Chamber customizes the selected region locally.</div>
      <svg class="build-diagram" viewBox="0 0 360 360">
        ${chamberDiagram(chamber)}
      </svg>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Chamber</strong><br>${chamber?.name || "n/a"}</div>
        <div class="mini-card"><strong>Layout</strong><br>${humanize(chamber?.layoutType)}</div>
        <div class="mini-card"><strong>Type</strong><br>${humanize(chamber?.chamberType)}</div>
        <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
      </div>
    `;
  }

  if (activeTab === "chemistry") {
    return `
      <h3 class="diagram-title">Chemistry Diagram</h3>
      <div class="subtle">Data comes from the chemistry workbook and should expand into editing/customization layers.</div>
      <svg class="build-diagram" viewBox="0 0 360 360">
        ${chemistryDiagram(data, act, region, chemistry)}
      </svg>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Nutrients</strong><br>${chemistry.nutrients.length}</div>
        <div class="mini-card"><strong>Recipes</strong><br>${chemistry.recipes.length}</div>
        <div class="mini-card"><strong>Materials</strong><br>${data.materials.filter((m) => m.firstAct === act?.actId).length}</div>
        <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
      </div>
    `;
  }

  return `
    <h3 class="diagram-title">Camera Diagram</h3>
    <div class="subtle">Manual camera controls were intentionally carried into the rebuild.</div>
    <svg class="build-diagram" viewBox="0 0 360 360">
      <rect x="60" y="70" width="240" height="180" rx="18" fill="rgba(255,255,255,.04)" stroke="rgba(180,255,235,.8)"/>
      <circle cx="180" cy="180" r="16" fill="rgba(255,255,255,.9)"/>
      <path d="M180 180 L260 120" stroke="rgba(97,216,255,.85)" stroke-width="4"/>
      <circle cx="260" cy="120" r="12" fill="rgba(255,212,125,.95)"/>
    </svg>
  `;
}

function slotBlocks(slots, activeId) {
  return slots
    .map((slot, index) => {
      const x = 20 + (index % 2) * 160;
      const y = 30 + Math.floor(index / 2) * 150;
      const selected = slot.slotId === activeId;

      return `
        <rect
          x="${x}"
          y="${y}"
          width="130"
          height="110"
          rx="18"
          fill="${selected ? "rgba(103,183,255,0.28)" : "rgba(255,255,255,0.08)"}"
          stroke="rgba(180,255,235,0.82)"
          stroke-width="${selected ? 3 : 2}"
          data-slot-activate="${slot.slotId}"
          class="diagram-clickable"
        />
        <circle cx="${x + 44}" cy="${y + 58}" r="11" fill="#fff"/>
        <circle cx="${x + 94}" cy="${y + 58}" r="10" fill="rgba(255,214,118,.95)"/>
        <text x="${x + 67}" y="${y + 38}" class="diagram-label">${slot.label}</text>
        <text x="${x + 67}" y="${y + 80}" class="diagram-sub">${slot.enabled ? "enabled" : "disabled"}</text>
      `;
    })
    .join("");
}

function regionDiagram(region) {
  const stage = region?.stageType || "surface_wake";

  if (stage === "threshold_arc") {
    return `
      <path d="M80 220 A100 100 0 0 1 280 220" fill="none" stroke="rgba(180,255,235,.9)" stroke-width="20"/>
      <path d="M110 220 A70 70 0 0 1 250 220" fill="none" stroke="rgba(255,214,118,.8)" stroke-width="8"/>
    `;
  }

  if (stage === "inverted_shelf") {
    return `
      <circle cx="180" cy="180" r="110" fill="none" stroke="rgba(180,255,235,.9)" stroke-width="18"/>
      <circle cx="180" cy="180" r="42" fill="rgba(4,10,20,.5)" stroke="rgba(120,160,255,.35)" stroke-width="6"/>
    `;
  }

  if (stage === "twin_strand_confluence") {
    return `
      <ellipse cx="145" cy="180" rx="70" ry="46" fill="none" stroke="rgba(180,255,235,.85)" stroke-width="12"/>
      <ellipse cx="215" cy="180" rx="70" ry="46" fill="none" stroke="rgba(255,214,118,.75)" stroke-width="12"/>
    `;
  }

  if (stage === "signal_plains") {
    return `
      <rect x="70" y="80" width="220" height="200" rx="22" fill="rgba(255,255,255,.03)" stroke="rgba(180,255,235,.85)" stroke-width="6"/>
      <line x1="90" y1="120" x2="270" y2="240" stroke="rgba(97,216,255,.6)" stroke-width="5"/>
      <line x1="90" y1="240" x2="270" y2="120" stroke="rgba(97,216,255,.6)" stroke-width="5"/>
    `;
  }

  return `
    <circle cx="180" cy="180" r="100" fill="rgba(255,255,255,.03)" stroke="rgba(180,255,235,.85)" stroke-width="10"/>
    <circle cx="180" cy="180" r="64" fill="none" stroke="rgba(97,216,255,.45)" stroke-width="8"/>
    <circle cx="180" cy="180" r="36" fill="none" stroke="rgba(255,214,118,.65)" stroke-width="6"/>
  `;
}

function chamberDiagram(chamber) {
  const entries = chamber?.entryAnchors || [];
  const exits = chamber?.exitAnchors || [];

  return `
    <rect x="52" y="66" width="250" height="190" rx="18" fill="rgba(255,255,255,.04)" stroke="rgba(180,255,235,.82)" stroke-width="3"/>
    ${entries.map((_, index) => `<circle cx="${95 + index * 24}" cy="160" r="11" fill="#ffffff" />`).join("")}
    ${exits.map((_, index) => `<rect x="${248 - index * 24}" y="132" width="30" height="44" rx="10" fill="rgba(180,255,160,.95)" />`).join("")}
    <text x="180" y="290" class="diagram-sub">${chamber?.name || "No Chamber"}</text>
  `;
}

function chemistryDiagram(data, act, region, chemistry) {
  const nutrients = chemistry.nutrients.slice(0, 4);
  const recipes = chemistry.recipes.slice(0, 2);

  return `
    ${nutrients
      .map(
        (_, index) => `
          <circle cx="${85 + index * 65}" cy="120" r="22" fill="rgba(97,216,255,.28)" stroke="rgba(180,255,235,.8)" stroke-width="3"/>
          <text x="${85 + index * 65}" y="120" class="diagram-sub">${index + 1}</text>
        `
      )
      .join("")}
    ${recipes
      .map(
        (_, index) => `
          <rect x="${95 + index * 120}" y="220" width="90" height="52" rx="14" fill="rgba(255,214,118,.18)" stroke="rgba(255,214,118,.7)" stroke-width="2"/>
        `
      )
      .join("")}
    <line x1="85" y1="145" x2="140" y2="220" stroke="rgba(180,255,235,.5)" stroke-width="3"/>
    <line x1="150" y1="145" x2="140" y2="220" stroke="rgba(180,255,235,.5)" stroke-width="3"/>
    <line x1="215" y1="145" x2="260" y2="220" stroke="rgba(180,255,235,.5)" stroke-width="3"/>
    <line x1="280" y1="145" x2="260" y2="220" stroke="rgba(180,255,235,.5)" stroke-width="3"/>
  `;
}

function getSubtabsMarkup(activeTab, activeSubtabs) {
  const map = {
    world: ["selection", "compare", "environment"],
    region: ["profile", "terrain", "environment", "resources", "chemistry"],
    chamber: ["profile", "layout", "anchors", "contents", "overrides"],
    chemistry: ["nutrients", "recipes", "materials", "affinities", "effects"],
    camera: ["profile"]
  };

  return (map[activeTab] || [])
    .map(
      (subtab) => `
        <button
          class="builder-subtab ${activeSubtabs[activeTab] === subtab ? "active" : ""}"
          data-builder-subtab-tab="${activeTab}"
          data-builder-subtab="${subtab}"
        >
          ${humanize(subtab)}
        </button>
      `
    )
    .join("");
}

function slotCards(sceneSlots) {
  return (sceneSlots || [])
    .map(
      (slot) => `
        <div class="runtime-card">
          <div class="runtime-card-title">${slot.label.toUpperCase()}</div>
          <div class="runtime-card-body">${slot.enabled ? "1.00" : "0.00"}</div>
        </div>
      `
    )
    .join("");
}

function tabBtn(id, label, activeTab) {
  return `<button class="builder-tab ${activeTab === id ? "active" : ""}" data-builder-tab="${id}">${label}</button>`;
}

function bindSelect(id, fn) {
  const el = byId(id);
  if (el) el.onchange = () => fn(el.value);
}

function bindRange(id, fn) {
  const el = byId(id);
  if (el) el.oninput = () => fn(el.value);
}

function byId(id) {
  return document.getElementById(id);
}

function humanize(value) {
  return String(value || "n/a")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function resolveMaterialName(data, materialId) {
  return data.index.materialsById[materialId]?.name || materialId || "n/a";
}

function formatRange(range) {
  if (!Array.isArray(range) || range.length < 2) return "n/a";
  return `${range[0]} – ${range[1]}`;
}

function formatAnchors(list) {
  if (!Array.isArray(list) || !list.length) return "0";
  return list.map((item) => `(${item.x}, ${item.z})`).join(" · ");
}