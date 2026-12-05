export class DevPanel {
  constructor(game) {
    this.game = game;
    this.collapsed = false;
    this.scenarioCollapsed = false;
    this.el = null;
    this.handleClick = this.handleClick.bind(this);
    this.handleInputChange = this.handleInputChange.bind(this);
    this.pendingScenario = null;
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
    const key = event.target?.dataset?.scenario;
    if (!key) return;

    const value =
      event.target.type === "checkbox"
        ? event.target.checked
        : event.target.type === "range"
          ? Number(event.target.value)
          : event.target.value;

    this.setPendingScenarioValue(key, value);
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
          <div class="dev-panel-subtitle">Scenario testing</div>
        </div>
        <button class="dev-panel-collapse" data-action="toggle_collapse">${this.collapsed ? "Open" : "Hide"}</button>
      </div>

      <div class="dev-panel-body">
        <div class="dev-panel-scroll">
          ${this.buildScenarioLabMarkup()}
        </div>
      </div>
    `;
  }
}