function createDefaultState() {
  return {
    enabled: false,

    playerCore: {
      stability: null,
      instability: null,
      strandBias: null,
      dominantProfile: null
    },

    absorption: {
      nourishment: null,
      signal: null,
      pressure: null,
      memory: null,
      bloom: null,
      exchange: null,
      choir: null,
      confluence: null
    },

    objective: {
      main: null,
      substep: null,
      linkedSpecId: null,
      priority: null
    },

    flags: {
      thresholdReady: null,
      dangerActive: null,
      interactionReady: null
    },

    discovery: {
      currentRegionState: null
    },

    presetId: null,
    lastAppliedAt: 0
  };
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class ScenarioLabState {
  constructor() {
    this.state = createDefaultState();
  }

  getState() {
    return deepClone(this.state);
  }

  isEnabled() {
    return !!this.state.enabled;
  }

  apply(partial = {}) {
    const next = createDefaultState();

    next.enabled = true;

    next.playerCore = {
      ...next.playerCore,
      ...(partial.playerCore || {})
    };

    next.absorption = {
      ...next.absorption,
      ...(partial.absorption || {})
    };

    next.objective = {
      ...next.objective,
      ...(partial.objective || {})
    };

    next.flags = {
      ...next.flags,
      ...(partial.flags || {})
    };

    next.discovery = {
      ...next.discovery,
      ...(partial.discovery || {})
    };

    next.presetId = partial.presetId ?? null;
    next.lastAppliedAt = Date.now();

    this.state = next;
    return this.getState();
  }

  reset() {
    this.state = createDefaultState();
    return this.getState();
  }
}