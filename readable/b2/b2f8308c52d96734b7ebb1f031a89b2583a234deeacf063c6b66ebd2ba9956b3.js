export class PlayerCoreSystem {
  constructor() {
    this.state = {
      stability: 50,
      instability: 10,
      strandBias: "A",
      dominantProfile: "nourishment",
      activePressures: [],
      activeStabilizers: ["nourishment_grounding"],
      flags: {
        thresholdAligned: false,
        dangerActive: false,
        interactionReady: false
      },
      currentStance: "Awakening Posture",
      modeLabel: "Nourishment Bias",
      pulseSignature: "Smooth Pulse",
      expressionLabel: "Calm and forming",
      activeModifiers: [],
      activeAbilityLabels: ["Move", "Pulse"],
      lastUpdatedAt: 0
    };
  }

  update({ absorptionState = {}, currentRegionContext = {}, objectiveState = {}, overrides = {} } = {}) {
    const overrideCore = overrides.playerCore || {};
    const overrideFlags = overrides.flags || {};

    const dominantProfile =
      overrideCore.dominantProfile ??
      absorptionState.dominantFamily ??
      this.state.dominantProfile ??
      "nourishment";

    const stability =
      overrideCore.stability ??
      this.deriveStability(absorptionState, currentRegionContext);

    const instability =
      overrideCore.instability ??
      this.deriveInstability(absorptionState, currentRegionContext);

    const thresholdAligned =
      overrideFlags.thresholdReady ??
      !!currentRegionContext.thresholdReady;

    const dangerActive =
      overrideFlags.dangerActive ??
      false;

    const interactionReady =
      overrideFlags.interactionReady ??
      !!currentRegionContext.interactionReady;

    const activePressures = this.deriveActivePressures({
      instability,
      dangerActive,
      currentRegionContext,
      dominantProfile
    });

    const activeStabilizers = this.deriveActiveStabilizers({
      stability,
      thresholdAligned,
      dominantProfile
    });

    const currentStance = this.buildStance({ dangerActive, thresholdAligned, instability });
    const modeLabel = this.buildModeLabel(dominantProfile);
    const pulseSignature = this.buildPulseSignature(dominantProfile);
    const expressionLabel = this.buildExpressionLabel(dominantProfile, instability, dangerActive, thresholdAligned);
    const activeModifiers = [...activePressures.filter((x) => x !== "stable"), ...activeStabilizers];
    const activeAbilityLabels = this.buildActiveAbilityLabels(dominantProfile, thresholdAligned);

    this.state = {
      stability,
      instability,
      strandBias: overrideCore.strandBias ?? currentRegionContext.strand ?? "A",
      dominantProfile,
      activePressures,
      activeStabilizers,
      flags: {
        thresholdAligned,
        dangerActive,
        interactionReady
      },
      currentStance,
      modeLabel,
      pulseSignature,
      expressionLabel,
      activeModifiers,
      activeAbilityLabels,
      lastUpdatedAt: Date.now()
    };
  }

  deriveStability(absorptionState, currentRegionContext) {
    const nourishmentStable = absorptionState.nourishment?.stable ?? 0;
    const memoryStable = absorptionState.memory?.stable ?? 0;
    const regionBonus = currentRegionContext.thresholdReady ? 6 : 0;
    return Math.max(0, Math.min(100, 35 + nourishmentStable * 0.4 + memoryStable * 0.15 + regionBonus));
  }

  deriveInstability(absorptionState, currentRegionContext) {
    const signalUnstable = absorptionState.signal?.unstable ?? 0;
    const memoryUnstable = absorptionState.memory?.unstable ?? 0;
    const regionPenalty = currentRegionContext.routeIdentity === "threshold_passage" ? 8 : 0;
    return Math.max(0, Math.min(100, 6 + signalUnstable * 0.5 + memoryUnstable * 0.2 + regionPenalty));
  }

  deriveActivePressures({ instability, dangerActive, currentRegionContext, dominantProfile }) {
    const pressures = [];

    if (dangerActive) pressures.push("danger_active");
    if (instability >= 45) pressures.push("instability_rising");
    if (currentRegionContext.routeIdentity === "threshold_passage") pressures.push("threshold_pressure");
    if (dominantProfile === "signal" && instability >= 30) pressures.push("signal_overload");

    return pressures.length ? pressures : ["stable"];
  }

  deriveActiveStabilizers({ stability, thresholdAligned, dominantProfile }) {
    const stabilizers = [];

    if (thresholdAligned) stabilizers.push("threshold_calibration");
    if (stability >= 35 && dominantProfile === "nourishment") stabilizers.push("nourishment_grounding");
    if (stability >= 35 && dominantProfile === "memory") stabilizers.push("memory_settling");
    if (stability >= 35 && dominantProfile === "signal") stabilizers.push("signal_coherence");

    return stabilizers.length ? stabilizers : ["baseline_coherence"];
  }

  buildStance({ dangerActive, thresholdAligned, instability }) {
    if (dangerActive) return "Pressured Posture";
    if (thresholdAligned) return "Threshold Posture";
    if (instability >= 45) return "Unsteady Posture";
    return "Awakening Posture";
  }

  buildModeLabel(dominantProfile) {
    switch (dominantProfile) {
      case "signal":
        return "Signal Bias";
      case "memory":
        return "Memory Bias";
      case "pressure":
        return "Pressure Bias";
      case "bloom":
        return "Bloom Bias";
      case "exchange":
        return "Exchange Bias";
      case "choir":
        return "Choir Bias";
      case "confluence":
        return "Confluence Bias";
      case "nourishment":
      default:
        return "Nourishment Bias";
    }
  }

  buildPulseSignature(dominantProfile) {
    switch (dominantProfile) {
      case "signal":
        return "Sharp Pulse";
      case "memory":
        return "Echo Pulse";
      case "pressure":
        return "Dense Pulse";
      case "bloom":
        return "Blooming Pulse";
      default:
        return "Smooth Pulse";
    }
  }

  buildExpressionLabel(dominantProfile, instability, dangerActive, thresholdAligned) {
    if (dangerActive) return "Pressured and alert";
    if (thresholdAligned) return "Calibrated for crossing";
    if (instability >= 60) return "Strained and unstable";

    switch (dominantProfile) {
      case "signal":
        return "Attuned and conductive";
      case "memory":
        return "Reflective and echoing";
      case "pressure":
        return "Dense and force-held";
      case "bloom":
        return "Growing and responsive";
      default:
        return "Calm and forming";
    }
  }

  buildActiveAbilityLabels(dominantProfile, thresholdAligned) {
    const labels = ["Move", "Pulse"];
    if (dominantProfile === "signal") labels.push("Resonance");
    if (thresholdAligned) labels.push("Threshold");
    return labels;
  }

  getSummary() {
    return {
      ...this.state,
      activePressures: [...this.state.activePressures],
      activeStabilizers: [...this.state.activeStabilizers],
      activeModifiers: [...this.state.activeModifiers],
      activeAbilityLabels: [...this.state.activeAbilityLabels]
    };
  }
}
