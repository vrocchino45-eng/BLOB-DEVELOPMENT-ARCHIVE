function ensureMenuRoot() {
  let root = document.getElementById("livingMenu");
  if (root) return root;

  root = document.createElement("div");
  root.id = "livingMenu";
  root.innerHTML = `
    <div class="living-menu-shell">
      <div class="living-menu-tabs">
        <button data-tab="home">Home</button>
        <button data-tab="world">World</button>
        <button data-tab="core">Core</button>
        <button data-tab="orbiters">Orbiters</button>
        <button data-tab="relics">Relics</button>
        <button data-tab="crafting">Crafting</button>
      </div>
      <div class="living-menu-content"></div>
    </div>
  `;
  document.body.appendChild(root);
  return root;
}

export class LivingMenuController {
  constructor(game) {
    this.game = game;
    this.viewState = {
      isOpen: false,
      activeTab: "home",
      cardDepth: "summary",
      selectedSpecId: null,
      breadcrumbs: []
    };
    this.root = null;
    this.contentEl = null;
    this.boundClick = this.handleClick.bind(this);
  }

  mount() {
    this.root = ensureMenuRoot();
    this.contentEl = this.root.querySelector(".living-menu-content");
    this.root.removeEventListener("click", this.boundClick);
    this.root.addEventListener("click", this.boundClick);
    this.render();
  }

  handleInput(input) {
    if (input.wasPressed("KeyM") || input.wasPressed("Tab")) this.toggle();
    if (!this.viewState.isOpen) return;
    if (input.wasPressed("Escape")) this.toggle(false);
    if (input.wasPressed("Digit1")) this.setTab("home");
    if (input.wasPressed("Digit2")) this.setTab("world");
    if (input.wasPressed("Digit3")) this.setTab("core");
    if (input.wasPressed("Digit4")) this.setTab("orbiters");
    if (input.wasPressed("Digit5")) this.setTab("relics");
    if (input.wasPressed("Digit6")) this.setTab("crafting");
  }

  toggle(force) {
    this.viewState.isOpen = typeof force === "boolean" ? force : !this.viewState.isOpen;
    this.render();
  }

  setTab(tab) {
    this.viewState.activeTab = tab;
    this.render();
  }

  handleClick(event) {
    const tab = event.target?.dataset?.tab;
    if (!tab) return;
    this.setTab(tab);
  }

  render() {
    if (!this.root || !this.contentEl) return;

    this.root.classList.toggle("is-open", this.viewState.isOpen);
    this.root.querySelectorAll("[data-tab]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.tab === this.viewState.activeTab);
    });

    switch (this.viewState.activeTab) {
      case "world":
        this.contentEl.innerHTML = this.renderWorld();
        break;
      case "core":
        this.contentEl.innerHTML = this.renderCore();
        break;
      case "orbiters":
        this.contentEl.innerHTML = this.renderOrbiters();
        break;
      case "relics":
        this.contentEl.innerHTML = this.renderRelics();
        break;
      case "crafting":
        this.contentEl.innerHTML = this.renderCrafting();
        break;
      default:
        this.contentEl.innerHTML = this.renderHome();
        break;
    }
  }

  renderHome() {
    const region = this.game.currentRegionContext?.getSummary?.() || {};
    const objectiveState = this.game.objectiveLatticeSystem?.getSummary?.() || {};
    const objective = objectiveState.present || {};
    const past = objectiveState.past || {};
    const futureHint = objectiveState.futureHint || {};
    const core = this.game.playerCoreSystem?.getSummary?.() || {};
    const expression = this.game.coreExpressionSystem?.getSummary?.() || {};
    const orbiter = this.game.orbiterAffinitySystem?.getSummary?.() || {};
    const relic = this.game.relicTraceSystem?.getSummary?.() || {};
    const crafting = this.game.craftingTraceSystem?.getSummary?.() || {};

    return `
      <div class="living-card living-home-card">
        <div class="living-card-title">${region.displayName || "Unknown Region"}</div>
        <div class="living-card-meta">${region.actBand || "N/A"} / ${region.strand || "neutral"}</div>
        <div class="living-card-role">${region.localLawCue || "Current region summary unavailable."}</div>
        <div class="living-card-rule">Present: ${objective.main || "—"}${objective.substep ? ` — ${objective.substep}` : ""}</div>
        <div class="living-card-rule">Past: ${past.completedLabel || "—"}</div>
        <div class="living-card-rule">Future Hint: ${futureHint.label || "—"}</div>
        <div class="living-card-rule">Core: stability ${core.stability ?? 0} / instability ${core.instability ?? 0}</div>
        <div class="living-card-rule">Expression: ${expression.expressionLabel || "Calm and forming"}</div>
        <div class="living-card-rule">Orbiter Line: ${orbiter.activeLine || region.orbiterLine || "None"}</div>
        <div class="living-card-rule">Relic Trace: ${relic.traceName || region.relicTrace || "None"}</div>
        <div class="living-card-rule">Crafting Family: ${crafting.currentFamily || region.craftingAssociation || "None"}</div>
      </div>
    `;
  }

  renderWorld() {
    const region = this.game.currentRegionContext?.getSummary?.() || {};
    const thresholdStatus = region.thresholdReady ? "Ready" : "Not Ready";

    if (region.pathMode === "branch") {
      return `
        <div class="living-world-branch-grid">
          <div class="living-card living-world-node is-previous">
            <div class="living-card-section">Previous</div>
            <div class="living-card-title">${region.previousRegionName || "—"}</div>
            <div class="living-card-meta">${region.previousRegionSpecId || ""}</div>
          </div>

          <div class="living-card living-world-node is-current">
            <div class="living-card-section">Current</div>
            <div class="living-card-title">${region.displayName || "Unknown Region"}</div>
            <div class="living-card-meta">${region.actBand || "N/A"} / ${region.strand || "neutral"}</div>
            <div class="living-card-role">${region.localLawCue || "Current region summary unavailable."}</div>
          </div>
        </div>

        <div class="living-card living-world-branches">
          <div class="living-card-title">Branch Options</div>
          <div class="living-world-branch-list">
            ${(region.branchOptions || []).map((branch) => `
              <div class="living-world-branch-item">
                <div class="living-world-branch-name">${branch.name}</div>
                <div class="living-world-branch-meta">${branch.specId}</div>
                <div class="living-world-branch-role">${branch.role || ""}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="living-card living-world-path">
          <div class="living-card-title">Path View</div>
          <div class="living-card-rule">Path: ${region.pathLabel || "Unknown Path"}</div>
          <div class="living-card-rule">Route Identity: ${this.labelize(region.routeIdentity || "unknown")}</div>
          <div class="living-card-rule">Threshold Status: ${thresholdStatus}</div>
          <div class="living-card-rule">Orbiter Association: ${region.orbiterLine || "None"}</div>
          <div class="living-card-rule">Relic Association: ${region.relicTrace || "None"}</div>
          <div class="living-card-rule">Crafting Association: ${region.craftingAssociation || "None"}</div>
        </div>
      `;
    }

    if (region.pathMode === "route") {
      return `
        <div class="living-world-route-grid">
          <div class="living-card living-world-node is-origin">
            <div class="living-card-section">Origin</div>
            <div class="living-card-title">${region.routeOriginName || "—"}</div>
            <div class="living-card-meta">${region.routeOriginSpecId || ""}</div>
          </div>

          <div class="living-card living-world-node is-current-route">
            <div class="living-card-section">Selected Route</div>
            <div class="living-card-title">${region.displayName || "Unknown Route"}</div>
            <div class="living-card-meta">${region.regionSpecId || ""}</div>
            <div class="living-card-role">${region.localLawCue || ""}</div>
          </div>

          <div class="living-card living-world-node is-destination">
            <div class="living-card-section">Destination</div>
            <div class="living-card-title">${region.routeDestinationName || "—"}</div>
            <div class="living-card-meta">${region.routeDestinationSpecId || ""}</div>
          </div>
        </div>

        <div class="living-card living-world-path">
          <div class="living-card-title">Route View</div>
          <div class="living-card-rule">Path: ${region.pathLabel || "Unknown Path"}</div>
          <div class="living-card-rule">Selected Branch: ${this.labelize(region.selectedBranchKey || "unknown")}</div>
          <div class="living-card-rule">Route Identity: ${this.labelize(region.routeIdentity || "unknown")}</div>
          <div class="living-card-rule">Threshold Status: ${thresholdStatus}</div>
          <div class="living-card-rule">Orbiter Association: ${region.orbiterLine || "None"}</div>
          <div class="living-card-rule">Relic Association: ${region.relicTrace || "None"}</div>
          <div class="living-card-rule">Crafting Association: ${region.craftingAssociation || "None"}</div>
        </div>
      `;
    }

    return `
      <div class="living-world-grid">
        <div class="living-card living-world-node is-previous">
          <div class="living-card-section">Previous</div>
          <div class="living-card-title">${region.previousRegionName || "—"}</div>
          <div class="living-card-meta">${region.previousRegionSpecId || ""}</div>
        </div>

        <div class="living-card living-world-node is-current">
          <div class="living-card-section">Current</div>
          <div class="living-card-title">${region.displayName || "Unknown Region"}</div>
          <div class="living-card-meta">${region.actBand || "N/A"} / ${region.strand || "neutral"}</div>
          <div class="living-card-role">${region.localLawCue || "Current region summary unavailable."}</div>
        </div>

        <div class="living-card living-world-node is-next">
          <div class="living-card-section">Next</div>
          <div class="living-card-title">${region.nextRegionName || "—"}</div>
          <div class="living-card-meta">${region.nextRegionSpecId || ""}</div>
        </div>
      </div>

      <div class="living-card living-world-path">
        <div class="living-card-title">Path View</div>
        <div class="living-card-rule">Path: ${region.pathLabel || "Unknown Path"}</div>
        <div class="living-card-rule">Route Identity: ${this.labelize(region.routeIdentity || "unknown")}</div>
        <div class="living-card-rule">Threshold Status: ${thresholdStatus}</div>
        <div class="living-card-rule">Orbiter Association: ${region.orbiterLine || "None"}</div>
        <div class="living-card-rule">Relic Association: ${region.relicTrace || "None"}</div>
        <div class="living-card-rule">Crafting Association: ${region.craftingAssociation || "None"}</div>
      </div>
    `;
  }

  renderCore() {
    const core = this.game.playerCoreSystem?.getSummary?.() || {};
    const absorption = this.game.absorptionSystem?.getSummary?.() || {};
    const objectiveState = this.game.objectiveLatticeSystem?.getSummary?.() || {};
    const objective = objectiveState.present || {};
    const past = objectiveState.past || {};
    const futureHint = objectiveState.futureHint || {};
    const loadout = this.game.loadoutSystem?.getSummary?.() || {};
    const expression = this.game.coreExpressionSystem?.getSummary?.() || {};
    const orbiter = this.game.orbiterAffinitySystem?.getSummary?.() || {};
    const relic = this.game.relicTraceSystem?.getSummary?.() || {};
    const crafting = this.game.craftingTraceSystem?.getSummary?.() || {};

    const families = ["nourishment", "signal", "memory"];
    const familyMarkup = families.map((family) => {
      const data = absorption[family] || { absorbed: 0, stable: 0, unstable: 0 };
      return `
        <div class="core-family-row">
          <div class="core-family-name">${this.labelize(family)}</div>
          <div class="core-family-values">${data.absorbed}% / stable ${data.stable}% / unstable ${data.unstable}%</div>
        </div>
      `;
    }).join("");

    const abilities = (loadout.activeAbilities || [])
      .map((item) => `<span class="living-chip">${item.label}</span>`)
      .join("");

    const passives = (loadout.passiveModifiers || [])
      .map((item) => `<span class="living-chip living-chip-muted">${item}</span>`)
      .join("") || `<span class="living-chip living-chip-muted">None</span>`;

    const modeFlags = [
      core.flags?.thresholdAligned ? "Threshold Ready" : null,
      core.flags?.dangerActive ? "Danger Active" : null,
      core.flags?.interactionReady ? "Interaction Ready" : null
    ].filter(Boolean);

    const modeFlagMarkup = modeFlags.length
      ? modeFlags.map((item) => `<span class="living-chip living-chip-alert">${item}</span>`).join("")
      : `<span class="living-chip living-chip-muted">No active flags</span>`;

    return `
      <div class="living-core-grid">
        <div class="living-card">
          <div class="living-card-title">Status</div>
          <div class="living-card-rule">Dominant profile: ${core.dominantProfile || "nourishment"}</div>
          <div class="living-card-rule">Stability: ${core.stability ?? 0}%</div>
          <div class="living-card-rule">Instability: ${core.instability ?? 0}%</div>
          <div class="living-card-rule">Stance: ${core.currentStance || "Awakening Posture"}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Absorption</div>
          ${familyMarkup}
        </div>

        <div class="living-card">
          <div class="living-card-title">Loadout</div>
          <div class="living-card-section">Active Abilities</div>
          <div class="living-chip-row">${abilities || `<span class="living-chip living-chip-muted">None</span>`}</div>

          <div class="living-card-section">Passive Modifiers</div>
          <div class="living-chip-row">${passives}</div>

          <div class="living-card-section">System Hooks</div>
          <div class="living-card-rule">Orbiter Emphasis: ${orbiter.emphasis || "None"}</div>
          <div class="living-card-rule">Relic Trace: ${relic.traceName || "None"}</div>
          <div class="living-card-rule">Crafting Family: ${crafting.currentFamily || "None"}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Modes</div>
          <div class="living-card-rule">Current posture: ${loadout.currentStance || core.currentStance || "Awakening Posture"}</div>
          <div class="living-card-rule">Mode bias: ${loadout.modeBias || core.modeLabel || "Nourishment Bias"}</div>
          <div class="living-card-section">Active States</div>
          <div class="living-chip-row">${modeFlagMarkup}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Expression</div>
          <div class="living-card-rule">Dominant family: ${this.labelize(expression.dominantFamily || "nourishment")}</div>
          <div class="living-card-rule">Pulse signature: ${expression.pulseSignature || core.pulseSignature || "Smooth Pulse"}</div>
          <div class="living-card-rule">Shell expression: ${expression.shellExpression || "Stable Shell"}</div>
          <div class="living-card-rule">Pressure look: ${expression.pressureLook || "Calm Exterior"}</div>
          <div class="living-card-rule">Stabilizer look: ${expression.stabilizerLook || "Grounded"}</div>
          <div class="living-card-rule">Current expression: ${expression.expressionLabel || core.expressionLabel || "Calm and forming"}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Objective Lattice</div>
          <div class="living-card-rule">Present: ${objective.main || "—"}${objective.substep ? ` — ${objective.substep}` : ""}</div>
          <div class="living-card-rule">Past: ${past.completedLabel || "—"}</div>
          <div class="living-card-rule">Future Hint: ${futureHint.label || "—"}</div>
          <div class="living-card-rule">Pressure: ${futureHint.pressure || "—"}</div>
        </div>
      </div>
    `;
  }

  renderOrbiters() {
    const orbiter = this.game.orbiterAffinitySystem?.getSummary?.() || {};
    const region = this.game.currentRegionContext?.getSummary?.() || {};

    const knownLines = (orbiter.knownLines || [])
      .map((line) => `
        <div class="living-list-item ${line.status === "active" ? "is-active" : ""}">
          <div class="living-list-title">${line.name}</div>
          <div class="living-list-meta">${this.labelize(line.status)}</div>
          <div class="living-list-copy">${line.role || ""}</div>
        </div>
      `)
      .join("");

    return `
      <div class="living-core-grid">
        <div class="living-card">
          <div class="living-card-title">Active Line</div>
          <div class="living-card-rule">Current line: ${orbiter.activeLine || "None"}</div>
          <div class="living-card-rule">Emphasis: ${orbiter.emphasis || "None"}</div>
          <div class="living-card-rule">Affinity: ${orbiter.affinityLabel || "No active orbiter line"}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Local Association</div>
          <div class="living-card-rule">Region: ${region.displayName || "Unknown Region"}</div>
          <div class="living-card-rule">Orbiter line: ${region.orbiterLine || "None"}</div>
        </div>

        <div class="living-card living-card-span-2">
          <div class="living-card-title">Known Lines</div>
          <div class="living-list-grid">${knownLines}</div>
        </div>
      </div>
    `;
  }

  renderRelics() {
    const relic = this.game.relicTraceSystem?.getSummary?.() || {};
    const region = this.game.currentRegionContext?.getSummary?.() || {};

    const knownTraces = (relic.knownTraces || [])
      .map((trace) => `
        <div class="living-list-item ${trace.status === "active" || trace.status === "current" ? "is-active" : ""}">
          <div class="living-list-title">${trace.name}</div>
          <div class="living-list-meta">${trace.family} / ${this.labelize(trace.status)}</div>
        </div>
      `)
      .join("");

    return `
      <div class="living-core-grid">
        <div class="living-card">
          <div class="living-card-title">Current Trace</div>
          <div class="living-card-rule">Trace: ${relic.traceName || "None"}</div>
          <div class="living-card-rule">Family: ${relic.relicFamily || "Unknown"}</div>
          <div class="living-card-rule">Stage: ${relic.stageLabel || "Trace"}</div>
          <div class="living-card-rule">${relic.description || ""}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Local Association</div>
          <div class="living-card-rule">Region: ${region.displayName || "Unknown Region"}</div>
          <div class="living-card-rule">Relic trace: ${region.relicTrace || "None"}</div>
        </div>

        <div class="living-card living-card-span-2">
          <div class="living-card-title">Known Traces</div>
          <div class="living-list-grid">${knownTraces}</div>
        </div>
      </div>
    `;
  }

  renderCrafting() {
    const crafting = this.game.craftingTraceSystem?.getSummary?.() || {};
    const region = this.game.currentRegionContext?.getSummary?.() || {};

    const knownFamilies = (crafting.knownFamilies || [])
      .map((family) => `
        <div class="living-list-item ${family.status === "active" ? "is-active" : ""}">
          <div class="living-list-title">${family.name}</div>
          <div class="living-list-meta">${this.labelize(family.status)}</div>
          <div class="living-list-copy">${family.role || ""}</div>
        </div>
      `)
      .join("");

    return `
      <div class="living-core-grid">
        <div class="living-card">
          <div class="living-card-title">Current Trace</div>
          <div class="living-card-rule">Family: ${crafting.currentFamily || "None"}</div>
          <div class="living-card-rule">Stage: ${crafting.stageLabel || "Early Trace"}</div>
          <div class="living-card-rule">${crafting.description || ""}</div>
        </div>

        <div class="living-card">
          <div class="living-card-title">Local Association</div>
          <div class="living-card-rule">Region: ${region.displayName || "Unknown Region"}</div>
          <div class="living-card-rule">Crafting family: ${region.craftingAssociation || "None"}</div>
        </div>

        <div class="living-card living-card-span-2">
          <div class="living-card-title">Known Families</div>
          <div class="living-list-grid">${knownFamilies}</div>
        </div>
      </div>
    `;
  }

  labelize(text) {
    return String(text || "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }
}