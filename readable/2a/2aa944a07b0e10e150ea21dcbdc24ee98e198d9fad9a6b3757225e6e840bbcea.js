export class DiscoveryStateSystem {
  constructor() {
    this.state = {
      currentRegion: {
        specId: "REG-A1-SURFACE_WAKE",
        state: "interacted"
      },
      orbiters: {},
      relics: {},
      crafting: {},
      branchesUnlocked: false
    };
  }

  updateCurrentRegion(currentRegionContext = {}, overrides = {}) {
    const regionSpecId = currentRegionContext.regionSpecId || "REG-UNKNOWN";
    const regionState = overrides?.discovery?.currentRegionState || this.resolveRegionDiscovery(regionSpecId);

    this.state.currentRegion = {
      specId: regionSpecId,
      state: regionState
    };

    this.state.branchesUnlocked = this.resolveBranchesUnlocked(regionSpecId);
    this.state.orbiters = this.resolveOrbiterStates(currentRegionContext);
    this.state.relics = this.resolveRelicStates(currentRegionContext);
    this.state.crafting = this.resolveCraftingStates(currentRegionContext);
  }

  resolveRegionDiscovery(regionSpecId) {
    switch (regionSpecId) {
      case "REG-A1-SURFACE_WAKE":
      case "REG-A1-GUIDE_THRESHOLD":
      case "REG-A1-VASCULAR_ROUTE":
      case "REG-A1-SILT_BURROWS":
      case "REG-A1-GRAVEYARD":
        return "interacted";

      case "REG-A1-HUB_CHAMBER":
      case "REG-A1-COMB_THRESHOLD":
      case "REG-A2-ARRIVAL_SHELF":
      case "REG-A2-SIGNAL_PLAINS":
      case "REG-A2-GATHERING_GROUNDS":
      case "REG-A2-MEMBRANE_RIDGES":
      case "REG-A3-INVERTED_SHELF":
      case "REG-A3-B_STRAND_THRESHOLD":
      case "REG-A3-INORGANIC_OCEAN":
      case "REG-A3-SEED_EXCHANGE":
      case "REG-A4-TWIN_STRAND_CONFLUENCE":
      case "REG-A4-OCTAVE_LATTICE":
      case "REG-A4-CORE_CHOIR_FIELDS":
      case "REG-A4-BEYOND_SHELL":
      case "REG-A4-GREAT_HOST_INTERIOR":
        return "understood";

      case "REG-A1-APERTURE_FIELDS":
      case "REG-A2-HELIX_VISTA":
      case "REG-A3-MIRRORED_APERTURE":
      case "REG-A3-OCTAVE_SPINE":
      case "REG-A4-FINAL_INTEGRATION_ROUTE":
        return "seen";

      default:
        return "hinted";
    }
  }

  resolveBranchesUnlocked(regionSpecId) {
    return [
      "REG-A1-HUB_CHAMBER",
      "REG-A1-VASCULAR_ROUTE",
      "REG-A1-SILT_BURROWS",
      "REG-A1-GRAVEYARD",
      "REG-A1-COMB_THRESHOLD",
      "REG-A1-APERTURE_FIELDS",
      "REG-A2-ARRIVAL_SHELF",
      "REG-A2-SIGNAL_PLAINS",
      "REG-A2-GATHERING_GROUNDS",
      "REG-A2-MEMBRANE_RIDGES",
      "REG-A2-HELIX_VISTA",
      "REG-A3-INVERTED_SHELF",
      "REG-A3-B_STRAND_THRESHOLD",
      "REG-A3-INORGANIC_OCEAN",
      "REG-A3-SEED_EXCHANGE",
      "REG-A3-MIRRORED_APERTURE",
      "REG-A3-OCTAVE_SPINE",
      "REG-A4-TWIN_STRAND_CONFLUENCE",
      "REG-A4-OCTAVE_LATTICE",
      "REG-A4-CORE_CHOIR_FIELDS",
      "REG-A4-BEYOND_SHELL",
      "REG-A4-GREAT_HOST_INTERIOR",
      "REG-A4-FINAL_INTEGRATION_ROUTE"
    ].includes(regionSpecId);
  }

  resolveOrbiterStates(currentRegionContext) {
    const active = currentRegionContext.orbiterLine || "Guide";

    const map = {
      "Guide": "known",
      "Pulse-Tender": "hinted",
      "Burrower / Silt Reader": "hinted",
      "Witness / Grave Listener": "hinted",
      "Threshold Keepers": "hinted",
      "Open Field Lines": "hidden",
      "Boundary Readers": "hidden",
      "Helix Witness": "hidden",
      "Inversion Witness": "hidden",
      "String Shepherds": "hidden",
      "Seed Wardens": "hidden",
      "Mirror Readers": "hidden",
      "Octave Witness": "hidden",
      "Confluence Guides": "hidden",
      "Lattice Readers": "hidden",
      "Choir Keepers": "hidden",
      "Shell Witnesses": "hidden",
      "Host Tenders": "hidden",
      "Integration Witness": "hidden"
    };

    if (this.state.branchesUnlocked) {
      map["Pulse-Tender"] = "hinted";
      map["Burrower / Silt Reader"] = "hinted";
      map["Witness / Grave Listener"] = "hinted";
      map["Open Field Lines"] = "hinted";
    }

    if (currentRegionContext.actBand === "A2") {
      map["Open Field Lines"] = "known";
      map["Boundary Readers"] = currentRegionContext.regionSpecId === "REG-A2-MEMBRANE_RIDGES" ? "active" : "hinted";
      map["Helix Witness"] = currentRegionContext.regionSpecId === "REG-A2-HELIX_VISTA" ? "active" : "hinted";
    }

    if (currentRegionContext.actBand === "A3") {
      map["Inversion Witness"] = currentRegionContext.regionSpecId === "REG-A3-INVERTED_SHELF" ? "active" : "known";
      map["String Shepherds"] = currentRegionContext.regionSpecId === "REG-A3-INORGANIC_OCEAN" ? "active" : "hinted";
      map["Seed Wardens"] = currentRegionContext.regionSpecId === "REG-A3-SEED_EXCHANGE" ? "active" : "hinted";
      map["Mirror Readers"] = currentRegionContext.regionSpecId === "REG-A3-MIRRORED_APERTURE" ? "active" : "hinted";
      map["Octave Witness"] = currentRegionContext.regionSpecId === "REG-A3-OCTAVE_SPINE" ? "active" : "hinted";
    }

    if (currentRegionContext.actBand === "A4") {
      map["Confluence Guides"] = currentRegionContext.regionSpecId === "REG-A4-TWIN_STRAND_CONFLUENCE" ? "active" : "known";
      map["Lattice Readers"] = currentRegionContext.regionSpecId === "REG-A4-OCTAVE_LATTICE" ? "active" : "hinted";
      map["Choir Keepers"] = currentRegionContext.regionSpecId === "REG-A4-CORE_CHOIR_FIELDS" ? "active" : "hinted";
      map["Shell Witnesses"] = currentRegionContext.regionSpecId === "REG-A4-BEYOND_SHELL" ? "active" : "hinted";
      map["Host Tenders"] = currentRegionContext.regionSpecId === "REG-A4-GREAT_HOST_INTERIOR" ? "active" : "hinted";
      map["Integration Witness"] = currentRegionContext.regionSpecId === "REG-A4-FINAL_INTEGRATION_ROUTE" ? "active" : "hinted";
    }

    if (active === "Guide + hinted lines") {
      map["Guide"] = "active";
    } else if (active && map[active] !== undefined) {
      map[active] = "active";
      if (active !== "Guide") map["Guide"] = "known";
    }

    if (currentRegionContext.regionSpecId === "REG-A1-COMB_THRESHOLD" || currentRegionContext.regionSpecId === "REG-A3-B_STRAND_THRESHOLD") {
      map["Threshold Keepers"] = "active";
    }

    return map;
  }

  resolveRelicStates(currentRegionContext) {
    const active = currentRegionContext.relicTrace || "Pulse Shard";

    const map = {
      "Pulse Shard": "known",
      "Threshold Scar": "hinted",
      "First Meaningful Fragment": "hidden",
      "Signal Fragment": "hidden",
      "Pressure Fossil": "hidden",
      "Remains Relic": "hidden",
      "Threshold Key": "hidden",
      "Field Residue": "hidden",
      "Gathered Trace": "hidden",
      "Membrane Sheath": "hidden",
      "Vista Fragment": "hidden",
      "Inverted Residue": "hidden",
      "Inversion Key": "hidden",
      "Ocean Filament": "hidden",
      "Exchange Seed": "hidden",
      "Aperture Echo": "hidden",
      "Spine Segment": "hidden",
      "Braided Trace": "hidden",
      "Lattice Node": "hidden",
      "Choir Fragment": "hidden",
      "Shell Memory": "hidden",
      "Interior Mark": "hidden",
      "Integration Seed": "hidden"
    };

    if (this.state.branchesUnlocked) {
      map["First Meaningful Fragment"] = "known";
      map["Signal Fragment"] = "hinted";
      map["Pressure Fossil"] = "hinted";
      map["Remains Relic"] = "hinted";
      map["Field Residue"] = "hinted";
    }

    if (currentRegionContext.regionSpecId === "REG-A1-GUIDE_THRESHOLD") map["Threshold Scar"] = "known";
    if (currentRegionContext.regionSpecId === "REG-A1-COMB_THRESHOLD") map["Threshold Key"] = "hinted";
    if (currentRegionContext.regionSpecId === "REG-A2-GATHERING_GROUNDS") map["Gathered Trace"] = "active";
    if (currentRegionContext.regionSpecId === "REG-A2-MEMBRANE_RIDGES") map["Membrane Sheath"] = "active";
    if (currentRegionContext.regionSpecId === "REG-A2-HELIX_VISTA") map["Vista Fragment"] = "active";

    if (currentRegionContext.actBand === "A3") {
      map["Inverted Residue"] = currentRegionContext.regionSpecId === "REG-A3-INVERTED_SHELF" ? "active" : "hinted";
      map["Inversion Key"] = currentRegionContext.regionSpecId === "REG-A3-B_STRAND_THRESHOLD" ? "active" : "hinted";
      map["Ocean Filament"] = currentRegionContext.regionSpecId === "REG-A3-INORGANIC_OCEAN" ? "active" : "hinted";
      map["Exchange Seed"] = currentRegionContext.regionSpecId === "REG-A3-SEED_EXCHANGE" ? "active" : "hinted";
      map["Aperture Echo"] = currentRegionContext.regionSpecId === "REG-A3-MIRRORED_APERTURE" ? "active" : "hinted";
      map["Spine Segment"] = currentRegionContext.regionSpecId === "REG-A3-OCTAVE_SPINE" ? "active" : "hinted";
    }

    if (currentRegionContext.actBand === "A4") {
      map["Braided Trace"] = currentRegionContext.regionSpecId === "REG-A4-TWIN_STRAND_CONFLUENCE" ? "active" : "hinted";
      map["Lattice Node"] = currentRegionContext.regionSpecId === "REG-A4-OCTAVE_LATTICE" ? "active" : "hinted";
      map["Choir Fragment"] = currentRegionContext.regionSpecId === "REG-A4-CORE_CHOIR_FIELDS" ? "active" : "hinted";
      map["Shell Memory"] = currentRegionContext.regionSpecId === "REG-A4-BEYOND_SHELL" ? "active" : "hinted";
      map["Interior Mark"] = currentRegionContext.regionSpecId === "REG-A4-GREAT_HOST_INTERIOR" ? "active" : "hinted";
      map["Integration Seed"] = currentRegionContext.regionSpecId === "REG-A4-FINAL_INTEGRATION_ROUTE" ? "active" : "hinted";
    }

    if (map[active] !== undefined) map[active] = "active";
    return map;
  }

  resolveCraftingStates(currentRegionContext) {
    const active = currentRegionContext.craftingAssociation || "Matter-State";

    const map = {
      "Matter-State": "known",
      "Signal / Resonance": "hinted",
      "Memory / Relic": "hidden",
      "Seed / Hybrid": "hidden",
      "Threshold": "hinted",
      "Confluence / Synthesis": "hidden"
    };

    if (this.state.branchesUnlocked) {
      map["Signal / Resonance"] = "known";
      map["Memory / Relic"] = "hinted";
      map["Seed / Hybrid"] = "hinted";
    }

    if (
      currentRegionContext.regionSpecId === "REG-A1-COMB_THRESHOLD" ||
      currentRegionContext.regionSpecId === "REG-A2-MEMBRANE_RIDGES" ||
      currentRegionContext.regionSpecId === "REG-A3-B_STRAND_THRESHOLD"
    ) {
      map["Threshold"] = "active";
    }

    if (
      currentRegionContext.regionSpecId === "REG-A2-HELIX_VISTA" ||
      currentRegionContext.regionSpecId === "REG-A3-INORGANIC_OCEAN" ||
      currentRegionContext.regionSpecId === "REG-A3-OCTAVE_SPINE" ||
      currentRegionContext.actBand === "A4"
    ) {
      map["Confluence / Synthesis"] = "active";
    }

    if (map[active] !== undefined) map[active] = "active";
    return map;
  }

  getSummary() {
    return {
      currentRegion: { ...this.state.currentRegion },
      orbiters: { ...this.state.orbiters },
      relics: { ...this.state.relics },
      crafting: { ...this.state.crafting },
      branchesUnlocked: this.state.branchesUnlocked
    };
  }
}