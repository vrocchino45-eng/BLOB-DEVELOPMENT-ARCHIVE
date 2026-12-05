export class SandboxUI {
  constructor(overlayEl, hudEl, sandboxState, sandboxWorld) {
    this.overlayEl = overlayEl;
    this.hudEl = hudEl;
    this.state = sandboxState;
    this.world = sandboxWorld;
  }

  render() {
    const s = this.state.get();
    const data = this.state.data || {};

    const activeTab = s.ui?.activeBuilderTab ?? "world";
    const activeSubtabs = s.ui?.activeSubtabs ?? {};

    const activeAct = this.state.getActiveAct();
    const activeRegion = this.state.getActiveRegion();
    const activeChamber = this.state.getActiveChamber();
    const regions = this.state.getRegionsForActiveAct();
    const chambers = this.state.getChambersForActiveRegion();

    this.overlayEl.innerHTML = `
      <div class="builder-shell ${s.ui.builderCollapsed ? "builder-collapsed" : ""}">
        <div class="builder-head">
          ${
            s.ui.builderCollapsed
              ? ""
              : `
                <div>
                  <div class="panel-title">BLOB SANDBOX OPENWORLD</div>
                  <div class="subtle">Act / Region / Chamber foundation</div>
                </div>
              `
          }
          <button
            id="builder-toggle"
            class="icon-btn"
            aria-expanded="${!s.ui.builderCollapsed}"
            title="${s.ui.builderCollapsed ? "Open builder" : "Collapse builder"}"
          >
            ${s.ui.builderCollapsed ? "+" : "−"}
          </button>
        </div>

        ${
          s.ui.builderCollapsed
            ? `<div class="builder-collapsed-body"></div>`
            : `
              <div id="builder-body" class="builder-body builder-body-large">
                <div class="builder-main-grid">
                  <div class="builder-left">
                    <div class="builder-tabs builder-tabs-wide">
                      ${tabBtn("world", "World", activeTab)}
                      ${tabBtn("region", "Region", activeTab)}
                      ${tabBtn("chamber", "Chamber", activeTab)}
                    </div>

                    <div class="builder-subtabs builder-subtabs-wide">
                      ${getSubtabsMarkup(activeTab, activeSubtabs)}
                    </div>

                    <div class="builder-panels">
                      ${activeTab === "world" ? getWorldPanel(s, activeSubtabs.world, data) : ""}
                      ${activeTab === "region" ? getRegionPanel(activeRegion) : ""}
                      ${activeTab === "chamber" ? getChamberPanel(activeChamber, chambers) : ""}
                    </div>
                  </div>

                  <div class="builder-right">
                    ${getDiagramPanel(activeTab, activeAct, activeRegion, activeChamber, regions, chambers)}
                  </div>
                </div>
              </div>
            `
        }
      </div>
    `;

    this.hudEl.innerHTML = `
      <div class="runtime-shell ${s.ui.hudCollapsed ? "runtime-collapsed" : ""}">
        <div class="runtime-head">
          <div>
            <div class="panel-title runtime-title">Runtime HUD</div>
            <div class="subtle">Act-region-chamber readout</div>
          </div>
          <button
            id="runtime-toggle"
            class="icon-btn"
            aria-expanded="${!s.ui.hudCollapsed}"
            title="Collapse HUD"
          >
            ${s.ui.hudCollapsed ? "+" : "−"}
          </button>
        </div>

        ${
          s.ui.hudCollapsed
            ? ""
            : `
              <div class="runtime-body">
                <div class="runtime-grid">
                  <div class="runtime-card">
                    <div class="runtime-card-title">Act</div>
                    <div class="runtime-card-body">${activeAct?.name || "n/a"}</div>
                  </div>
                  <div class="runtime-card">
                    <div class="runtime-card-title">Region</div>
                    <div class="runtime-card-body">${activeRegion?.name || "n/a"}</div>
                  </div>
                  <div class="runtime-card">
                    <div class="runtime-card-title">Chamber</div>
                    <div class="runtime-card-body">${activeChamber?.name || "n/a"}</div>
                  </div>
                  <div class="runtime-card">
                    <div class="runtime-card-title">Stage Type</div>
                    <div class="runtime-card-body">${activeRegion?.stageType || "n/a"}</div>
                  </div>
                </div>
              </div>
            `
        }
      </div>
    `;

    this.bindEvents(s);
    this.restoreBuilderScroll();
  }

  bindEvents(s) {
    bindCollapseState("builder-toggle", !s.ui.builderCollapsed, (expanded) =>
      this.state.setBuilderCollapsed(!expanded)
    );
    bindCollapseState("runtime-toggle", !s.ui.hudCollapsed, (expanded) =>
      this.state.setHudCollapsed(!expanded)
    );

    bindBuilderTabs(this.state);
    bindBuilderSubtabs(this.state);

    bindSelect("world-act-select", (v) => this.state.setSelectedAct(v));
    bindSelect("world-region-select", (v) => this.state.setSelectedRegion(v));
    bindSelect("act-select", (v) => this.state.setSelectedAct(v));
    bindSelect("region-select", (v) => this.state.setSelectedRegion(v));
    bindSelect("chamber-select", (v) => this.state.setSelectedChamber(v));

    const body = document.getElementById("builder-body");
    if (body) {
      body.addEventListener("scroll", () =>
        this.state.setBuilderScrollTop(body.scrollTop)
      );
    }

    (this.state.data?.acts || []).forEach((act) => {
      const el = document.getElementById(`diagram-act-${act.actId}`);
      if (el) {
        el.onclick = () => this.state.setSelectedAct(act.actId);
      }
    });

    (this.state.getRegionsForActiveAct() || []).forEach((region) => {
      const el = document.getElementById(`diagram-region-${region.regionId}`);
      if (el) {
        el.onclick = () => {
          this.state.setSelectedRegion(region.regionId);
          this.state.setActiveBuilderTab("region");
        };
      }
    });

    (this.state.getChambersForActiveRegion() || []).forEach((chamber) => {
      const el = document.getElementById(`diagram-chamber-${chamber.chamberId}`);
      if (el) {
        el.onclick = () => {
          this.state.setSelectedChamber(chamber.chamberId);
          this.state.setActiveBuilderTab("chamber");
        };
      }
    });
  }

  restoreBuilderScroll() {
    const body = document.getElementById("builder-body");
    if (!body) return;
    requestAnimationFrame(() => {
      body.scrollTop = this.state.get().ui.builderScrollTop || 0;
    });
  }
}

function getWorldPanel(s, subtab, data) {
  const acts = Array.isArray(data?.acts) ? data.acts : [];
  const regions = Array.isArray(data?.regions) ? data.regions : [];

  const selectedAct =
    acts.find((act) => act.actId === s.selectedActId) ||
    acts[0] ||
    null;

  const regionsForAct = selectedAct
    ? regions.filter((region) => region.actId === selectedAct.actId)
    : [];

  const selectedRegion =
    regions.find((region) => region.regionId === s.selectedRegionId) ||
    regionsForAct[0] ||
    regions[0] ||
    null;

  if (subtab === "spawn") {
    return `
      <div class="group">
        <h3>World Spawn + Active Selection</h3>

        <div class="col">
          <label>Active Act</label>
          <select id="world-act-select">
            ${acts
              .map(
                (act) => `
                  <option value="${act.actId}" ${
                    act.actId === selectedAct?.actId ? "selected" : ""
                  }>
                    ${act.name}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="col">
          <label>Active Region</label>
          <select id="world-region-select">
            ${regionsForAct
              .map(
                (region) => `
                  <option value="${region.regionId}" ${
                    region.regionId === selectedRegion?.regionId ? "selected" : ""
                  }>
                    ${region.name}
                  </option>
                `
              )
              .join("")}
          </select>
        </div>

        <div class="row">
          <div class="mini-card"><strong>Spawn X</strong><br/>${Number(
            s.world?.playerSpawn?.x ?? 0
          ).toFixed(1)}</div>
          <div class="mini-card"><strong>Spawn Z</strong><br/>${Number(
            s.world?.playerSpawn?.z ?? 0
          ).toFixed(1)}</div>
        </div>
      </div>
    `;
  }

  if (subtab === "overlay") {
    return `
      <div class="group">
        <h3>World Structure</h3>

        <div class="diagram-readout">
          <div class="mini-card"><strong>Acts</strong><br/>${acts.length}</div>
          <div class="mini-card"><strong>Regions In Act</strong><br/>${regionsForAct.length}</div>
          <div class="mini-card"><strong>Active Act</strong><br/>${selectedAct?.name ?? "n/a"}</div>
          <div class="mini-card"><strong>Active Region</strong><br/>${selectedRegion?.name ?? "n/a"}</div>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>World Selection</h3>

      <div class="col">
        <label>Act</label>
        <select id="world-act-select">
          ${acts
            .map(
              (act) => `
                <option value="${act.actId}" ${
                  act.actId === selectedAct?.actId ? "selected" : ""
                }>
                  ${act.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="col">
        <label>Region</label>
        <select id="world-region-select">
          ${regionsForAct
            .map(
              (region) => `
                <option value="${region.regionId}" ${
                  region.regionId === selectedRegion?.regionId ? "selected" : ""
                }>
                  ${region.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>
    </div>

    <div class="group">
      <h3>Selected Region</h3>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Act</strong><br/>${selectedAct?.name ?? "n/a"}</div>
        <div class="mini-card"><strong>Region</strong><br/>${selectedRegion?.name ?? "n/a"}</div>
        <div class="mini-card"><strong>Stage Type</strong><br/>${selectedRegion?.stageType ?? "n/a"}</div>
        <div class="mini-card"><strong>Footprint</strong><br/>${selectedRegion?.footprint?.shape ?? "n/a"}</div>
        <div class="mini-card"><strong>Perimeter</strong><br/>${selectedRegion?.perimeter?.type ?? "n/a"}</div>
        <div class="mini-card"><strong>Chambers</strong><br/>${
          Array.isArray(selectedRegion?.chamberIds) ? selectedRegion.chamberIds.length : 0
        }</div>
      </div>
    </div>
  `;
}

function getRegionPanel(activeRegion) {
  if (!activeRegion) return "";

  return `
    <div class="group">
      <h3>Region Stage</h3>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Name</strong><br/>${activeRegion.name}</div>
        <div class="mini-card"><strong>Act</strong><br/>${activeRegion.actId}</div>
        <div class="mini-card"><strong>Width</strong><br/>${activeRegion.footprint?.width ?? 0}</div>
        <div class="mini-card"><strong>Depth</strong><br/>${activeRegion.footprint?.depth ?? 0}</div>
        <div class="mini-card"><strong>Height Range</strong><br/>${(
          activeRegion.footprint?.heightRange || []
        ).join(" – ")}</div>
        <div class="mini-card"><strong>Closure</strong><br/>${activeRegion.perimeter?.closureMode || "n/a"}</div>
      </div>
    </div>
  `;
}

function getChamberPanel(activeChamber, chambers) {
  return `
    <div class="group">
      <h3>Chamber Selection</h3>
      <div class="col">
        <label>Active Chamber</label>
        <select id="chamber-select">
          ${chambers
            .map(
              (chamber) => `
                <option value="${chamber.chamberId}" ${
                  chamber.chamberId === activeChamber?.chamberId ? "selected" : ""
                }>
                  ${chamber.name}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      ${
        activeChamber
          ? `
            <div class="diagram-readout">
              <div class="mini-card"><strong>Type</strong><br/>${activeChamber.chamberType ?? "n/a"}</div>
              <div class="mini-card"><strong>Layout</strong><br/>${activeChamber.layoutType ?? "n/a"}</div>
              <div class="mini-card"><strong>Perimeter</strong><br/>${activeChamber.perimeterType ?? "n/a"}</div>
              <div class="mini-card"><strong>Resource Profile</strong><br/>${activeChamber.resourceProfileId ?? "n/a"}</div>
            </div>
          `
          : ""
      }
    </div>
  `;
}

function getDiagramPanel(activeTab, activeAct, activeRegion, activeChamber, regions, chambers) {
  if (activeTab === "world") {
    const actBoxes = (regions || [])
      .map((region, index) => {
        const x = 30 + (index % 3) * 100;
        const y = 40 + Math.floor(index / 3) * 90;
        const selected = region.regionId === activeRegion?.regionId;

        return `
          <rect
            id="diagram-region-${region.regionId}"
            x="${x}"
            y="${y}"
            width="82"
            height="58"
            rx="12"
            fill="${selected ? "rgba(103,183,255,0.35)" : "rgba(255,255,255,0.08)"}"
            stroke="rgba(103,183,255,0.8)"
            class="diagram-clickable"
          />
          <text x="${x + 41}" y="${y + 28}" class="diagram-label">${truncate(
            region.name,
            14
          )}</text>
        `;
      })
      .join("");

    return `
      <div class="group diagram-group">
        <h3>Act → Region Map</h3>
        <div class="subtle">Click a region tile to switch the active stage</div>
        <svg class="build-diagram" viewBox="0 0 360 360">
          <text x="180" y="24" class="diagram-label">${activeAct?.name || "No Act"}</text>
          ${actBoxes}
        </svg>
      </div>
    `;
  }

  if (activeTab === "region") {
    const width = activeRegion?.footprint?.width ?? 180;
    const depth = activeRegion?.footprint?.depth ?? 140;
    const heightRange = activeRegion?.footprint?.heightRange || [0, 14];

    return `
      <div class="group diagram-group">
        <h3>Region Stage Diagram</h3>
        <div class="subtle">Open staging area instead of quadrant globe</div>
        <svg class="build-diagram" viewBox="0 0 360 360">
          <rect
            x="50"
            y="90"
            width="${Math.min(240, width * 0.8)}"
            height="${Math.min(160, depth * 0.55)}"
            rx="18"
            fill="rgba(103,183,255,0.16)"
            stroke="rgba(103,183,255,0.82)"
          />
          <text x="180" y="70" class="diagram-label">${activeRegion?.name || "No Region"}</text>
          <text x="180" y="280" class="diagram-label">Height ${heightRange.join(" – ")}</text>
        </svg>
      </div>
    `;
  }

  return `
    <div class="group diagram-group">
      <h3>Chamber Diagram</h3>
      <div class="subtle">Click a chamber node to switch active chamber</div>
      <svg class="build-diagram" viewBox="0 0 360 360">
        ${chambers
          .map((chamber, index) => {
            const angle = (Math.PI * 2 * index) / Math.max(chambers.length, 1);
            const x = 180 + Math.cos(angle) * 90;
            const y = 180 + Math.sin(angle) * 90;
            const selected = chamber.chamberId === activeChamber?.chamberId;

            return `
              <circle
                id="diagram-chamber-${chamber.chamberId}"
                cx="${x}"
                cy="${y}"
                r="${selected ? 18 : 14}"
                fill="${selected ? "rgba(255,214,118,0.95)" : "rgba(255,255,255,0.16)"}"
                stroke="rgba(255,214,118,0.85)"
                class="diagram-clickable"
              />
              <text x="${x}" y="${y + 32}" class="diagram-label">${index + 1}</text>
            `;
          })
          .join("")}
        <text x="180" y="40" class="diagram-label">${activeRegion?.name || "No Region"}</text>
      </svg>
    </div>
  `;
}

function truncate(value, maxLen) {
  const text = String(value || "");
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function getSubtabsMarkup(activeTab, activeSubtabs) {
  const map = {
    world: ["selection", "overlay", "spawn"],
    region: ["selection"],
    chamber: ["selection"]
  };

  const current = map[activeTab] || [];
  return current
    .map(
      (subtab) => `
        <button
          class="builder-subtab ${activeSubtabs[activeTab] === subtab ? "active" : ""}"
          data-builder-subtab-tab="${activeTab}"
          data-builder-subtab="${subtab}"
        >
          ${capitalize(subtab)}
        </button>
      `
    )
    .join("");
}

function tabBtn(id, label, activeTab) {
  return `<button class="builder-tab ${activeTab === id ? "active" : ""}" data-builder-tab="${id}">${label}</button>`;
}

function bindSelect(id, fn) {
  const el = document.getElementById(id);
  if (el) el.onchange = () => fn(el.value);
}

function capitalize(value) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function bindBuilderTabs(state) {
  [...document.querySelectorAll(".builder-tab")].forEach((tab) => {
    tab.onclick = () => state.setActiveBuilderTab(tab.dataset.builderTab);
  });
}

function bindBuilderSubtabs(state) {
  [...document.querySelectorAll(".builder-subtab")].forEach((subtab) => {
    subtab.onclick = () =>
      state.setActiveBuilderSubtab(
        subtab.dataset.builderSubtabTab,
        subtab.dataset.builderSubtab
      );
  });
}

function bindCollapseState(toggleId, expanded, setter) {
  const toggle = document.getElementById(toggleId);
  if (!toggle) return;
  toggle.onclick = () => setter(!expanded);
}
