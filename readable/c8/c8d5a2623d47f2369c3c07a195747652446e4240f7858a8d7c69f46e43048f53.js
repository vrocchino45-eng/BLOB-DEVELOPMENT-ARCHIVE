export async function loadSandboxData() {
  const [
    acts,
    world,
    regions,
    chambers,
    materials,
    chemistry,
    abilities,
    cores,
    controls,
    orbiters,
    orbiterLines,
    orbiterAbilities,
    coreGrowth,
    playerAbilities,
    regionObjectives,
    entitiesRegistry,
    entityBehaviors,
    regionEcology
  ] = await Promise.all([
    fetchJsonOptional("./data/acts/acts.json", []),
    fetchJson("./data/generated/world/world.registry.json"),
    fetchJson("./data/generated/world/regions.registry.json"),
    fetchJson("./data/generated/world/chambers.registry.json"),
    fetchJsonOptional("./data/materials/materials.json", []),
    fetchChemistryData(),
    fetchJsonOptional("./data/abilities/abilities.json", []),
    fetchJsonOptional("./data/cores/cores.json", []),
    fetchJsonOptional("./data/controls/controls.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiters.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiterLines.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiterAbilities.registry.json", []),
    fetchJsonOptional("./data/generated/cores/coreGrowth.registry.json", []),
    fetchJsonOptional("./data/generated/cores/playerAbilities.registry.json", []),
    fetchJsonOptional("./data/generated/world/regionObjectives.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/entities.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/entityBehaviors.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/regionEcology.registry.json", [])
  ]);

  const data = {
    acts,
    world,
    regions,
    chambers,
    materials,
    chemistry,
    abilities,
    cores,
    controls,
    orbiters,
    orbiterLines,
    orbiterAbilities,
    coreGrowth,
    playerAbilities,
    regionObjectives,
    entitiesRegistry,
    entityBehaviors,
    regionEcology
  };

  data.index = {
    actsById: indexBy(acts, "actId"),
    regionsById: indexBy(regions, "regionId"),
    chambersById: indexBy(chambers, "chamberId"),
    coresById: indexBy(cores, "coreId"),
    controlsById: indexBy(controls, "controlProfileId"),
    orbitersById: indexBy(orbiters, "orbiterId"),
    orbiterLinesById: indexBy(orbiterLines, "orbiterLineId"),
    orbiterAbilitiesById: indexBy(orbiterAbilities, "orbiterAbilityId"),
    coreGrowthById: indexBy(coreGrowth, "growthStateId"),
    playerAbilitiesById: indexBy(playerAbilities, "abilityId"),
    regionObjectivesById: indexBy(regionObjectives, "objectiveId"),
    entitiesRegistryById: indexBy(entitiesRegistry, "entityId"),
    entityBehaviorsById: indexBy(entityBehaviors, "behaviorId"),
    regionEcologyById: indexBy(regionEcology, "ecologyId")
  };

  return data;
}

async function fetchChemistryData() {
  const [nutrients, recipes, affinities, effects, verbs, regionChemistry] =
    await Promise.all([
      fetchJsonOptional("./data/generated/chemistry/nutrients.registry.json", []),
      fetchJsonOptional("./data/generated/chemistry/recipes.registry.json", []),
      fetchJsonOptional("./data/generated/chemistry/affinities.registry.json", []),
      fetchJsonOptional("./data/generated/chemistry/effects.registry.json", []),
      fetchJsonOptional("./data/generated/chemistry/verbs.registry.json", []),
      fetchJsonOptional("./data/generated/chemistry/regionChemistry.registry.json", [])
    ]);

  return { nutrients, recipes, affinities, effects, verbs, regionChemistry };
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${url}: ${res.status}`);
  }
  return res.json();
}

async function fetchJsonOptional(url, fallback) {
  try {
    const res = await fetch(url);
    if (!res.ok) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

function indexBy(items, key) {
  const out = {};
  (items || []).forEach((item) => {
    const id = item?.[key];
    if (id) out[id] = item;
  });
  return out;
}