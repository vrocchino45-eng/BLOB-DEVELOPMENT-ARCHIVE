export class RelicTraceSystem {
  constructor() {
    this.state = {
      traceName: "Pulse Shard",
      relicFamily: "Residue Shard",
      stageLabel: "Trace",
      description: "A first fragment of meaning is beginning to form.",
      knownTraces: []
    };
  }

  update({ currentRegionContext = {}, playerCoreState = {}, discoveryState = null } = {}) {
    const trace = currentRegionContext.relicTrace || "Pulse Shard";
    const instability = playerCoreState.instability ?? 0;
    const discovered = discoveryState?.relics || {};

    this.state = {
      traceName: trace,
      relicFamily: this.buildFamily(trace),
      stageLabel: this.buildStageLabel(instability),
      description: this.buildDescription(trace),
      knownTraces: this.buildKnownTraces(trace, instability, discovered)
    };
  }

  buildFamily(trace) {
    switch (trace) {
      case "Pulse Shard":
        return "Residue Shard";
      case "Threshold Scar":
      case "Threshold Key":
        return "Threshold Key";
      case "First Meaningful Fragment":
        return "Meaning Fragment";
      case "Signal Fragment":
        return "Signal Node";
      case "Pressure Fossil":
        return "Pressure Fossil";
      case "Remains Relic":
        return "Remains Relic";
      case "Field Residue":
        return "Field Residue";
      default:
        return "Unknown Trace";
    }
  }

  buildStageLabel(instability) {
    if (instability >= 60) return "Unstable Trace";
    if (instability >= 30) return "Active Trace";
    return "Trace";
  }

  buildDescription(trace) {
    switch (trace) {
      case "Pulse Shard":
        return "An early conductive fragment tied to awakening.";
      case "Threshold Scar":
        return "A mark of passage and boundary logic.";
      case "First Meaningful Fragment":
        return "The first fragment that feels interpretive, not merely functional.";
      case "Signal Fragment":
        return "A conductive relic trace tied to rhythm and transmission.";
      case "Pressure Fossil":
        return "A dense remains-form that remembers compression.";
      case "Remains Relic":
        return "A trace shaped by memory, remains, and unfinished becoming.";
      case "Threshold Key":
        return "A formalized passage trace tied to alignment and proof.";
      case "Field Residue":
        return "A lighter ecological trace left by opening into the field.";
      default:
        return "A relic trace is present but not yet fully interpreted.";
    }
  }

  buildKnownTraces(activeTrace, instability, discovered) {
    const base = [
      { name: "Pulse Shard", family: "Residue Shard" },
      { name: "Threshold Scar", family: "Threshold Key" },
      { name: "First Meaningful Fragment", family: "Meaning Fragment" },
      { name: "Signal Fragment", family: "Signal Node" },
      { name: "Pressure Fossil", family: "Pressure Fossil" },
      { name: "Remains Relic", family: "Remains Relic" },
      { name: "Threshold Key", family: "Threshold Key" },
      { name: "Field Residue", family: "Field Residue" }
    ];

    return base
      .map((trace) => ({
        ...trace,
        status:
          trace.name === activeTrace
            ? (instability >= 30 ? "active" : "current")
            : (discovered[trace.name] || "hidden")
      }))
      .filter((trace) => trace.status !== "hidden");
  }

  getSummary() {
    return {
      ...this.state,
      knownTraces: [...this.state.knownTraces]
    };
  }
}
