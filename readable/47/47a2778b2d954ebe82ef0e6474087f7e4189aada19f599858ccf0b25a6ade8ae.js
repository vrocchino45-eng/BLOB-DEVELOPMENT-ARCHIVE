export const V2MeaningRegistry = {
  shell_pocket: {
    containmentField: {
      center: { x: 1240, y: 820 },
      radius: 260,
      rewardBeatId: "shell_containment_deep"
    }
  },

  bloom_storm_basin: {
    bloomWeather: {
      zones: [
        { x: 1180, y: 940, radius: 180 },
        { x: 1680, y: 1100, radius: 220 },
        { x: 2140, y: 960, radius: 170 }
      ],
      minimumZones: 2,
      rewardBeatId: "bloom_weather_deep"
    }
  },

  shadow_host_basin: {
    authorityField: {
      center: { x: 1820, y: 1100 },
      radius: 280,
      rewardBeatId: "shadow_authority_deep"
    }
  },

  reverse_threshold_organ: {
    reciprocalThreshold: {
      leftGate: { x: 900, y: 720 },
      rightGate: { x: 2100, y: 720 },
      gateRadius: 170,
      rewardBeatId: "threshold_reciprocity_deep"
    }
  }
};