const FAMILY_KEYS = [
  'nourishment',
  'signal',
  'pressure',
  'memory',
  'bloom',
  'exchange',
  'choir',
  'confluence'
];

function createFamilyState() {
  return {
    absorbed: 0,
    stable: 0,
    unstable: 0,
    recentSource: null
  };
}

export class AbsorptionSystem {
  constructor() {
    this.state = this.createDefaultState();
    this._seenNutrientCount = 0;
  }

  createDefaultState() {
    const state = {};
    for (const key of FAMILY_KEYS) state[key] = createFamilyState();
    state.dominantFamily = 'nourishment';
    state.lastAbsorbedFamily = null;
    state.lastUpdatedAt = 0;
    return state;
  }

  reset() {
    this.state = this.createDefaultState();
    this._seenNutrientCount = 0;
  }

  update({ game, currentRegionContext, overrides }) {
    const currentState = game?.stateManager?.current;
    const nutrientSystem = currentState?.nutrientSystem;
    const absorbedCount = nutrientSystem?.absorbedCount ?? this._seenNutrientCount;

    if (absorbedCount > this._seenNutrientCount) {
      const delta = absorbedCount - this._seenNutrientCount;
      this.absorb('nourishment', delta * 12, currentRegionContext?.regionSpecId || 'REG-A1-SURFACE_WAKE');
      this._seenNutrientCount = absorbedCount;
    }

    // Lightweight first-slice authored/runtime bridge.
    const regionSpecId = currentRegionContext?.regionSpecId;
    if (regionSpecId === 'REG-A1-GUIDE_THRESHOLD') {
      this.ensureMinimum('signal', 18, 'REG-A1-GUIDE_THRESHOLD');
    }
    if (regionSpecId === 'REG-A1-HUB_CHAMBER') {
      this.ensureMinimum('signal', 24, 'REG-A1-HUB_CHAMBER');
      this.ensureMinimum('memory', 8, 'REG-A1-HUB_CHAMBER');
    }

    this.applyOverrides(overrides?.absorption ?? {});
    this.recomputeDominantFamily();
    this.state.lastUpdatedAt = performance.now?.() ?? Date.now();
  }

  ensureMinimum(family, value, source) {
    const entry = this.state[family];
    if (!entry) return;
    if (entry.absorbed < value) {
      entry.absorbed = value;
      entry.stable = Math.max(entry.stable, Math.round(value * 0.8));
      entry.unstable = Math.max(0, entry.absorbed - entry.stable);
      entry.recentSource = source;
    }
  }

  absorb(family, amount, source) {
    const entry = this.state[family];
    if (!entry) return;
    entry.absorbed = this.clamp(entry.absorbed + amount);
    entry.stable = this.clamp(entry.stable + Math.round(amount * 0.7));
    entry.unstable = this.clamp(entry.absorbed - entry.stable);
    entry.recentSource = source;
    this.state.lastAbsorbedFamily = family;
  }

  applyOverrides(overrides) {
    for (const family of FAMILY_KEYS) {
      const value = overrides?.[family];
      if (typeof value !== 'number') continue;
      const entry = this.state[family];
      entry.absorbed = this.clamp(value);
      entry.stable = Math.round(entry.absorbed * 0.75);
      entry.unstable = this.clamp(entry.absorbed - entry.stable);
      entry.recentSource = 'scenario_override';
    }
  }

  recomputeDominantFamily() {
    let winner = 'nourishment';
    let maxValue = -1;
    for (const family of FAMILY_KEYS) {
      const value = this.state[family].absorbed;
      if (value > maxValue) {
        maxValue = value;
        winner = family;
      }
    }
    this.state.dominantFamily = winner;
  }

  getSummary() {
    return this.state;
  }

  clamp(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }
}
