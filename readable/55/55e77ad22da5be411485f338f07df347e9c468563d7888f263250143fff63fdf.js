function labelize(text) {
  if (!text) return "";
  const map = {
    awakening_chamber: "Awakening Chamber",
    threshold_passage: "Threshold Passage",
    hub_space: "Hub Chamber",
    stable: "Stable",
    instability_rising: "Instability Rising",
    danger_active: "Danger Rising",
    threshold_pressure: "Threshold Pressure",
    signal_overload: "Signal Overload",
    threshold_calibration: "Threshold Aligned",
    nourishment_grounding: "Grounded",
    memory_settling: "Memory Settling",
    signal_coherence: "Signal Coherence",
    baseline_coherence: "Coherence Holding",
    nourishment: "Nourishment",
    signal: "Signal",
    memory: "Memory",
    pressure: "Pressure",
    bloom: "Bloom",
    exchange: "Exchange",
    choir: "Choir",
    confluence: "Confluence",
    sharp: "Sharp Pulse",
    echoing: "Echo Pulse",
    dense: "Dense Pulse",
    smooth: "Smooth Pulse"
  };

  if (map[text]) return map[text];

  return String(text)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export class Hud {
  constructor() {
    this.root = document.getElementById("hud");
    this.stage = { name: "BLOB V3", hint: "Press Enter to begin" };
    this.objective = { title: "", step: "" };
    this.runtimePayload = null;
    this.render();
  }

  setStage(name, hint = "") {
    this.stage = { name, hint };
    this.render();
  }

  setHint(text) {
    this.stage.hint = text;
    this.render();
  }

  setObjective(title, step) {
    this.objective = { title, step };
    this.render();
  }

  setRuntime(payload) {
    this.runtimePayload = payload;
    this.render();
  }

  buildEdgeSignals(payload) {
    const classes = ["hud-edge-field"];

    if (payload.mode === "critical") {
      classes.push("is-danger-strong");
    } else if (payload.mode === "pressured") {
      classes.push("is-danger");
    }

    if (payload.bottomBand?.center?.interactPrompt) {
      classes.push("is-interaction");
    }

    if (payload.bottomBand?.center?.routePrompt) {
      classes.push("is-threshold");
    }

    return `<div class="${classes.join(" ")}"></div>`;
  }

  buildBurstStack(payload) {
    const bursts = (payload.bursts || []).slice(0, 2);
    if (!bursts.length) return "";

    return `
      <div class="hud-top-ribbon">
        ${bursts.map((burst, index) => `
          <div class="hud-ribbon-pill ${index === 0 ? "is-primary" : "is-secondary"}">
            ${labelize(burst.label)}
          </div>
        `).join("")}
      </div>
    `;
  }

  render() {
    if (!this.root) return;

    const payload = this.runtimePayload || {};
    const bottom = payload.bottomBand || {};
    const world = payload.worldChannel || {};
    const core = payload.coreChannel || {};
    const abilities = (bottom.center?.abilities || [])
      .map((item) => {
        const readyClass = item.ready ? "is-ready" : "";
        return `<span class="hud-ability ${readyClass}">${labelize(item.label)}</span>`;
      })
      .join("");

    const worldTitle = labelize(world.regionName || this.stage.name);
    const worldIdentity = labelize(world.routeIdentity || "");
    const worldHint = labelize(world.localLawCue || this.stage.hint || "");

    const corePressure = labelize(core.activePressure || bottom.right?.urgentState || "stable");
    const coreSupport = labelize(core.activeStabilizer || bottom.right?.pulseSignature || "");
    const coreExpression = labelize(core.temporaryModifier || "");
    const coreTrace = labelize(core.systemTrace || "");

    const stanceLabel = labelize(bottom.left?.stanceLabel || "Runtime posture");
    const modeLabel = labelize(bottom.left?.modeLabel || "");
    const orbiterHint = labelize(bottom.left?.orbiterHint || "");
    const interactPrompt = labelize(bottom.center?.interactPrompt || bottom.center?.routePrompt || this.stage.hint || "");
    const objectiveText =
      bottom.center?.objectiveThread ||
      (this.objective.title ? `${this.objective.title}${this.objective.step ? ` — ${this.objective.step}` : ""}` : "");

    const dominantFamily = labelize(bottom.right?.dominantFamily || "nourishment");
    const pulseSignature = labelize(bottom.right?.pulseSignature || "");

    this.root.className = `hud-shell hud-mode-${payload.mode || "ambient"}`;
    this.root.innerHTML = `
      ${this.buildEdgeSignals(payload)}
      ${this.buildBurstStack(payload)}

      <div class="hud-world-channel hud-panel">
        <div class="hud-channel-title">World</div>
        <div class="hud-label">${worldTitle}</div>
        <div class="hud-sub">${worldIdentity}</div>
        <div class="hud-copy">${worldHint}</div>
      </div>

      <div class="hud-core-channel hud-panel">
        <div class="hud-channel-title">Core</div>
        <div class="hud-label">${corePressure}</div>
        <div class="hud-sub">${coreSupport}</div>
        <div class="hud-copy hud-core-expression">${coreExpression}</div>
        <div class="hud-copy hud-system-trace">${coreTrace}</div>
      </div>

      <div class="hud-bottom-band hud-panel">
        <div class="hud-band-left">
          <div class="hud-section-label">Posture</div>
          <div class="hud-band-main">${stanceLabel}</div>
          <div class="hud-mini hud-faded">${modeLabel}</div>
          ${orbiterHint ? `<div class="hud-mini hud-system-hint">${orbiterHint}</div>` : ""}
        </div>

        <div class="hud-band-center">
          <div class="hud-section-label">Action</div>
          <div class="hud-abilities">${abilities}</div>
          <div class="hud-prompt">${interactPrompt}</div>
          <div class="hud-objective">${objectiveText}</div>
        </div>

        <div class="hud-band-right">
          <div class="hud-section-label">Core State</div>
          <div class="hud-core-read">Stability ${bottom.right?.stability ?? 0}% / Instability ${bottom.right?.instability ?? 0}%</div>
          <div class="hud-mini">${dominantFamily} Bias</div>
          <div class="hud-mini hud-faded">${pulseSignature}</div>
        </div>
      </div>
    `;
  }
}