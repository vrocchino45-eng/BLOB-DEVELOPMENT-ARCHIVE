export const V2ChamberRulesRegistry = {
  vascular: {
    safe: false,
    entityAggression: 0.16,
    vacuumBoost: 1.05,
    nutrientTargetOverride: 4,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "chamber"
  },

  silt_burrows: {
    safe: false,
    entityAggression: 0.24,
    vacuumBoost: 0.9,
    nutrientTargetOverride: 5,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "chamber"
  },

  shell_pocket: {
    safe: false,
    entityAggression: 0.12,
    vacuumBoost: 1,
    nutrientTargetOverride: 4,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "chamber"
  },

  membrane_ridges: {
    safe: false,
    entityAggression: 0.12,
    vacuumBoost: 1.1,
    nutrientTargetOverride: 4,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "field"
  },

  bloom_storm_basin: {
    safe: false,
    entityAggression: 0.18,
    vacuumBoost: 1.08,
    nutrientTargetOverride: 5,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "field"
  },

  worker_tendril_route: {
    safe: false,
    entityAggression: 0.2,
    vacuumBoost: 0.85,
    nutrientTargetOverride: 4,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "inversion"
  },

  shadow_host_basin: {
    safe: false,
    entityAggression: 0.22,
    vacuumBoost: 0.9,
    nutrientTargetOverride: 5,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "inversion"
  },

  reverse_threshold_organ: {
    safe: false,
    entityAggression: 0.2,
    vacuumBoost: 0.92,
    nutrientTargetOverride: 4,
    completeOnNutrients: true,
    completeOnVisit: false,
    memoryDomain: "threshold"
  },

  octave_lattice: {
    safe: false,
    entityAggression: 0.08,
    vacuumBoost: 0.95,
    nutrientTargetOverride: 4,
    completeOnNutrients: false,
    completeOnVisit: true,
    memoryDomain: "octave"
  }
};
