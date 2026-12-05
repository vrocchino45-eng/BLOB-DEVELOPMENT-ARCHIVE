import { TitleState } from "../states/TitleState.js";
import { IntroFallState } from "../states/IntroFallState.js";
import { TutorialSurfaceState } from "../states/TutorialSurfaceState.js";
import { GuideThresholdState } from "../states/GuideThresholdState.js";
import { HubChamberState } from "../states/HubChamberState.js";
import { VascularRouteState } from "../states/VascularRouteState.js";
import { SiltBurrowsState } from "../states/SiltBurrowsState.js";
import { GraveyardRouteState } from "../states/GraveyardRouteState.js";
import { CombThresholdState } from "../states/CombThresholdState.js";
import { ApertureFieldsState } from "../states/ApertureFieldsState.js";

const ACT1_JUMP_OPTIONS = [
  { value: "TitleState", label: "Title", StateClass: TitleState },
  { value: "IntroFallState", label: "Intro Fall", StateClass: IntroFallState },
  { value: "TutorialSurfaceState", label: "Tutorial Surface", StateClass: TutorialSurfaceState },
  { value: "GuideThresholdState", label: "Guide Threshold", StateClass: GuideThresholdState },
  { value: "HubChamberState", label: "Hub Chamber", StateClass: HubChamberState },
  { value: "VascularRouteState", label: "Vascular Route", StateClass: VascularRouteState },
  { value: "SiltBurrowsState", label: "Silt Burrows", StateClass: SiltBurrowsState },
  { value: "GraveyardRouteState", label: "Graveyard Route", StateClass: GraveyardRouteState },
  { value: "CombThresholdState", label: "Comb Threshold", StateClass: CombThresholdState },
  { value: "ApertureFieldsState", label: "Aperture Fields", StateClass: ApertureFieldsState }
];

export class DevPanel {
  constructor(game) {
    this.game = game;
    this.collapsed = false;
    this.scenarioCollapsed = false;
    this.el = null;
    this.pendingScenario = null;
    this.pendingJumpState = "HubChamberState";
    this.handleClick = this.handleClick.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
  }

  mount() {
    this.el = document.getElementById("devPanel");
    if (!this.el) return;
    this.el.addEventListener("click", this.handleClick);
    this.el.addEventListener("input", this.handleInputChange);

    const scenarioLab = this.getScenarioLabState();
    this.pendingScenario = scenarioLab?.getState?.() || this.createFallbackScenarioState();

    this.render();
  }

  unmount() {
    if (!this.el) return;
    this.el.removeEventListener("click", this.handleClick);
    this.el.removeEventListener("input", this.handleInputChange);
  }

  getScenarioLabState() {
    return this.game?.scenarioLabState || null;
  }

  createFallbackScenarioState() {
    return {
      enabled: false,
      playerCore: {
        stability: null,
        instability: null,
        strandBias: null,
        dominantProfile: null
      },
      absorption: {
        nourishment: null,
        signal: null,
        pressure: null,
        memory: null,
        bloom: null,
        exchange: null,
        choir: null,
        confluence: null
      },
      objective: {
        main: null,
        substep: null,
        linkedSpecId: null,
        priority: null
      },
      flags: {
        thresholdReady: null,
        dangerActive: null,
        interactionReady: null
      },
      discovery: {
        currentRegionState: null
      },
      presetId: null,
      lastAppliedAt: 0
    };
  }

  handleClick(event) {
    const action = event.target?.dataset?.action;
    if (!action) return;

    if (action === "toggle_collapse") {
      this.collapsed = !this.collapsed;
      this.render();
      return;
    }

    if (action === "toggle_scenario_lab") {
      this.scenarioCollapsed = !this.scenarioCollapsed;
      this.render();
      return;
    }

    if (action === "jump_selected") {
      this.jumpToState(this.pendingJumpState);
      return;
    }

    if (action === "jump_quick") {
      this.jumpToState(event.target.dataset.state);
      return;
    }

    const scenarioLab = this.getScenarioLabState();
    if (!scenarioLab) return;

    if (action === "scenario_apply") {
      this.applyScenarioLab(scenarioLab);
      return;
    }

    if (action === "scenario_apply_reload") {
      this.applyScenarioLab(scenarioLab);
      window.location.reload();
      return;
    }

    if (action === "scenario_reset") {
      this.resetScenarioLab(scenarioLab);
      this.render();
    }
  }

  handleInputChange(event) {
    const scenarioKey = event.target?.dataset?.scenario;
    if (scenarioKey) {
      const value =
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.type === "range"
            ? Number(event.target.value)
            : event.target.value;

      this.setPendingScenarioValue(scenarioKey, value);
      return;
    }

    const jumpKey = event.target?.dataset?.jump;
    if (jumpKey === "state") {
      this.pendingJumpState = event.target.value;
    }
  }

  setPendingScenarioValue(key, value) {
    if (!this.pendingScenario) {
      this.pendingScenario = this.createFallbackScenarioState();
    }

    switch (key) {
      case "stability":
        this.pendingScenario.playerCore.stability = value;
        break;
      case "instability":
        this.pendingScenario.playerCore.instability = value;
        break;
      case "dominantProfile":
        this.pendingScenario.playerCore.dominantProfile = value;
        break;
      case "nourishment":
        this.pendingScenario.absorption.nourishment = value;
        break;
      case "signal":
        this.pendingScenario.absorption.signal = value;
        break;
      case "memory":
        this.pendingScenario.absorption.memory = value;
        break;
      case "objectiveMain":
        this.pendingScenario.objective.main = value;
        break;
      case "thresholdReady":
        this.pendingScenario.flags.thresholdReady = value;
        break;
      case "dangerActive":
        this.pendingScenario.flags.dangerActive = value;
        break;
      case "interactionReady":
        this.pendingScenario.flags.interactionReady = value;
        break;
      case "discoveryState":
        this.pendingScenario.discovery.currentRegionState = value;
        break;
      default:
        console.warn("[DevPanel] Unknown scenario key:", key);
        break;
    }
  }

  applyScenarioLab(scenarioLab) {
    if (!scenarioLab || typeof scenarioLab.apply !== "function") {
      console.warn("[DevPanel] ScenarioLab has no apply method");
      return;
    }

    scenarioLab.apply(this.pendingScenario || {});
  }

  resetScenarioLab(scenarioLab) {
    if (!scenarioLab || typeof scenarioLab.reset !== "function") {
      console.warn("[DevPanel] ScenarioLab has no reset method");
      return;
    }

    scenarioLab.reset();
    this.pendingScenario = scenarioLab.getState();
  }

  jumpToState(stateName) {
    const found = ACT1_JUMP_OPTIONS.find((item) => item.value === stateName);
    if (!found) return;
    this.pendingJumpState = stateName;
    this.game.stateManager.change(new found.StateClass(this.game));
  }

  buildJumpMarkup() {
    return `
      <div class="dev-panel-group">
        <div class="dev-panel-group-title">Act 1 Jump</div>

        <label class="dev-panel-field">
          <span>State</span>
          <select data-jump="state">
            ${ACT1_JUMP_OPTIONS.map((item) => `
              <option value="${item.value}" ${this.pendingJumpState === item.value ? "selected" : ""}>
                ${item.label}
              </option>
            `).join("")}
          </select>
        </label>

        <div class="dev-panel-scenario-actions">
          <button class="dev-panel-button" data-action="jump_selected">Jump</button>
        </div>

        <div class="dev-panel-group-title">Quick Jump</div>
        <div class="dev-panel-jump-grid">
          ${ACT1_JUMP_OPTIONS.slice(2).map((item) => `
            <button class="dev-panel-button" data-action="jump_quick" data-state="${item.value}">
              ${item.label}
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  buildControlsMarkup() {
    const bindings = this.game?.input?.getBindings?.() || {
      keyboard: {},
      controller: {}
    };

    return `
      <div class="dev-panel-group">
        <div class="dev-panel-group-title">Controls</div>

        <div class="dev-panel-field"><span>Move</span><span>${bindings.keyboard.move || "—"}</span></div>
        <div class="dev-panel-field"><span>Interact</span><span>${bindings.keyboard.interact || "—"}</span></div>
        <div class="dev-panel-field"><span>Menu</span><span>${bindings.keyboard.menu || "—"}</span></div>
        <div class="dev-panel-field"><span>Back</span><span>${bindings.keyboard.back || "—"}</span></div>
        <div class="dev-panel-field"><span>Pulse</span><span>${bindings.keyboard.pulse || "—"}</span></div>
        <div class="dev-panel-field"><span>Blade</span><span>${bindings.keyboard.blade || "—"}</span></div>
        <div class="dev-panel-field"><span>Shield</span><span>${bindings.keyboard.shield || "—"}</span></div>
        <div class="dev-panel-field"><span>Vacuum</span><span>${bindings.keyboard.vacuum || "—"}</span></div>
        <div class="dev-panel-field"><span>Burst</span><span>${bindings.keyboard.burst || "—"}</span></div>

        <div class="dev-panel-group-title">Controller</div>
        <div class="dev-panel-field"><span>Move</span><span>${bindings.controller.move || "—"}</span></div>
        <div class="dev-panel-field"><span>Interact</span><span>${bindings.controller.interact || "—"}</span></div>
        <div class="dev-panel-field"><span>Menu</span><span>${bindings.controller.menu || "—"}</span></div>
        <div class="dev-panel-field"><span>Back</span><span>${bindings.controller.back || "—"}</span></div>
        <div class="dev-panel-field"><span>Pulse</span><span>${bindings.controller.pulse || "—"}</span></div>
        <div class="dev-panel-field"><span>Blade</span><span>${bindings.controller.blade || "—"}</span></div>
        <div class="dev-panel-field"><span>Shield</span><span>${bindings.controller.shield || "—"}</span></div>
        <div class="dev-panel-field"><span>Vacuum</span><span>${bindings.controller.vacuum || "—"}</span></div>
        <div class="dev-panel-field"><span>Burst</span><span>${bindings.controller.burst || "—"}</span></div>
      </div>
    `;
  }

  buildScenarioLabMarkup() {
    const overrides = this.pendingScenario || this.createFallbackScenarioState();
    const pc = overrides.playerCore || {};
    const absorption = overrides.absorption || {};
    const objective = overrides.objective || {};
    const flags = overrides.flags || {};
    const discovery = overrides.discovery || {};

    return `
      <div class="dev-panel-group dev-panel-scenario-lab ${this.scenarioCollapsed ? "is-collapsed" : ""}">
        <div class="dev-panel-group-header">
          <div class="dev-panel-group-title">Scenario Lab</div>
          <button class="dev-panel-group-toggle" data-action="toggle_scenario_lab">${this.scenarioCollapsed ? "Open" : "Hide"}</button>
        </div>

        <div class="dev-panel-scenario-body">
          <label class="dev-panel-field">
            <span>Stability</span>
            <input data-scenario="stability" type="range" min="0" max="100" value="${pc.stability ?? 50}" />
          </label>

          <label class="dev-panel-field">
            <span>Instability</span>
            <input data-scenario="instability" type="range" min="0" max="100" value="${pc.instability ?? 10}" />
          </label>

          <label class="dev-panel-field">
            <span>Nourishment</span>
            <input data-scenario="nourishment" type="range" min="0" max="100" value="${absorption.nourishment ?? 0}" />
          </label>

          <label class="dev-panel-field">
            <span>Signal</span>
            <input data-scenario="signal" type="range" min="0" max="100" value="${absorption.signal ?? 0}" />
          </label>

          <label class="dev-panel-field">
            <span>Memory</span>
            <input data-scenario="memory" type="range" min="0" max="100" value="${absorption.memory ?? 0}" />
          </label>

          <label class="dev-panel-field">
            <span>Dominant Profile</span>
            <select data-scenario="dominantProfile">
              ${["nourishment", "signal", "memory", "pressure", "bloom", "exchange", "choir", "confluence"]
                .map((item) => `<option value="${item}" ${pc.dominantProfile === item ? "selected" : ""}>${item}</option>`)
                .join("")}
            </select>
          </label>

          <label class="dev-panel-field">
            <span>Objective</span>
            <select data-scenario="objectiveMain">
              ${[
                "Awaken and move forward",
                "Cross the Threshold",
                "Read the Shifted Chamber",
                "Stabilize the current state"
              ]
                .map((item) => `<option value="${item}" ${objective.main === item ? "selected" : ""}>${item}</option>`)
                .join("")}
            </select>
          </label>

          <label class="dev-panel-field-checkbox">
            <input data-scenario="thresholdReady" type="checkbox" ${flags.thresholdReady ? "checked" : ""} />
            Threshold Ready
          </label>

          <label class="dev-panel-field-checkbox">
            <input data-scenario="dangerActive" type="checkbox" ${flags.dangerActive ? "checked" : ""} />
            Danger Active
          </label>

          <label class="dev-panel-field-checkbox">
            <input data-scenario="interactionReady" type="checkbox" ${flags.interactionReady ? "checked" : ""} />
            Interaction Ready
          </label>

          <label class="dev-panel-field">
            <span>Discovery</span>
            <select data-scenario="discoveryState">
              ${["hidden", "hinted", "seen", "interacted", "understood", "synthesized"]
                .map((item) => `<option value="${item}" ${discovery.currentRegionState === item ? "selected" : ""}>${item}</option>`)
                .join("")}
            </select>
          </label>

          <div class="dev-panel-scenario-actions">
            <button class="dev-panel-button" data-action="scenario_apply">Apply</button>
            <button class="dev-panel-button" data-action="scenario_apply_reload">Apply + Reload</button>
            <button class="dev-panel-button" data-action="scenario_reset">Reset</button>
          </div>
        </div>
      </div>
    `;
  }

  render() {
    if (!this.el) return;

    this.el.classList.toggle("is-collapsed", this.collapsed);

    this.el.innerHTML = `
      <div class="dev-panel-header">
        <div>
          <div class="dev-panel-title">Runtime Dev Panel</div>
          <div class="dev-panel-subtitle">Act 1 Jump + Scenario</div>
        </div>
        <button class="dev-panel-collapse" data-action="toggle_collapse">${this.collapsed ? "Open" : "Hide"}</button>
      </div>

      <div class="dev-panel-body">
        <div class="dev-panel-scroll">
          ${this.buildJumpMarkup()}
          ${this.buildControlsMarkup()}
          ${this.buildScenarioLabMarkup()}
        </div>
      </div>
    `;
  }
}