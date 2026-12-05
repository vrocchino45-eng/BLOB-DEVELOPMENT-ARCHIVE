import { renderWorldTab } from "./ui/tabs/WorldTab.js";
import { renderCoreTab } from "./ui/tabs/CoreTab.js";
import { renderOrbitersTab } from "./ui/tabs/OrbitersTab.js";
import { renderControlsTab } from "./ui/tabs/ControlsTab.js";
import { renderCameraTab } from "./ui/tabs/CameraTab.js";
import { renderRegionTab } from "./ui/tabs/RegionTab.js";
import { renderChamberTab } from "./ui/tabs/ChamberTab.js";
import { renderChemistryTab } from "./ui/tabs/ChemistryTab.js";
import { renderEcologyTab } from "./ui/tabs/EcologyTab.js";
import { renderRuntimeTab } from "./ui/tabs/RuntimeTab.js";
import { renderValidationTab } from "./ui/tabs/ValidationTab.js";

export class SandboxShell {
  constructor(overlayEl, hudEl, sandboxState, sandboxWorld) {
    this.overlayEl = overlayEl;
    this.hudEl = hudEl;
    this.state = sandboxState;
    this.world = sandboxWorld;
  }

  render() {
    const s = this.state.get();
    const act = this.state.getActiveAct();
    const region = this.state.getActiveRegion();
    const chamber = this.state.getActiveChamber();
    const chemistry = this.state.getRegionChemistryBreakdown();

    this.overlayEl.innerHTML = `
      <div class="builder-shell ${s.workspace.builderCollapsed ? "builder-collapsed" : ""}">
        <div class="builder-head">
          ${
            s.workspace.builderCollapsed
              ? ""
              : `
                <div>
                  <div class="panel-title">BLOB SANDBOX REBUILD</div>
                  <div class="subtle">Structured workspace · runtime-connected builder</div>
                </div>
              `
          }
          <button id="builder-toggle" class="icon-btn">
            ${s.workspace.builderCollapsed ? "+" : "−"}
          </button>
        </div>

        ${
          s.workspace.builderCollapsed
            ? ""
            : `
          <div id="builder-body" class="builder-body">
            <div class="builder-grid builder-grid-v3">
              <aside class="builder-nav">
                ${renderTabRail(s.workspace.activeTab)}
              </aside>

              <section class="builder-main">
                <div class="builder-subtabs">
                  ${renderSubtabs(s.workspace.activeTab, s.workspace.activeSubtabs)}
                </div>
                <div class="builder-panel">
                  ${this.renderActiveTab()}
                </div>
              </section>

              <aside class="diagram-panel">
                ${renderPreviewPanel(act, region, chamber, this.state, chemistry, this.world)}
              </aside>
            </div>
          </div>
        `
        }
      </div>
    `;

    this.hudEl.innerHTML = renderHud(this.state, this.world);

    this.bindEvents();
    this.restoreBuilderScroll();
  }

  renderActiveTab() {
    const s = this.state.get();
    const activeTab = s.workspace.activeTab;

    if (activeTab === "world") return renderWorldTab(this.state);
    if (activeTab === "core") return renderCoreTab(this.state);
    if (activeTab === "orbiters") return renderOrbitersTab(this.state);
    if (activeTab === "controls") return renderControlsTab(this.state);
    if (activeTab === "camera") return renderCameraTab(this.state);
    if (activeTab === "region") return renderRegionTab(this.state);
    if (activeTab === "chamber") return renderChamberTab(this.state);
    if (activeTab === "chemistry") return renderChemistryTab(this.state);
    if (activeTab === "ecology") return renderEcologyTab(this.state, this.world);
    if (activeTab === "runtime") return renderRuntimeTab(this.state);
    if (activeTab === "validation") return renderValidationTab(this.state);

    return `<div class="group"><h3>Missing Tab</h3><p>No renderer for ${activeTab}</p></div>`;
  }

  bindEvents() {
    const s = this.state.get();

    byId("builder-toggle")?.addEventListener("click", () =>
      this.state.setBuilderCollapsed(!s.workspace.builderCollapsed)
    );

    byId("runtime-toggle")?.addEventListener("click", () =>
      this.state.setHudCollapsed(!s.workspace.hudCollapsed)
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

    document.querySelectorAll("[data-slot-enable]").forEach((el) => {
      el.onchange = () =>
        this.state.updateSceneSlot(el.dataset.slotEnable, {
          enabled: !!el.checked
        });
    });

    bindSelect("core-core-select", (v) => this.state.setCoreConfig("coreId", v));

    bindRange("core-runtimeScale", (v) =>
      this.state.setCoreConfig("runtimeScale", Number(v))
    );
    bindRange("core-runtimeSpeed", (v) =>
      this.state.setCoreConfig("runtimeSpeed", Number(v))
    );
    bindRange("core-runtimeGlow", (v) =>
      this.state.setCoreConfig("runtimeGlow", Number(v))
    );
    bindSelect("core-pulseProfile", (v) =>
      this.state.setCoreConfig("pulseProfile", v)
    );
    bindSelect("core-movementProfile", (v) =>
      this.state.setCoreConfig("movementProfile", v)
    );

    bindSelect("controls-profile-select", (v) =>
      this.state.setControlsValue("activeProfileId", v)
    );

    bindSelect("controls-keyboard-moveUp", (v) =>
      this.state.setControlsConfig("keyboard", "moveUp", v)
    );
    bindSelect("controls-keyboard-moveDown", (v) =>
      this.state.setControlsConfig("keyboard", "moveDown", v)
    );
    bindSelect("controls-keyboard-moveLeft", (v) =>
      this.state.setControlsConfig("keyboard", "moveLeft", v)
    );
    bindSelect("controls-keyboard-moveRight", (v) =>
      this.state.setControlsConfig("keyboard", "moveRight", v)
    );
    bindSelect("controls-keyboard-pulse", (v) =>
      this.state.setControlsConfig("keyboard", "pulse", v)
    );
    bindSelect("controls-keyboard-boost", (v) =>
      this.state.setControlsConfig("keyboard", "boost", v)
    );
    bindSelect("controls-keyboard-cameraToggle", (v) =>
      this.state.setControlsConfig("keyboard", "cameraToggle", v)
    );

    bindSelect("controls-mouse-invertY", (v) =>
      this.state.setControlsConfig("mouse", "invertY", v === "true")
    );
    bindRange("controls-mouse-sensitivity", (v) =>
      this.state.setControlsConfig("mouse", "sensitivity", Number(v))
    );

    bindSelect("controls-gamepad-enabled", (v) =>
      this.state.setControlsConfig("gamepad", "enabled", v === "true")
    );
    bindSelect("controls-gamepad-pulseButton", (v) =>
      this.state.setControlsConfig("gamepad", "pulseButton", v)
    );
    bindSelect("controls-gamepad-interactButton", (v) =>
      this.state.setControlsConfig("gamepad", "interactButton", v)
    );
    bindSelect("controls-gamepad-boostButton", (v) =>
      this.state.setControlsConfig("gamepad", "boostButton", v)
    );

    bindSelect("controls-accessibility-holdToPulse", (v) =>
      this.state.setControlsConfig("accessibility", "holdToPulse", v === "true")
    );
    bindSelect("controls-accessibility-reduceMotion", (v) =>
      this.state.setControlsConfig("accessibility", "reduceMotion", v === "true")
    );

    bindSelect("orbiters-formationMode", (v) =>
      this.state.setOrbiterConfig("formationMode", v)
    );
    bindSelect("orbiters-supportMode", (v) =>
      this.state.setOrbiterConfig("supportMode", v)
    );
    bindSelect("orbiters-visibility", (v) =>
      this.state.setOrbiterConfig("visibility", v === "true")
    );

    document.querySelectorAll("[data-orbiter-toggle]").forEach((el) => {
      el.onchange = () => {
        const id = el.dataset.orbiterToggle;
        const current = new Set(this.state.get().orbiters.activeOrbiterIds || []);
        if (el.checked) current.add(id);
        else current.delete(id);
        this.state.setOrbiterConfig("activeOrbiterIds", [...current]);
      };
    });

    bindSelect("camera-mode-select", (v) => this.state.setCameraConfig("mode", v));
    bindSelect("camera-lens-select", (v) =>
      this.state.setCameraConfig("lensPreset", v)
    );
    bindRange("camera-yaw-input", (v) =>
      this.state.setCameraConfig("manualYaw", Number(v))
    );
    bindRange("camera-pitch-input", (v) =>
      this.state.setCameraConfig("manualPitch", Number(v))
    );
    bindRange("camera-zoom-input", (v) =>
      this.state.setCameraConfig("worldZoom", Number(v))
    );

    bindRange("region-runtimeRadius", (v) =>
      this.state.setRegionConfig("runtimeRadius", Number(v))
    );
    bindRange("region-runtimeWidth", (v) =>
      this.state.setRegionConfig("runtimeWidth", Number(v))
    );
    bindRange("region-runtimeDepth", (v) =>
      this.state.setRegionConfig("runtimeDepth", Number(v))
    );
    bindSelect("region-perimeterStyle", (v) =>
      this.state.setRegionConfig("perimeterStyle", v)
    );

    bindSelect("chamber-runtimeLayoutStyle", (v) =>
      this.state.setChamberConfig("runtimeLayoutStyle", v)
    );
    bindRange("chamber-spawnOffsetX", (v) =>
      this.state.setChamberConfig("spawnOffsetX", Number(v))
    );
    bindRange("chamber-spawnOffsetZ", (v) =>
      this.state.setChamberConfig("spawnOffsetZ", Number(v))
    );

    bindSelect("chemistry-selectedNutrientId", (v) =>
      this.state.setChemistryConfig("selectedNutrientIds", v ? [v] : [])
    );
    bindSelect("chemistry-selectedEffectId", (v) =>
      this.state.setChemistryConfig("selectedEffectIds", v ? [v] : [])
    );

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
      body.scrollTop = this.state.get().workspace.builderScrollTop || 0;
    });
  }
}

function renderTabRail(activeTab) {
  const tabs = [
    ["world", "World"],
    ["core", "Core"],
    ["orbiters", "Orbiters"],
    ["ecology", "Ecology"],
    ["controls", "Controls"],
    ["camera", "Camera"],
    ["region", "Region"],
    ["chamber", "Chamber"],
    ["chemistry", "Chemistry"],
    ["runtime", "Runtime"],
    ["validation", "Validation"]
  ];

  return `
    <div class="builder-tabs builder-tabs-vertical">
      ${tabs
        .map(
          ([id, label]) => `
            <button class="builder-tab ${activeTab === id ? "active" : ""}" data-builder-tab="${id}">
              ${label}
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSubtabs(activeTab, activeSubtabs) {
  const map = {
    world: [
      ["selection", "Selection"],
      ["compare", "Compare"],
      ["session", "Session"]
    ],
    core: [
      ["identity", "Identity"],
      ["growth", "Growth"],
      ["abilities", "Abilities"],
      ["chemistry_bias", "Chemistry Bias"]
    ],
    orbiters: [
      ["lines", "Lines"],
      ["bond", "Bond"],
      ["abilities", "Abilities"],
      ["runtime_presence", "Runtime Presence"]
    ],
    controls: [
      ["keyboard", "Keyboard"],
      ["mouse", "Mouse"],
      ["gamepad", "Xbox Controller"],
      ["accessibility", "Accessibility"]
    ],
    camera: [
      ["mode", "Mode"],
      ["lens", "Lens"],
      ["framing", "Framing"],
      ["cinematic", "Cinematic"]
    ],
    region: [
      ["identity", "Identity"],
      ["ecology", "Ecology"],
      ["chemistry", "Chemistry"],
      ["objectives", "Objectives"]
    ],
    chamber: [
      ["selection", "Selection"],
      ["ecology", "Ecology"],
      ["chemistry", "Chemistry"],
      ["runtime", "Runtime"]
    ],
    chemistry: [
      ["nutrients", "Nutrients"],
      ["verbs", "Verbs"],
      ["recipes", "Recipes"],
      ["effects", "Effects"],
      ["affinities", "Affinities"]
    ],

     ecology: [
      ["entities", "Entities"],
      ["behaviors", "Behaviors"],
      ["region_ecology", "Region Ecology"],
      ["runtime_presence", "Runtime Presence"]
    ], 
    runtime: [
      ["live_state", "Live State"],
      ["pulse", "Pulse"],
      ["chemistry", "Chemistry"],
      ["orbiters", "Orbiters"]
    ],
    validation: [
      ["missing_links", "Missing Links"],
      ["runtime_warnings", "Runtime Warnings"]
    ]
  };

  const rows = map[activeTab] || [];
  const current = activeSubtabs[activeTab];

  return rows
    .map(
      ([id, label]) => `
        <button
          class="builder-subtab ${current === id ? "active" : ""}"
          data-builder-subtab-tab="${activeTab}"
          data-builder-subtab="${id}"
        >
          ${label}
        </button>
      `
    )
    .join("");
}

function renderPreviewPanel(act, region, chamber, state, chemistry, world) {
  const s = state.get();
  return `
    <div class="group">
      <h3>Live Preview</h3>
      <div class="diagram-readout">
        <div class="mini-card"><strong>Act</strong><br>${act?.name || "n/a"}</div>
        <div class="mini-card"><strong>Region</strong><br>${region?.name || "n/a"}</div>
        <div class="mini-card"><strong>Chamber</strong><br>${chamber?.name || "n/a"}</div>
        <div class="mini-card"><strong>Camera</strong><br>${humanize(s.camera.mode || "")}</div>
      </div>
    </div>

    <div class="group">
      <h3>Runtime-linked Readout</h3>
      <div class="stack-list">
        <div class="stack-row"><span>Core</span><strong>${s.core.coreId || "n/a"}</strong></div>
        <div class="stack-row"><span>Configured Orbiters</span><strong>${(s.orbiters.activeOrbiterIds || []).length}</strong></div>
        <div class="stack-row"><span>Orbiter Instances</span><strong>${world?.getOrbiterCount?.() ?? 0}</strong></div>
        <div class="stack-row"><span>Entity Instances</span><strong>${world?.getEntityCount?.() ?? 0}</strong></div>
        <div class="stack-row"><span>Nutrients</span><strong>${chemistry.nutrients.length}</strong></div>
        <div class="stack-row"><span>Recipes</span><strong>${chemistry.recipes.length}</strong></div>
        <div class="stack-row"><span>Effects</span><strong>${chemistry.effects.length}</strong></div>
      </div>
    </div>

    <div class="group">
      <h3>Direction</h3>
      <p class="subtle">
        This panel will later show chemistry fields, orbiter paths, chamber anchors,
        controller overlays, and camera target guides.
      </p>
    </div>
  `;
}

function renderHud(state, world) {
  const s = state.get();
  const act = state.getActiveAct();
  const region = state.getActiveRegion();
  const chamber = state.getActiveChamber();

  return `
    <div class="runtime-shell">
      <div class="runtime-head">
        <div>
          <div class="panel-title runtime-title">Runtime HUD</div>
          <div class="subtle">Structured rebuild baseline</div>
        </div>
        <button id="runtime-toggle" class="icon-btn">
          ${s.workspace.hudCollapsed ? "+" : "−"}
        </button>
      </div>

      ${
        s.workspace.hudCollapsed
          ? ""
          : `
        <div class="runtime-grid">
          <div class="runtime-card">
            <div class="runtime-card-title">Act</div>
            <div class="runtime-card-body">${act?.name || "n/a"}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Region</div>
            <div class="runtime-card-body">${region?.name || "n/a"}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Chamber</div>
            <div class="runtime-card-body">${chamber?.name || "n/a"}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Core</div>
            <div class="runtime-card-body">${s.core.coreId || "n/a"}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Configured Orbiters</div>
            <div class="runtime-card-body">${(s.orbiters.activeOrbiterIds || []).length}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Orbiter Instances</div>
            <div class="runtime-card-body">${world.getOrbiterCount?.() ?? 0}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Entity Instances</div>
            <div class="runtime-card-body">${world.getEntityCount?.() ?? 0}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Camera</div>
            <div class="runtime-card-body">${humanize(s.camera.mode || "")}</div>
          </div>

          <div class="runtime-card">
            <div class="runtime-card-title">Position</div>
            <div class="runtime-card-body">
              ${s.runtime.player.x.toFixed(1)}, ${s.runtime.player.z.toFixed(1)}
            </div>
          </div>
        </div>
      `
      }
    </div>
  `;
}

function byId(id) {
  return document.getElementById(id);
}

function bindSelect(id, fn) {
  const el = byId(id);
  if (!el) return;
  el.addEventListener("change", (e) => fn(e.target.value));
}

function bindRange(id, fn) {
  const el = byId(id);
  if (!el) return;
  el.addEventListener("input", (e) => fn(e.target.value));
}

function humanize(v) {
  return String(v || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}
