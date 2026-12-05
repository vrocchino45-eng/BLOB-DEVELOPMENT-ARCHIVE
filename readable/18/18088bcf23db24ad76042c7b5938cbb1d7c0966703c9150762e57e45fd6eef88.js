export class SandboxLoader {
  async load() {
    const [
      world,
      acts,
      regions,
      chambers,
      cores,
      abilities,
      entities,
      orbiters,
      materials,
      lighting,
      controls,
      presets
    ] = await Promise.all([
      loadJson("./data/world/world.json"),
      loadJson("./data/acts/acts.json"),
      loadJson("./data/regions/regions.json"),
      loadJson("./data/chambers/chambers.json"),
      loadJson("./data/cores/cores.json"),
      loadJson("./data/abilities/abilities.json"),
      loadJson("./data/entities/entities.json"),
      loadJson("./data/orbiters/orbiters.json"),
      loadJson("./data/materials/materials.json"),
      loadJson("./data/lighting/lighting.json"),
      loadJson("./data/controls/controls.json"),
      loadJson("./data/presets/presets.json")
    ]);

    return {
      world,
      acts,
      regions,
      chambers,
      cores,
      abilities,
      entities,
      orbiters,
      materials,
      lighting,
      controls,
      presets,
      index: {
        actsById: indexBy(acts, "actId"),
        regionsById: indexBy(regions, "regionId"),
        chambersById: indexBy(chambers, "chamberId"),
        coresById: indexBy(cores, "coreId"),
        abilitiesById: indexBy(abilities, "abilityId"),
        entitiesById: indexBy(entities, "entityId"),
        orbitersById: indexBy(orbiters, "orbiterId"),
        materialsById: indexBy(materials, "materialId"),
        lightingById: indexBy(lighting, "lightingId"),
        controlsById: indexBy(controls, "controlProfileId"),
        presetsById: indexBy(presets, "presetId")
      }
    };
  }
}

async function loadJson(path) {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Failed to load ${path}: ${res.status}`);
  }
  return res.json();
}

function indexBy(list, key) {
  return Object.fromEntries((list || []).map((item) => [item[key], item]));
}
