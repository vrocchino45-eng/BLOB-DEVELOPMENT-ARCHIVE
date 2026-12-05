export function mergeScenarioState(base, overrides) {
  if (!overrides?.enabled) return base;

  return {
    ...base,
    ...overrides,
    playerCore: { ...(base.playerCore || {}), ...(overrides.playerCore || {}) },
    absorption: { ...(base.absorption || {}), ...(overrides.absorption || {}) },
    objective: { ...(base.objective || {}), ...(overrides.objective || {}) },
    flags: { ...(base.flags || {}), ...(overrides.flags || {}) },
    discovery: { ...(base.discovery || {}), ...(overrides.discovery || {}) }
  };
}
