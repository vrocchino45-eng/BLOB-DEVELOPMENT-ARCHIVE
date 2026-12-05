import { renderWorldTab } from "./ui/tabs/WorldTab.js";
import { renderCoreTab } from "./ui/tabs/CoreTab.js";
import { renderOrbitersTab } from "./ui/tabs/OrbitersTab.js";
import { renderEcologyTab } from "./ui/tabs/EcologyTab.js";
import { renderControlsTab } from "./ui/tabs/ControlsTab.js";
import { renderCameraTab } from "./ui/tabs/CameraTab.js";
import { renderRegionTab } from "./ui/tabs/RegionTab.js";
import { renderChamberTab } from "./ui/tabs/ChamberTab.js";
import { renderChemistryTab } from "./ui/tabs/ChemistryTab.js";
import { renderRuntimeTab } from "./ui/tabs/RuntimeTab.js";
import { renderValidationTab } from "./ui/tabs/ValidationTab.js";

export class SandboxShell {
  constructor(root, state, world) {
    this.root = root;
    this.state = state;
    this.world = world;
    this.isCollapsed = false;
  }

  render() {
    const s = this.state.get();
    const activeTab = s.workspace.activeTab;
    const activeSubtabs = s.workspace.activeSubtabs || {};

    this.root.innerHTML = `
      <div class="sandbox-shell ${this.isCollapsed ? "is-collapsed" : ""}">
        <section class="builder-panel">
          <div class="builder-header">
            <div>
              <h1>BLOB SANDBOX REBUILD</h1>
              <p>Structured workspace · runtime-connected builder</p>
            </div>
            <button
              id="shell-collapse-toggle"
              class="icon-button"
              type="button"
              aria-label="${this.isCollapsed ? "Expand builder" : "Collapse builder"}"
              title="${this.isCollapsed ? "Expand builder" : "Collapse builder"}"
            >
              ${this.isCollapsed ? "+" : "−"}
            </button>
          </div>

          ${
            this.isCollapsed
              ? ""
              : `
                <div class="builder-body">
                  <aside class="builder-rail">
                    ${this.renderTabRail(activeTab)}
                  </aside>

                  <div class="builder-main">
                    <div class="subtab-row">
                      ${this.renderSubtabs(activeTab, activeSubtabs)}
                    </div>

                    <div class="builder-content">
                      ${this.renderActivePanel(activeTab)}
                    </div>
                  </div>
                </div>
              `
          }
        </section>

        <aside class="preview-panel">
          ${this.renderPreviewPanel()}
        </aside>
      </div>
    `;

    this.bindShellEvents();
  }

  renderTabRail(activeTab) {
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

    return tabs
      .map(
        ([tabId, label]) => `
          <button
            class="rail-tab ${activeTab === tabId ? "is-active" : ""}"
            type="button"
            data-tab-id="${tabId}"
          >
            ${label}
          </button>
        `
      )
      .join("");
  }

  renderSubtabs(activeTab, activeSubtabs) {
    const subtabConfig = {
      world: [
        ["selection", "Selection"],
        ["compare", "Compare"],
        ["session", "Session"]
      ],
      core: [
        ["profile", "Profile"],
        ["abilities", "Abilities"],
        ["growth", "Growth"],
        ["runtime", "Runtime"]
      ],
      orbiters: [
        ["lines", "Lines"],
        ["bond", "Bond"],
        ["abilities", "Abilities"],
        ["runtime_presence", "Runtime Presence"]
      ],
      ecology: [
        ["entities", "Entities"],
        ["behaviors", "Behaviors"],
        ["region_ecology", "Region Ecology"],
        ["runtime_presence", "Runtime Presence"]
      ],
      controls: [
        ["bindings", "Bindings"],
        ["gamepad", "Gamepad"],
        ["runtime", "Runtime"]
      ],
      camera: [
        ["mode", "Mode"],
        ["cinematic", "Cinematic"],
        ["runtime", "Runtime"]
      ],
      region: [
        ["selection", "Selection"],
        ["chemistry", "Chemistry"],
        ["ecology", "Ecology"],
        ["runtime", "Runtime"]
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
      runtime: [
        ["presence", "Presence"],
        ["player", "Player"],
        ["systems", "Systems"]
      ],
      validation: [
        ["status", "Status"],
        ["data", "Data"],
        ["runtime", "Runtime"]
      ]
    };

    const subtabs = subtabConfig[activeTab] || [];
    const activeSubtab = activeSubtabs[activeTab] || subtabs[0]?.[0] || "";

    return subtabs
      .map(
        ([subtabId, label]) => `
          <button
            class="subtab-chip ${activeSubtab === subtabId ? "is-active" : ""}"
            type="button"
            data-subtab-group="${activeTab}"
            data-subtab-id="${subtabId}"
          >
            ${label}
          </button>
        `
      )
      .join("");
  }

  renderActivePanel(activeTab) {
    switch (activeTab) {
      case "world":
        return renderWorldTab(this.state);
      case "core":
        return renderCoreTab(this.state);
      case "orbiters":
        return renderOrbitersTab(this.state);
      case "ecology":
        return renderEcologyTab(this.state, this.world);
      case "controls":
        return renderControlsTab(this.state);
      case "camera":
        return renderCameraTab(this.state);
      case "region":
        return renderRegionTab(this.state);
      case "chamber":
        return renderChamberTab(this.state);
      case "chemistry":
        return renderChemistryTab(this.state);
      case "runtime":
        return renderRuntimeTab(this.state, this.world);
      case "validation":
        return renderValidationTab(this.state, this.world);
      default:
        return `<div class="group"><p class="subtle">No panel available.</p></div>`;
    }
  }

  renderPreviewPanel() {
    const s = this.state.get();
    const act = this.state.getActiveAct();
    const region = this.state.getActiveRegion();
    const chamber = this.state.getActiveChamber();
    const configuredOrbiters = s.orbiters?.activeOrbiterIds?.length || 0;
    const orbiterInstances = this.world?.getOrbiterCount?.() ?? configuredOrbiters;
    const entityInstances = this.world?.getEntityCount?.() ?? 0;
    const chemistry = this.state.getRegionChemistryBreakdown();
    const cameraMode =
      this.world?.cameraSystem?.mode ||
      s.runtime?.cameraMode ||
      "World Manual";

    const player = s.runtime?.player || { x: 0, z: 0 };

    return `
      <div class="preview-card">
        <div class="preview-card-header">
          <div>
            <h2>Live Preview</h2>
            <p>Runtime-linked readout</p>
          </div>
        </div>

        <div class="preview-grid">
          <div class="preview-pill">
            <span>Act</span>
            <strong>${act?.name || act?.actId || "—"}</strong>
          </div>
          <div class="preview-pill">
            <span>Region</span>
            <strong>${region?.name || "—"}</strong>
          </div>
          <div class="preview-pill">
            <span>Chamber</span>
            <strong>${chamber?.name || "—"}</strong>
          </div>
          <div class="preview-pill">
            <span>Acts Loaded</span>
            <strong>${this.state.data?.acts?.length ?? 0}</strong>
          </div>
          <div class="preview-pill">
            <span>Regions Loaded</span>
            <strong>${this.state.data?.regions?.length ?? 0}</strong>
          </div>
          <div class="preview-pill">
            <span>Chambers Loaded</span>
            <strong>${this.state.data?.chambers?.length ?? 0}</strong>
          </div>
          <div class="preview-pill">
            <span>Core</span>
            <strong>${s.core?.coreId || "—"}</strong>
          </div>
          <div class="preview-pill">
            <span>Configured Orbiters</span>
            <strong>${configuredOrbiters}</strong>
          </div>
          <div class="preview-pill">
            <span>Orbiter Instances</span>
            <strong>${orbiterInstances}</strong>
          </div>
          <div class="preview-pill">
            <span>Entity Instances</span>
            <strong>${entityInstances}</strong>
          </div>
          <div class="preview-pill">
            <span>Nutrients</span>
            <strong>${chemistry.nutrients?.length || 0}</strong>
          </div>
          <div class="preview-pill">
            <span>Camera</span>
            <strong>${cameraMode}</strong>
          </div>
          <div class="preview-pill">
            <span>Pulse State</span>
            <strong>${s.runtime?.pulseState || "idle"}</strong>
          </div>
          <div class="preview-pill">
            <span>Chemistry Field</span>
            <strong>${s.runtime?.activeChemistryFields?.[0] || "neutral"}</strong>
          </div>
          <div class="preview-pill">
            <span>Position</span>
            <strong>${formatPosition(player.x, player.z)}</strong>
          </div>
        </div>
      </div>
    `;
  }

  bindShellEvents() {
    const collapseToggle = this.root.querySelector("#shell-collapse-toggle");
    collapseToggle?.addEventListener("click", () => {
      this.isCollapsed = !this.isCollapsed;
      this.render();
    });

    this.root.querySelectorAll("[data-tab-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const tabId = button.dataset.tabId;
        this.state.patch({
          workspace: {
            ...this.state.get().workspace,
            activeTab: tabId
          }
        });
        this.render();
      });
    });

    this.root.querySelectorAll("[data-subtab-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const group = button.dataset.subtabGroup;
        const subtabId = button.dataset.subtabId;
        const current = this.state.get();

        this.state.patch({
          workspace: {
            ...current.workspace,
            activeSubtabs: {
              ...current.workspace.activeSubtabs,
              [group]: subtabId
            }
          }
        });

        this.render();
      });
    });

    const actSelect = this.root.querySelector("#world-act-select");
    const regionSelect = this.root.querySelector("#world-region-select");
    const chamberSelect = this.root.querySelector("#world-chamber-select");

    actSelect?.addEventListener("change", (event) => {
      this.state.setSelectedAct?.(event.target.value);
      this.render();
    });

    regionSelect?.addEventListener("change", (event) => {
      this.state.setSelectedRegion?.(event.target.value);
      this.render();
    });

    chamberSelect?.addEventListener("change", (event) => {
      this.state.setSelectedChamber?.(event.target.value);
      this.render();
    });
  }
}

function formatPosition(x = 0, z = 0) {
  return `${Number(x).toFixed(1)}, ${Number(z).toFixed(1)}`;
}
