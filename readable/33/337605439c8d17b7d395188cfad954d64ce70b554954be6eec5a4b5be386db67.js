export class CoreExpressionSystem {
  constructor() {
    this.state = {
      dominantFamily: "nourishment",
      pulseSignature: "Smooth Pulse",
      shellExpression: "Stable Shell",
      pressureLook: "Calm Exterior",
      stabilizerLook: "Grounded",
      expressionLabel: "Calm and forming"
    };
  }

  update({ playerCoreState = {}, absorptionState = {} } = {}) {
    const dominantFamily = absorptionState.dominantFamily || playerCoreState.dominantProfile || "nourishment";
    const instability = playerCoreState.instability ?? 0;
    const dangerActive = !!playerCoreState.flags?.dangerActive;
    const thresholdAligned = !!playerCoreState.flags?.thresholdAligned;

    this.state = {
      dominantFamily,
      pulseSignature: this.buildPulseSignature(dominantFamily),
      shellExpression: this.buildShellExpression(dominantFamily, instability),
      pressureLook: this.buildPressureLook(dangerActive, instability),
      stabilizerLook: this.buildStabilizerLook(playerCoreState, thresholdAligned),
      expressionLabel: this.buildExpressionLabel(dominantFamily, instability, dangerActive, thresholdAligned)
    };
  }

  buildPulseSignature(dominantFamily) {
    switch (dominantFamily) {
      case "signal":
        return "Sharp Pulse";
      case "memory":
        return "Echo Pulse";
      case "pressure":
        return "Dense Pulse";
      case "bloom":
        return "Blooming Pulse";
      case "exchange":
        return "Mirrored Pulse";
      case "choir":
        return "Layered Pulse";
      case "confluence":
        return "Braided Pulse";
      case "nourishment":
      default:
        return "Smooth Pulse";
    }
  }

  buildShellExpression(dominantFamily, instability) {
    if (instability >= 60) return "Fractured Shell";

    switch (dominantFamily) {
      case "signal":
        return "Conductive Shell";
      case "memory":
        return "Echoed Shell";
      case "pressure":
        return "Dense Shell";
      case "bloom":
        return "Branching Shell";
      case "exchange":
        return "Mirrored Shell";
      case "choir":
        return "Harmonic Shell";
      case "confluence":
        return "Braided Shell";
      case "nourishment":
      default:
        return "Stable Shell";
    }
  }

  buildPressureLook(dangerActive, instability) {
    if (dangerActive) return "Danger Pressure";
    if (instability >= 45) return "Instability Pressure";
    return "Calm Exterior";
  }

  buildStabilizerLook(playerCoreState, thresholdAligned) {
    if (thresholdAligned) return "Threshold Aligned";
    return playerCoreState.activeStabilizers?.[0]
      ? this.labelize(playerCoreState.activeStabilizers[0])
      : "Grounded";
  }

  buildExpressionLabel(dominantFamily, instability, dangerActive, thresholdAligned) {
    if (dangerActive) return "Pressured and alert";
    if (thresholdAligned) return "Calibrated for crossing";
    if (instability >= 60) return "Strained and unstable";

    switch (dominantFamily) {
      case "signal":
        return "Attuned and conductive";
      case "memory":
        return "Reflective and echoing";
      case "pressure":
        return "Dense and force-held";
      case "bloom":
        return "Growing and responsive";
      case "exchange":
        return "Mirrored and shifting";
      case "choir":
        return "Layered and collective";
      case "confluence":
        return "Braided and integrating";
      case "nourishment":
      default:
        return "Calm and forming";
    }
  }

  labelize(text) {
    return String(text || "")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (m) => m.toUpperCase());
  }

  getSummary() {
    return { ...this.state };
  }
}
