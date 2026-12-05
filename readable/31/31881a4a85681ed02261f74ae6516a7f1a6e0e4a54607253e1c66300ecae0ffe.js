export const V2MeaningRegistry_PassB = {
  vascular: {
    resonanceRoute: {
      nodes: [
        { x: 620, y: 700 },
        { x: 980, y: 760 },
        { x: 1360, y: 660 },
        { x: 1820, y: 760 }
      ],
      rewardBeatId: "vascular_resonance_deep"
    }
  },

  silt_burrows: {
    pressureField: {
      center: { x: 1360, y: 820 },
      radius: 300,
      rewardBeatId: "silt_pressure_deep"
    }
  },

  membrane_ridges: {
    ridgeBands: {
      zones: [
        { x: 1240, y: 980, radius: 170 },
        { x: 1600, y: 980, radius: 190 },
        { x: 2240, y: 940, radius: 170 }
      ],
      minimumZones: 2,
      rewardBeatId: "membrane_edge_deep"
    }
  },

  worker_tendril_route: {
    laborSpine: {
      anchors: [
        { x: 760, y: 920 },
        { x: 1240, y: 840 },
        { x: 1780, y: 990 },
        { x: 2360, y: 900 }
      ],
      rewardBeatId: "tendril_assignment_deep"
    }
  },

  octave_lattice: {
    octavePositions: {
      points: [
        { x: 820, y: 920 },
        { x: 1360, y: 820 },
        { x: 2060, y: 1020 },
        { x: 2820, y: 900 }
      ],
      minimumContacts: 3,
      rewardBeatId: "octave_structure_deep"
    }
  }
};