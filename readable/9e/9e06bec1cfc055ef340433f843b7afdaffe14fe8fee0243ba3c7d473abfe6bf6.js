export class LoadoutSystem {
  constructor() {
    this.state = {
      activeAbilities: [
        { id: "move", label: "Move", ready: true },
        { id: "pulse", label: "Pulse", ready: true }
      ],
      passiveModifiers: [],
      currentStance: "Awakening Posture",
      modeBias: "Nourishment Bias",
      orbiterEmphasis: "None",
      relicPairings: "None"
    };
  }

  update({ playerCoreState = {}, absorptionState = {} } = {}) {
    const dominantFamily = absorptionState.dominantFamily || playerCoreState.dominantProfile || "nourishment";

    const activeAbilities = [
      { id: "move", label: "Move", ready: true },
      { id: "pulse", label: "Pulse", ready: true }
    ];

    if ((absorptionState.signal?.absorbed ?? 0) >= 18 || dominantFamily === "signal") {
      activeAbilities.push({ id: "resonance", label: "Resonance", ready: true });
    }

    if (playerCoreState.flags?.thresholdAligned) {
      activeAbilities.push({ id: "threshold", label: "Threshold", ready: true });
    }

    const passiveModifiers = [];
    if (playerCoreState.flags?.thresholdAligned) passiveModifiers.push("Threshold Aligned");
    if (playerCoreState.flags?.dangerActive) passiveModifiers.push("Danger Pressure");
    if ((playerCoreState.instability ?? 0) >= 45) passiveModifiers.push("Instability Rising");

    this.state = {
      activeAbilities,
      passiveModifiers,
      currentStance: this.buildStance(playerCoreState),
      modeBias: this.buildModeBias(dominantFamily),
      orbiterEmphasis: "Reserved",
      relicPairings: "Reserved"
    };
  }

  buildStance(playerCoreState) {
    if (playerCoreState.flags?.dangerActive) return "Pressured Posture";
    if (playerCoreState.flags?.thresholdAligned) return "Threshold Posture";
    return "Awakening Posture";
  }

  buildModeBias(dominantFamily) {
    switch (dominantFamily) {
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

  getSummary() {
    return {
      ...this.state,
      activeAbilities: [...this.state.activeAbilities],
      passiveModifiers: [...this.state.passiveModifiers]
    };
  }
}
