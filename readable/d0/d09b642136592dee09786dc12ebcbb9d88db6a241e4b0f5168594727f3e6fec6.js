export class CurrentRegionContext {
  constructor() {
    this.state = {
      regionSpecId: "REG-A1-SURFACE_WAKE",
      displayName: "Tutorial Surface",
      actBand: "A1",
      strand: "A",
      routeIdentity: "awakening_chamber",
      localLawCue: "Containment and nourishment flow.",
      thresholdReady: false,
      interactionReady: false,
      linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",

      previousRegionName: null,
      previousRegionSpecId: null,
      nextRegionName: "Guide Threshold",
      nextRegionSpecId: "REG-A1-GUIDE_THRESHOLD",

      pathLabel: "Awakening Path",
      pathMode: "linear",
      branchOptions: [],

      routeOriginName: null,
      routeOriginSpecId: null,
      routeDestinationName: null,
      routeDestinationSpecId: null,
      selectedBranchKey: null,

      orbiterLine: "Guide",
      relicTrace: "Pulse Shard",
      craftingAssociation: "Matter-State",

      lastEnteredAt: 0
    };
  }

  update({ game, overrides = {} } = {}) {
    const currentName =
      game?.stateManager?.current?.constructor?.name ||
      "UnknownState";

    const flags = overrides.flags || {};
    const next = this.buildFromStateName(currentName);

    this.state = {
      ...this.state,
      ...next,
      thresholdReady: flags.thresholdReady ?? next.thresholdReady ?? false,
      interactionReady: flags.interactionReady ?? next.interactionReady ?? false,
      lastEnteredAt: Date.now()
    };
  }

  buildFromStateName(stateName) {
    switch (stateName) {
      case "TutorialSurfaceState":
        return {
          regionSpecId: "REG-A1-SURFACE_WAKE",
          displayName: "Tutorial Surface",
          actBand: "A1",
          strand: "A",
          routeIdentity: "awakening_chamber",
          localLawCue: "Containment and nourishment flow.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: null,
          previousRegionSpecId: null,
          nextRegionName: "Guide Threshold",
          nextRegionSpecId: "REG-A1-GUIDE_THRESHOLD",
          pathLabel: "Awakening Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Guide",
          relicTrace: "Pulse Shard",
          craftingAssociation: "Matter-State",
          thresholdReady: false,
          interactionReady: true
        };

      case "GuideThresholdTransitionState":
      case "GuideThresholdState":
        return {
          regionSpecId: "REG-A1-GUIDE_THRESHOLD",
          displayName: "Guide Threshold",
          actBand: "A1",
          strand: "A",
          routeIdentity: "threshold_passage",
          localLawCue: "Directed passage and threshold pressure.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Tutorial Surface",
          previousRegionSpecId: "REG-A1-SURFACE_WAKE",
          nextRegionName: "Hub Chamber",
          nextRegionSpecId: "REG-A1-HUB_CHAMBER",
          pathLabel: "Awakening Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Guide",
          relicTrace: "Threshold Scar",
          craftingAssociation: "Threshold",
          thresholdReady: true,
          interactionReady: true
        };

      case "HubTransitionState":
      case "HubChamberState":
        return {
          regionSpecId: "REG-A1-HUB_CHAMBER",
          displayName: "Hub Chamber",
          actBand: "A1",
          strand: "A",
          routeIdentity: "hub_space",
          localLawCue: "Topology, choice, and branching structure.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Guide Threshold",
          previousRegionSpecId: "REG-A1-GUIDE_THRESHOLD",
          nextRegionName: null,
          nextRegionSpecId: null,
          pathLabel: "First Route Band",
          pathMode: "branch",
          branchOptions: [
            { key: "vascular", name: "Vascular Route", specId: "REG-A1-VASCULAR_ROUTE", role: "Rhythm, charge, and conductive flow." },
            { key: "silt", name: "Silt Burrows", specId: "REG-A1-SILT_BURROWS", role: "Compression, appetite, and dense movement." },
            { key: "graveyard", name: "Graveyard Route", specId: "REG-A1-GRAVEYARD", role: "Memory, remains, and unfinished becoming." }
          ],
          routeOriginName: "Hub Chamber",
          routeOriginSpecId: "REG-A1-HUB_CHAMBER",
          routeDestinationName: "Comb Threshold",
          routeDestinationSpecId: "REG-A1-COMB_THRESHOLD",
          selectedBranchKey: null,
          orbiterLine: "Guide + hinted lines",
          relicTrace: "First Meaningful Fragment",
          craftingAssociation: "Signal / Resonance",
          thresholdReady: false,
          interactionReady: true
        };

      case "VascularRouteState":
        return {
          regionSpecId: "REG-A1-VASCULAR_ROUTE",
          displayName: "Vascular Route",
          actBand: "A1",
          strand: "A",
          routeIdentity: "route_vascular",
          localLawCue: "Rhythm, charge, and conductive flow.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Hub Chamber",
          previousRegionSpecId: "REG-A1-HUB_CHAMBER",
          nextRegionName: "Comb Threshold",
          nextRegionSpecId: "REG-A1-COMB_THRESHOLD",
          pathLabel: "Act 1 Route Path",
          pathMode: "route",
          branchOptions: [],
          routeOriginName: "Hub Chamber",
          routeOriginSpecId: "REG-A1-HUB_CHAMBER",
          routeDestinationName: "Comb Threshold",
          routeDestinationSpecId: "REG-A1-COMB_THRESHOLD",
          selectedBranchKey: "vascular",
          orbiterLine: "Pulse-Tender",
          relicTrace: "Signal Fragment",
          craftingAssociation: "Signal / Resonance",
          thresholdReady: false,
          interactionReady: true
        };

      case "SiltBurrowsState":
        return {
          regionSpecId: "REG-A1-SILT_BURROWS",
          displayName: "Silt Burrows",
          actBand: "A1",
          strand: "A",
          routeIdentity: "route_silt",
          localLawCue: "Compression, appetite, and dense movement.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Hub Chamber",
          previousRegionSpecId: "REG-A1-HUB_CHAMBER",
          nextRegionName: "Comb Threshold",
          nextRegionSpecId: "REG-A1-COMB_THRESHOLD",
          pathLabel: "Act 1 Route Path",
          pathMode: "route",
          branchOptions: [],
          routeOriginName: "Hub Chamber",
          routeOriginSpecId: "REG-A1-HUB_CHAMBER",
          routeDestinationName: "Comb Threshold",
          routeDestinationSpecId: "REG-A1-COMB_THRESHOLD",
          selectedBranchKey: "silt",
          orbiterLine: "Burrower / Silt Reader",
          relicTrace: "Pressure Fossil",
          craftingAssociation: "Matter-State",
          thresholdReady: false,
          interactionReady: true
        };

      case "GraveyardRouteState":
        return {
          regionSpecId: "REG-A1-GRAVEYARD",
          displayName: "Graveyard Route",
          actBand: "A1",
          strand: "A",
          routeIdentity: "route_graveyard",
          localLawCue: "Memory, remains, and unfinished becoming.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Hub Chamber",
          previousRegionSpecId: "REG-A1-HUB_CHAMBER",
          nextRegionName: "Comb Threshold",
          nextRegionSpecId: "REG-A1-COMB_THRESHOLD",
          pathLabel: "Act 1 Route Path",
          pathMode: "route",
          branchOptions: [],
          routeOriginName: "Hub Chamber",
          routeOriginSpecId: "REG-A1-HUB_CHAMBER",
          routeDestinationName: "Comb Threshold",
          routeDestinationSpecId: "REG-A1-COMB_THRESHOLD",
          selectedBranchKey: "graveyard",
          orbiterLine: "Witness / Grave Listener",
          relicTrace: "Remains Relic",
          craftingAssociation: "Memory / Relic",
          thresholdReady: false,
          interactionReady: true
        };

      case "CombThresholdState":
        return {
          regionSpecId: "REG-A1-COMB_THRESHOLD",
          displayName: "Comb Threshold",
          actBand: "A1",
          strand: "A",
          routeIdentity: "threshold_passage",
          localLawCue: "Ceremony, proof, and aligned crossing.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Act 1 Route Band",
          previousRegionSpecId: "REG-A1-FIRST_ROUTE_BAND",
          nextRegionName: "Aperture Fields",
          nextRegionSpecId: "REG-A1-APERTURE_FIELDS",
          pathLabel: "Threshold Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: "Act 1 Route Band",
          routeOriginSpecId: "REG-A1-FIRST_ROUTE_BAND",
          routeDestinationName: "Aperture Fields",
          routeDestinationSpecId: "REG-A1-APERTURE_FIELDS",
          selectedBranchKey: null,
          orbiterLine: "Threshold Keepers",
          relicTrace: "Threshold Key",
          craftingAssociation: "Threshold",
          thresholdReady: true,
          interactionReady: true
        };

      case "ApertureFieldsState":
        return {
          regionSpecId: "REG-A1-APERTURE_FIELDS",
          displayName: "Aperture Fields",
          actBand: "A1",
          strand: "A",
          routeIdentity: "field_opening",
          localLawCue: "First field opening and ecological expansion.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Comb Threshold",
          previousRegionSpecId: "REG-A1-COMB_THRESHOLD",
          nextRegionName: "Arrival Shelf",
          nextRegionSpecId: "REG-A2-ARRIVAL_SHELF",
          pathLabel: "Field Opening Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Open Field Lines",
          relicTrace: "Field Residue",
          craftingAssociation: "Seed / Hybrid",
          thresholdReady: false,
          interactionReady: true
        };

      case "ArrivalShelfFieldsState":
        return {
          regionSpecId: "REG-A2-ARRIVAL_SHELF",
          displayName: "Arrival Shelf",
          actBand: "A2",
          strand: "A",
          routeIdentity: "arrival_shelf",
          localLawCue: "Field entry, widened scale, and exposed orientation.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Aperture Fields",
          previousRegionSpecId: "REG-A1-APERTURE_FIELDS",
          nextRegionName: "Signal Plains",
          nextRegionSpecId: "REG-A2-SIGNAL_PLAINS",
          pathLabel: "Act 2 Entry Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Open Field Lines",
          relicTrace: "Field Residue",
          craftingAssociation: "Seed / Hybrid",
          thresholdReady: false,
          interactionReady: true
        };

      case "SignalPlainsState":
        return {
          regionSpecId: "REG-A2-SIGNAL_PLAINS",
          displayName: "Signal Plains",
          actBand: "A2",
          strand: "A",
          routeIdentity: "signal_field",
          localLawCue: "Conductive ecology, resonance drift, and field response.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Arrival Shelf",
          previousRegionSpecId: "REG-A2-ARRIVAL_SHELF",
          nextRegionName: "Gathering Grounds",
          nextRegionSpecId: "REG-A2-GATHERING_GROUNDS",
          pathLabel: "Act 2 Field Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Pulse-Tender",
          relicTrace: "Signal Fragment",
          craftingAssociation: "Signal / Resonance",
          thresholdReady: false,
          interactionReady: true
        };

      case "GatheringGroundsState":
        return {
          regionSpecId: "REG-A2-GATHERING_GROUNDS",
          displayName: "Gathering Grounds",
          actBand: "A2",
          strand: "A",
          routeIdentity: "gathering_field",
          localLawCue: "Collection, sorting, and ecological accumulation.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Signal Plains",
          previousRegionSpecId: "REG-A2-SIGNAL_PLAINS",
          nextRegionName: "Membrane Ridges",
          nextRegionSpecId: "REG-A2-MEMBRANE_RIDGES",
          pathLabel: "Act 2 Field Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Open Field Lines",
          relicTrace: "Gathered Trace",
          craftingAssociation: "Matter-State",
          thresholdReady: false,
          interactionReady: true
        };

      case "MembraneRidgesState":
        return {
          regionSpecId: "REG-A2-MEMBRANE_RIDGES",
          displayName: "Membrane Ridges",
          actBand: "A2",
          strand: "A",
          routeIdentity: "membrane_boundary",
          localLawCue: "Boundary tension, sheath logic, and membrane discipline.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Gathering Grounds",
          previousRegionSpecId: "REG-A2-GATHERING_GROUNDS",
          nextRegionName: "Helix Vista",
          nextRegionSpecId: "REG-A2-HELIX_VISTA",
          pathLabel: "Act 2 Ridge Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Boundary Readers",
          relicTrace: "Membrane Sheath",
          craftingAssociation: "Threshold",
          thresholdReady: false,
          interactionReady: true
        };

      case "HelixVistaState":
        return {
          regionSpecId: "REG-A2-HELIX_VISTA",
          displayName: "Helix Vista",
          actBand: "A2",
          strand: "A",
          routeIdentity: "vista_spiral",
          localLawCue: "Large-scale patterning, elevation, and emerging total view.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Membrane Ridges",
          previousRegionSpecId: "REG-A2-MEMBRANE_RIDGES",
          nextRegionName: "Inverted Shelf",
          nextRegionSpecId: "REG-A3-INVERTED_SHELF",
          pathLabel: "Act 2 Vista Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Helix Witness",
          relicTrace: "Vista Fragment",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "InvertedShelfState":
        return {
          regionSpecId: "REG-A3-INVERTED_SHELF",
          displayName: "Inverted Shelf",
          actBand: "A3",
          strand: "B",
          routeIdentity: "inversion_entry",
          localLawCue: "Orientation reverses and the shelf becomes the underside of prior logic.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Helix Vista",
          previousRegionSpecId: "REG-A2-HELIX_VISTA",
          nextRegionName: "B-Strand Threshold",
          nextRegionSpecId: "REG-A3-B_STRAND_THRESHOLD",
          pathLabel: "Act 3 Inversion Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Inversion Witness",
          relicTrace: "Inverted Residue",
          craftingAssociation: "Seed / Hybrid",
          thresholdReady: false,
          interactionReady: true
        };

      case "BStrandThresholdState":
        return {
          regionSpecId: "REG-A3-B_STRAND_THRESHOLD",
          displayName: "B-Strand Threshold",
          actBand: "A3",
          strand: "B",
          routeIdentity: "threshold_inversion",
          localLawCue: "Passage now belongs to the inverted strand and must be read against former assumptions.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Inverted Shelf",
          previousRegionSpecId: "REG-A3-INVERTED_SHELF",
          nextRegionName: "Inorganic Ocean Strings",
          nextRegionSpecId: "REG-A3-INORGANIC_OCEAN",
          pathLabel: "Act 3 Threshold Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Threshold Keepers",
          relicTrace: "Inversion Key",
          craftingAssociation: "Threshold",
          thresholdReady: true,
          interactionReady: true
        };

      case "InorganicOceanStringsState":
        return {
          regionSpecId: "REG-A3-INORGANIC_OCEAN",
          displayName: "Inorganic Ocean Strings",
          actBand: "A3",
          strand: "B",
          routeIdentity: "ocean_string_field",
          localLawCue: "Cores organize as strings, labor currents, and shared transmission bodies.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "B-Strand Threshold",
          previousRegionSpecId: "REG-A3-B_STRAND_THRESHOLD",
          nextRegionName: "Seed Exchange Chamber",
          nextRegionSpecId: "REG-A3-SEED_EXCHANGE",
          pathLabel: "Act 3 Ocean Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "String Shepherds",
          relicTrace: "Ocean Filament",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "SeedExchangeChamberState":
        return {
          regionSpecId: "REG-A3-SEED_EXCHANGE",
          displayName: "Seed Exchange Chamber",
          actBand: "A3",
          strand: "B",
          routeIdentity: "seed_exchange",
          localLawCue: "Organic and inorganic seeds trade contexts, opening mirrored replay and altered becoming.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Inorganic Ocean Strings",
          previousRegionSpecId: "REG-A3-INORGANIC_OCEAN",
          nextRegionName: "Mirrored Aperture",
          nextRegionSpecId: "REG-A3-MIRRORED_APERTURE",
          pathLabel: "Act 3 Exchange Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Seed Wardens",
          relicTrace: "Exchange Seed",
          craftingAssociation: "Seed / Hybrid",
          thresholdReady: false,
          interactionReady: true
        };

      case "MirroredApertureState":
        return {
          regionSpecId: "REG-A3-MIRRORED_APERTURE",
          displayName: "Mirrored Aperture",
          actBand: "A3",
          strand: "B",
          routeIdentity: "mirrored_opening",
          localLawCue: "Openings now reflect prior fields in reversed relation and altered perspective.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Seed Exchange Chamber",
          previousRegionSpecId: "REG-A3-SEED_EXCHANGE",
          nextRegionName: "Octave Spine",
          nextRegionSpecId: "REG-A3-OCTAVE_SPINE",
          pathLabel: "Act 3 Mirror Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Mirror Readers",
          relicTrace: "Aperture Echo",
          craftingAssociation: "Memory / Relic",
          thresholdReady: false,
          interactionReady: true
        };

      case "OctaveSpineState":
        return {
          regionSpecId: "REG-A3-OCTAVE_SPINE",
          displayName: "Octave Spine",
          actBand: "A3",
          strand: "B",
          routeIdentity: "octave_ascent",
          localLawCue: "Octaves become a spine through time, space, and helix relation.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Mirrored Aperture",
          previousRegionSpecId: "REG-A3-MIRRORED_APERTURE",
          nextRegionName: "Twin Strand Confluence",
          nextRegionSpecId: "REG-A4-TWIN_STRAND_CONFLUENCE",
          pathLabel: "Act 3 Octave Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Octave Witness",
          relicTrace: "Spine Segment",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "TwinStrandConfluenceState":
        return {
          regionSpecId: "REG-A4-TWIN_STRAND_CONFLUENCE",
          displayName: "Twin Strand Confluence",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "strand_confluence",
          localLawCue: "Separated readings begin to braid into a higher-order meeting point.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Octave Spine",
          previousRegionSpecId: "REG-A3-OCTAVE_SPINE",
          nextRegionName: "Octave Lattice",
          nextRegionSpecId: "REG-A4-OCTAVE_LATTICE",
          pathLabel: "Act 4 Confluence Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Confluence Guides",
          relicTrace: "Braided Trace",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "OctaveLatticeState":
        return {
          regionSpecId: "REG-A4-OCTAVE_LATTICE",
          displayName: "Octave Lattice",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "octave_lattice",
          localLawCue: "Octaves stop being a line and become a structure the world is woven through.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Twin Strand Confluence",
          previousRegionSpecId: "REG-A4-TWIN_STRAND_CONFLUENCE",
          nextRegionName: "Core Choir Fields",
          nextRegionSpecId: "REG-A4-CORE_CHOIR_FIELDS",
          pathLabel: "Act 4 Lattice Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Lattice Readers",
          relicTrace: "Lattice Node",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "CoreChoirFieldsState":
        return {
          regionSpecId: "REG-A4-CORE_CHOIR_FIELDS",
          displayName: "Core Choir Fields",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "choir_field",
          localLawCue: "Multiple cores behave as layered voices in a shared field of patterned intention.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Octave Lattice",
          previousRegionSpecId: "REG-A4-OCTAVE_LATTICE",
          nextRegionName: "Beyond Shell",
          nextRegionSpecId: "REG-A4-BEYOND_SHELL",
          pathLabel: "Act 4 Choir Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Choir Keepers",
          relicTrace: "Choir Fragment",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "BeyondShellState":
        return {
          regionSpecId: "REG-A4-BEYOND_SHELL",
          displayName: "Beyond Shell",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "shell_transcendence",
          localLawCue: "The shell is no longer a boundary alone but a surface being read from both sides at once.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Core Choir Fields",
          previousRegionSpecId: "REG-A4-CORE_CHOIR_FIELDS",
          nextRegionName: "Great Host Interior",
          nextRegionSpecId: "REG-A4-GREAT_HOST_INTERIOR",
          pathLabel: "Act 4 Shell Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Shell Witnesses",
          relicTrace: "Shell Memory",
          craftingAssociation: "Seed / Hybrid",
          thresholdReady: false,
          interactionReady: true
        };

      case "GreatHostInteriorState":
        return {
          regionSpecId: "REG-A4-GREAT_HOST_INTERIOR",
          displayName: "Great Host Interior",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "host_interior",
          localLawCue: "The world is re-read as interior structure, inhabited relation, and distributed agency.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Beyond Shell",
          previousRegionSpecId: "REG-A4-BEYOND_SHELL",
          nextRegionName: "Final Integration Route",
          nextRegionSpecId: "REG-A4-FINAL_INTEGRATION_ROUTE",
          pathLabel: "Act 4 Host Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Host Tenders",
          relicTrace: "Interior Mark",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      case "FinalIntegrationRouteState":
        return {
          regionSpecId: "REG-A4-FINAL_INTEGRATION_ROUTE",
          displayName: "Final Integration Route",
          actBand: "A4",
          strand: "AB",
          routeIdentity: "integration_route",
          localLawCue: "Contraries become relation, and the route asks whether becoming can hold both without collapse.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: "Great Host Interior",
          previousRegionSpecId: "REG-A4-GREAT_HOST_INTERIOR",
          nextRegionName: "Beyond Authored Edge",
          nextRegionSpecId: "REG-A5-UNKNOWN",
          pathLabel: "Act 4 Integration Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Integration Witness",
          relicTrace: "Integration Seed",
          craftingAssociation: "Confluence / Synthesis",
          thresholdReady: false,
          interactionReady: true
        };

      default:
        return {
          regionSpecId: "REG-UNKNOWN",
          displayName: stateName.replace(/State$/, "") || "Unknown Region",
          actBand: "A?",
          strand: "A",
          routeIdentity: "unmapped_region",
          localLawCue: "Region mapping not yet authored.",
          linkedObjectiveSpecId: "PLY-OBJECTIVE-PRESENT",
          previousRegionName: null,
          previousRegionSpecId: null,
          nextRegionName: null,
          nextRegionSpecId: null,
          pathLabel: "Unmapped Path",
          pathMode: "linear",
          branchOptions: [],
          routeOriginName: null,
          routeOriginSpecId: null,
          routeDestinationName: null,
          routeDestinationSpecId: null,
          selectedBranchKey: null,
          orbiterLine: "Unknown",
          relicTrace: "Unknown Trace",
          craftingAssociation: "Unknown",
          thresholdReady: false,
          interactionReady: false
        };
    }
  }

  getSummary() {
    return {
      ...this.state,
      branchOptions: [...this.state.branchOptions]
    };
  }
}
