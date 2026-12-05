export class ObjectiveLatticeSystem {
  constructor() {
    this.state = {
      present: {
        main: "Awaken and move forward",
        substep: "Reach the threshold",
        linkedSpecId: "REG-A1-GUIDE_THRESHOLD",
        priority: "normal"
      },
      past: {
        lastCompleted: null,
        completedRegion: null,
        completedLabel: null
      },
      futureHint: {
        label: "Reach the threshold",
        pressure: "Threshold pressure is beginning to form.",
        linkedRegion: "REG-A1-GUIDE_THRESHOLD"
      },
      milestones: {
        surfaceWakeSeen: false,
        guideThresholdEntered: false,
        hubReached: false,
        routeChosen: false,
        thresholdAligned: false,
        apertureReached: false,
        arrivalShelfReached: false,
        signalPlainsReached: false,
        gatheringGroundsReached: false,
        membraneRidgesReached: false,
        helixVistaReached: false,
        invertedShelfReached: false,
        bStrandThresholdReached: false,
        inorganicOceanReached: false,
        seedExchangeReached: false,
        mirroredApertureReached: false,
        octaveSpineReached: false,
        confluenceReached: false,
        octaveLatticeReached: false,
        coreChoirReached: false,
        beyondShellReached: false,
        greatHostReached: false,
        finalIntegrationReached: false
      },
      lastUpdatedAt: 0
    };
  }

  update({ hud, currentRegionContext = {}, overrides = {} } = {}) {
    const overrideObjective = overrides.objective || {};
    const resolved = this.resolveObjectiveState(currentRegionContext);

    this.state = {
      present: {
        main: overrideObjective.main ?? resolved.present.main,
        substep: overrideObjective.substep ?? resolved.present.substep,
        linkedSpecId: overrideObjective.linkedSpecId ?? resolved.present.linkedSpecId,
        priority: overrideObjective.priority ?? resolved.present.priority
      },
      past: resolved.past,
      futureHint: resolved.futureHint,
      milestones: resolved.milestones,
      lastUpdatedAt: Date.now()
    };

    if (hud?.setObjective) {
      hud.setObjective(this.state.present.main, this.state.present.substep);
    }
  }

  resolveObjectiveState(currentRegionContext) {
    const regionSpecId = currentRegionContext.regionSpecId || "REG-UNKNOWN";

    const baseMilestones = {
      surfaceWakeSeen: false,
      guideThresholdEntered: false,
      hubReached: false,
      routeChosen: false,
      thresholdAligned: !!currentRegionContext.thresholdReady,
      apertureReached: false,
      arrivalShelfReached: false,
      signalPlainsReached: false,
      gatheringGroundsReached: false,
      membraneRidgesReached: false,
      helixVistaReached: false,
      invertedShelfReached: false,
      bStrandThresholdReached: false,
      inorganicOceanReached: false,
      seedExchangeReached: false,
      mirroredApertureReached: false,
      octaveSpineReached: false,
      confluenceReached: false,
      octaveLatticeReached: false,
      coreChoirReached: false,
      beyondShellReached: false,
      greatHostReached: false,
      finalIntegrationReached: false
    };

    const authored = {
      "REG-A1-SURFACE_WAKE": {
        present: { main: "Awaken and move forward", substep: "Reach the threshold", linkedSpecId: "REG-A1-GUIDE_THRESHOLD", priority: "normal" },
        past: { lastCompleted: null, completedRegion: null, completedLabel: null },
        futureHint: { label: "Reach the threshold", pressure: "Threshold pressure is beginning to form.", linkedRegion: "REG-A1-GUIDE_THRESHOLD" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true }
      },
      "REG-A1-GUIDE_THRESHOLD": {
        present: { main: "Cross the threshold", substep: "Move through guided passage", linkedSpecId: "REG-A1-HUB_CHAMBER", priority: "normal" },
        past: { lastCompleted: "surface_wake_stabilized", completedRegion: "REG-A1-SURFACE_WAKE", completedLabel: "Surface Wake stabilized" },
        futureHint: { label: "Reach the hub", pressure: "A branching space lies beyond the threshold.", linkedRegion: "REG-A1-HUB_CHAMBER" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true }
      },
      "REG-A1-HUB_CHAMBER": {
        present: { main: "Choose a first route", substep: "Read the chamber and select a path", linkedSpecId: "REG-A1-FIRST_ROUTE_BAND", priority: "normal" },
        past: { lastCompleted: "threshold_crossed", completedRegion: "REG-A1-GUIDE_THRESHOLD", completedLabel: "Guide Threshold crossed" },
        futureHint: { label: "Follow one reading of the world", pressure: "The chamber is asking for a route decision.", linkedRegion: "REG-A1-FIRST_ROUTE_BAND" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true }
      },
      "REG-A1-VASCULAR_ROUTE": {
        present: { main: "Follow the chosen route", substep: "Move toward Comb Threshold", linkedSpecId: "REG-A1-COMB_THRESHOLD", priority: "normal" },
        past: { lastCompleted: "hub_choice_made", completedRegion: "REG-A1-HUB_CHAMBER", completedLabel: "Hub route chosen" },
        futureHint: { label: "Reach Comb Threshold", pressure: "The selected path is bending toward ceremony and crossing.", linkedRegion: "REG-A1-COMB_THRESHOLD" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true }
      },
      "REG-A1-SILT_BURROWS": {
        present: { main: "Follow the chosen route", substep: "Move toward Comb Threshold", linkedSpecId: "REG-A1-COMB_THRESHOLD", priority: "normal" },
        past: { lastCompleted: "hub_choice_made", completedRegion: "REG-A1-HUB_CHAMBER", completedLabel: "Hub route chosen" },
        futureHint: { label: "Reach Comb Threshold", pressure: "The selected path is bending toward ceremony and crossing.", linkedRegion: "REG-A1-COMB_THRESHOLD" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true }
      },
      "REG-A1-GRAVEYARD": {
        present: { main: "Follow the chosen route", substep: "Move toward Comb Threshold", linkedSpecId: "REG-A1-COMB_THRESHOLD", priority: "normal" },
        past: { lastCompleted: "hub_choice_made", completedRegion: "REG-A1-HUB_CHAMBER", completedLabel: "Hub route chosen" },
        futureHint: { label: "Reach Comb Threshold", pressure: "The selected path is bending toward ceremony and crossing.", linkedRegion: "REG-A1-COMB_THRESHOLD" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true }
      },
      "REG-A1-COMB_THRESHOLD": {
        present: { main: "Align for crossing", substep: "Complete threshold proof", linkedSpecId: "REG-A1-APERTURE_FIELDS", priority: "urgent" },
        past: { lastCompleted: "first_route_completed", completedRegion: "REG-A1-FIRST_ROUTE_BAND", completedLabel: "First route completed" },
        futureHint: { label: "Enter Aperture Fields", pressure: "The chamber is opening into a broader world.", linkedRegion: "REG-A1-APERTURE_FIELDS" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: !!currentRegionContext.thresholdReady }
      },
      "REG-A1-APERTURE_FIELDS": {
        present: { main: "Enter the field", substep: "Read the expanded ecology", linkedSpecId: "REG-A2-ARRIVAL_SHELF", priority: "normal" },
        past: { lastCompleted: "threshold_crossing_complete", completedRegion: "REG-A1-COMB_THRESHOLD", completedLabel: "Comb Threshold crossed" },
        futureHint: { label: "Reach Arrival Shelf", pressure: "The world is widening into the next band.", linkedRegion: "REG-A2-ARRIVAL_SHELF" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true }
      },
      "REG-A2-ARRIVAL_SHELF": {
        present: { main: "Enter the wider field", substep: "Orient at Arrival Shelf", linkedSpecId: "REG-A2-SIGNAL_PLAINS", priority: "normal" },
        past: { lastCompleted: "field_entry_complete", completedRegion: "REG-A1-APERTURE_FIELDS", completedLabel: "Aperture Fields entered" },
        futureHint: { label: "Reach Signal Plains", pressure: "Conductive ecology is drawing you forward.", linkedRegion: "REG-A2-SIGNAL_PLAINS" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true }
      },
      "REG-A2-SIGNAL_PLAINS": {
        present: { main: "Follow the conductive field", substep: "Trace resonance through the plains", linkedSpecId: "REG-A2-GATHERING_GROUNDS", priority: "normal" },
        past: { lastCompleted: "arrival_shelf_oriented", completedRegion: "REG-A2-ARRIVAL_SHELF", completedLabel: "Arrival Shelf oriented" },
        futureHint: { label: "Reach Gathering Grounds", pressure: "The field is gathering toward denser activity.", linkedRegion: "REG-A2-GATHERING_GROUNDS" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true }
      },
      "REG-A2-GATHERING_GROUNDS": {
        present: { main: "Read collection logic", substep: "Move through Gathering Grounds", linkedSpecId: "REG-A2-MEMBRANE_RIDGES", priority: "normal" },
        past: { lastCompleted: "signal_plains_traced", completedRegion: "REG-A2-SIGNAL_PLAINS", completedLabel: "Signal Plains traced" },
        futureHint: { label: "Reach Membrane Ridges", pressure: "The ecology is tightening toward boundary structure.", linkedRegion: "REG-A2-MEMBRANE_RIDGES" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true }
      },
      "REG-A2-MEMBRANE_RIDGES": {
        present: { main: "Trace boundary structure", substep: "Read the membrane ridges", linkedSpecId: "REG-A2-HELIX_VISTA", priority: "urgent" },
        past: { lastCompleted: "gathering_grounds_read", completedRegion: "REG-A2-GATHERING_GROUNDS", completedLabel: "Gathering Grounds read" },
        futureHint: { label: "Reach Helix Vista", pressure: "The path is climbing toward a larger view.", linkedRegion: "REG-A2-HELIX_VISTA" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true }
      },
      "REG-A2-HELIX_VISTA": {
        present: { main: "Reach the larger view", substep: "Hold the helix perspective", linkedSpecId: "REG-A3-INVERTED_SHELF", priority: "normal" },
        past: { lastCompleted: "membrane_ridges_traced", completedRegion: "REG-A2-MEMBRANE_RIDGES", completedLabel: "Membrane Ridges traced" },
        futureHint: { label: "Reach Inverted Shelf", pressure: "The next band is beginning to reverse the current logic.", linkedRegion: "REG-A3-INVERTED_SHELF" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true }
      },
      "REG-A3-INVERTED_SHELF": {
        present: { main: "Enter inversion", substep: "Read the shelf from below", linkedSpecId: "REG-A3-B_STRAND_THRESHOLD", priority: "normal" },
        past: { lastCompleted: "helix_vista_held", completedRegion: "REG-A2-HELIX_VISTA", completedLabel: "Helix Vista held" },
        futureHint: { label: "Reach B-Strand Threshold", pressure: "The strand is reversing its passage logic.", linkedRegion: "REG-A3-B_STRAND_THRESHOLD" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true }
      },
      "REG-A3-B_STRAND_THRESHOLD": {
        present: { main: "Cross the inverted threshold", substep: "Align with B-strand passage", linkedSpecId: "REG-A3-INORGANIC_OCEAN", priority: "urgent" },
        past: { lastCompleted: "inversion_entered", completedRegion: "REG-A3-INVERTED_SHELF", completedLabel: "Inverted Shelf entered" },
        futureHint: { label: "Reach Inorganic Ocean Strings", pressure: "Passage now opens into the laboring string field.", linkedRegion: "REG-A3-INORGANIC_OCEAN" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true }
      },
      "REG-A3-INORGANIC_OCEAN": {
        present: { main: "Read the string labor field", substep: "Follow transmission through the ocean", linkedSpecId: "REG-A3-SEED_EXCHANGE", priority: "normal" },
        past: { lastCompleted: "b_strand_threshold_crossed", completedRegion: "REG-A3-B_STRAND_THRESHOLD", completedLabel: "B-Strand Threshold crossed" },
        futureHint: { label: "Reach Seed Exchange Chamber", pressure: "The strand is preparing a mirrored transfer.", linkedRegion: "REG-A3-SEED_EXCHANGE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true }
      },
      "REG-A3-SEED_EXCHANGE": {
        present: { main: "Exchange the seeds", substep: "Read mirrored becoming", linkedSpecId: "REG-A3-MIRRORED_APERTURE", priority: "normal" },
        past: { lastCompleted: "ocean_field_read", completedRegion: "REG-A3-INORGANIC_OCEAN", completedLabel: "Inorganic Ocean Strings read" },
        futureHint: { label: "Reach Mirrored Aperture", pressure: "The exchange is opening a reflected passage.", linkedRegion: "REG-A3-MIRRORED_APERTURE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true }
      },
      "REG-A3-MIRRORED_APERTURE": {
        present: { main: "Read the mirrored opening", substep: "Pass through reflected field logic", linkedSpecId: "REG-A3-OCTAVE_SPINE", priority: "normal" },
        past: { lastCompleted: "seed_exchange_completed", completedRegion: "REG-A3-SEED_EXCHANGE", completedLabel: "Seed exchange completed" },
        futureHint: { label: "Reach Octave Spine", pressure: "The world is lifting into octave structure.", linkedRegion: "REG-A3-OCTAVE_SPINE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true }
      },
      "REG-A3-OCTAVE_SPINE": {
        present: { main: "Hold the octave relation", substep: "Climb the spine of time and structure", linkedSpecId: "REG-A4-TWIN_STRAND_CONFLUENCE", priority: "normal" },
        past: { lastCompleted: "mirrored_aperture_read", completedRegion: "REG-A3-MIRRORED_APERTURE", completedLabel: "Mirrored Aperture read" },
        futureHint: { label: "Reach Twin Strand Confluence", pressure: "The strands are preparing to meet again at a higher order.", linkedRegion: "REG-A4-TWIN_STRAND_CONFLUENCE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true }
      },
      "REG-A4-TWIN_STRAND_CONFLUENCE": {
        present: { main: "Read the confluence", substep: "Hold both strands together", linkedSpecId: "REG-A4-OCTAVE_LATTICE", priority: "normal" },
        past: { lastCompleted: "octave_spine_held", completedRegion: "REG-A3-OCTAVE_SPINE", completedLabel: "Octave Spine held" },
        futureHint: { label: "Reach Octave Lattice", pressure: "The meeting is becoming a structure, not just an event.", linkedRegion: "REG-A4-OCTAVE_LATTICE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true }
      },
      "REG-A4-OCTAVE_LATTICE": {
        present: { main: "Read the octave structure", substep: "Move through the lattice", linkedSpecId: "REG-A4-CORE_CHOIR_FIELDS", priority: "normal" },
        past: { lastCompleted: "confluence_stabilized", completedRegion: "REG-A4-TWIN_STRAND_CONFLUENCE", completedLabel: "Twin Strand Confluence stabilized" },
        futureHint: { label: "Reach Core Choir Fields", pressure: "The structure is learning to sing through multiple cores.", linkedRegion: "REG-A4-CORE_CHOIR_FIELDS" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true, octaveLatticeReached: true }
      },
      "REG-A4-CORE_CHOIR_FIELDS": {
        present: { main: "Read the choir field", substep: "Move with the layered voices", linkedSpecId: "REG-A4-BEYOND_SHELL", priority: "normal" },
        past: { lastCompleted: "octave_lattice_read", completedRegion: "REG-A4-OCTAVE_LATTICE", completedLabel: "Octave Lattice read" },
        futureHint: { label: "Reach Beyond Shell", pressure: "The field is pushing beyond the old enclosure.", linkedRegion: "REG-A4-BEYOND_SHELL" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true, octaveLatticeReached: true, coreChoirReached: true }
      },
      "REG-A4-BEYOND_SHELL": {
        present: { main: "Move beyond shell", substep: "Read the boundary from both sides", linkedSpecId: "REG-A4-GREAT_HOST_INTERIOR", priority: "normal" },
        past: { lastCompleted: "choir_field_read", completedRegion: "REG-A4-CORE_CHOIR_FIELDS", completedLabel: "Core Choir Fields read" },
        futureHint: { label: "Reach Great Host Interior", pressure: "The world is turning inward as a living host.", linkedRegion: "REG-A4-GREAT_HOST_INTERIOR" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true, octaveLatticeReached: true, coreChoirReached: true, beyondShellReached: true }
      },
      "REG-A4-GREAT_HOST_INTERIOR": {
        present: { main: "Read the host interior", substep: "Move through inhabited structure", linkedSpecId: "REG-A4-FINAL_INTEGRATION_ROUTE", priority: "urgent" },
        past: { lastCompleted: "shell_boundary_surpassed", completedRegion: "REG-A4-BEYOND_SHELL", completedLabel: "Beyond Shell reached" },
        futureHint: { label: "Reach Final Integration Route", pressure: "The route is closing toward its largest synthesis.", linkedRegion: "REG-A4-FINAL_INTEGRATION_ROUTE" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true, octaveLatticeReached: true, coreChoirReached: true, beyondShellReached: true, greatHostReached: true }
      },
      "REG-A4-FINAL_INTEGRATION_ROUTE": {
        present: { main: "Hold the final integration", substep: "Carry both truths without collapse", linkedSpecId: "REG-A5-UNKNOWN", priority: "urgent" },
        past: { lastCompleted: "host_interior_read", completedRegion: "REG-A4-GREAT_HOST_INTERIOR", completedLabel: "Great Host Interior read" },
        futureHint: { label: "Beyond authored edge", pressure: "The next step has not been fixed because it depends on what the integration becomes.", linkedRegion: "REG-A5-UNKNOWN" },
        milestones: { ...baseMilestones, surfaceWakeSeen: true, guideThresholdEntered: true, hubReached: true, routeChosen: true, thresholdAligned: true, apertureReached: true, arrivalShelfReached: true, signalPlainsReached: true, gatheringGroundsReached: true, membraneRidgesReached: true, helixVistaReached: true, invertedShelfReached: true, bStrandThresholdReached: true, inorganicOceanReached: true, seedExchangeReached: true, mirroredApertureReached: true, octaveSpineReached: true, confluenceReached: true, octaveLatticeReached: true, coreChoirReached: true, beyondShellReached: true, greatHostReached: true, finalIntegrationReached: true }
      }
    };

    if (authored[regionSpecId]) return authored[regionSpecId];

    return {
      present: { main: "Continue forward", substep: "Read the current region", linkedSpecId: regionSpecId, priority: "normal" },
      past: { lastCompleted: null, completedRegion: null, completedLabel: null },
      futureHint: { label: "Unknown next pressure", pressure: "The path ahead has not been authored yet.", linkedRegion: regionSpecId },
      milestones: { ...baseMilestones }
    };
  }

  getSummary() {
    return {
      present: { ...this.state.present },
      past: { ...this.state.past },
      futureHint: { ...this.state.futureHint },
      milestones: { ...this.state.milestones },
      lastUpdatedAt: this.state.lastUpdatedAt
    };
  }
}
