export class CraftingTraceSystem {
  constructor() {
    this.state = {
      currentFamily: "Matter-State",
      stageLabel: "Early Trace",
      description: "Matter and state are beginning to register as part of becoming.",
      knownFamilies: []
    };
  }

  update({ currentRegionContext = {}, playerCoreState = {}, discoveryState = null } = {}) {
    const family = currentRegionContext.craftingAssociation || "Matter-State";
    const instability = playerCoreState.instability ?? 0;
    const discovered = discoveryState?.crafting || {};

    this.state = {
      currentFamily: family,
      stageLabel: this.buildStageLabel(family, instability),
      description: this.buildDescription(family),
      knownFamilies: this.buildKnownFamilies(family, discovered)
    };
  }

  buildStageLabel(family, instability) {
    if (instability >= 60) return "Unstable Craft";
    if (family === "Threshold") return "Threshold Craft";
    if (family === "Signal / Resonance") return "Resonance Trace";
    if (family === "Memory / Relic") return "Interpretive Trace";
    if (family === "Seed / Hybrid") return "Hybrid Trace";
    if (family === "Confluence / Synthesis") return "Synthesis Trace";
    return "Early Trace";
  }

  buildDescription(family) {
    switch (family) {
      case "Matter-State":
        return "Matter, density, and transformation are beginning to behave like usable logic.";
      case "Signal / Resonance":
        return "Rhythm, conduction, and attunement are becoming actionable.";
      case "Memory / Relic":
        return "Interpretation and remains are beginning to function as material for change.";
      case "Seed / Hybrid":
        return "Growth, cross-seeding, and hybrid emergence are entering the system.";
      case "Threshold":
        return "Passage, calibration, and proof are shaping what can be made and used.";
      case "Confluence / Synthesis":
        return "Multiple systems are moving toward integration and layered recombination.";
      default:
        return "A crafting family is present but not yet clearly interpreted.";
    }
  }

  buildKnownFamilies(activeFamily, discovered) {
    const base = [
      { name: "Matter-State", role: "State, density, and transformation" },
      { name: "Signal / Resonance", role: "Rhythm, attunement, and conduction" },
      { name: "Memory / Relic", role: "Interpretation, remains, and recovered meaning" },
      { name: "Seed / Hybrid", role: "Growth, emergence, and hybridization" },
      { name: "Threshold", role: "Passage, alignment, and crossing logic" },
      { name: "Confluence / Synthesis", role: "Integration, recombination, and layered truth" }
    ];

    return base
      .map((item) => ({
        ...item,
        status: item.name === activeFamily ? "active" : (discovered[item.name] || "hidden")
      }))
      .filter((item) => item.status !== "hidden");
  }

  getSummary() {
    return {
      ...this.state,
      knownFamilies: [...this.state.knownFamilies]
    };
  }
}