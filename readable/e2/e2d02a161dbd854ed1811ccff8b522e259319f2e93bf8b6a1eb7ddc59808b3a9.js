export class OrbiterAffinitySystem {
  constructor() {
    this.state = {
      activeLine: "Guide",
      emphasis: "Guide",
      affinityLabel: "Early guidance and protection",
      knownLines: []
    };
  }

  update({ currentRegionContext = {}, playerCoreState = {}, discoveryState = null } = {}) {
    const regionLine = currentRegionContext.orbiterLine || "Guide";
    const dominantProfile = playerCoreState.dominantProfile || "nourishment";
    const discovered = discoveryState?.orbiters || {};

    this.state = {
      activeLine: regionLine,
      emphasis: this.buildEmphasis(regionLine, dominantProfile),
      affinityLabel: this.buildAffinityLabel(regionLine),
      knownLines: this.buildKnownLines(regionLine, discovered)
    };
  }

  buildEmphasis(regionLine, dominantProfile) {
    if (regionLine === "Guide" && dominantProfile === "signal") return "Guide / Signal Attunement";
    if (regionLine === "Witness / Grave Listener" && dominantProfile === "memory") return "Witness / Memory Attunement";
    if (regionLine === "Pulse-Tender" && dominantProfile === "signal") return "Pulse-Tender / Signal Attunement";
    return regionLine || "None";
  }

  buildAffinityLabel(regionLine) {
    switch (regionLine) {
      case "Guide":
        return "Early guidance and protection";
      case "Guide + hinted lines":
        return "Primary guidance with hinted future lines";
      case "Pulse-Tender":
        return "Rhythm, charge, and conductive support";
      case "Burrower / Silt Reader":
        return "Compression, appetite, and density reading";
      case "Witness / Grave Listener":
        return "Memory, remains, and unfinished becoming";
      case "Threshold Keepers":
        return "Ceremony, passage, and crossing discipline";
      case "Open Field Lines":
        return "Broader ecology and distant association";
      default:
        return "No active orbiter line";
    }
  }

  buildKnownLines(activeLine, discovered) {
    const base = [
      { name: "Guide", role: "Early guidance and protection" },
      { name: "Pulse-Tender", role: "Rhythm, charge, and conductive support" },
      { name: "Burrower / Silt Reader", role: "Compression, appetite, and density reading" },
      { name: "Witness / Grave Listener", role: "Memory, remains, and unfinished becoming" },
      { name: "Threshold Keepers", role: "Ceremony, passage, and crossing discipline" },
      { name: "Open Field Lines", role: "Broader ecology and distant association" }
    ];

    return base
      .map((line) => ({
        ...line,
        status: discovered[line.name] || (line.name === activeLine ? "active" : "hidden")
      }))
      .filter((line) => line.status !== "hidden");
  }

  getSummary() {
    return {
      ...this.state,
      knownLines: [...this.state.knownLines]
    };
  }
}
