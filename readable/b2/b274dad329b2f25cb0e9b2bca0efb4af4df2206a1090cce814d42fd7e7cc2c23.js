export const RegistryOwnershipMap = {
  shared: {
    purpose: "Canon-facing world vocabulary used by both Story and Sandbox.",
    registries: [
      {
        key: "materials",
        path: "src/shared/authored/registries/SharedMaterialRegistry.js",
        status: "active",
        notes: "Shared source-of-truth for material identity, family, and quadrant availability.",
      },
      {
        key: "nutrients",
        path: "src/shared/authored/registries/SharedNutrientRegistry.js",
        status: "active",
        notes: "Shared source-of-truth for nutrient identity, source, and use/read.",
      },
      {
        key: "entities",
        path: "src/shared/authored/registries/SharedEntityRegistry.js",
        status: "active",
        notes: "Shared source-of-truth for entity identity, family, movement class, hostility, and quadrant affinity.",
      },
      {
        key: "abilities",
        path: "src/shared/authored/registries/SharedAbilityRegistry.js",
        status: "planned",
        notes: "Shared ability identity should exist here even if Story/Sandbox use it differently.",
      },
      {
        key: "chamber_archetypes",
        path: "src/shared/authored/registries/SharedChamberArchetypeRegistry.js",
        status: "planned",
        notes: "Shared chamber archetypes should describe recurring chamber types, not authored story instances.",
      },
    ],
  },

  story_only: {
    purpose: "Authored progression data that controls narrative sequencing, slice structure, and lock testing.",
    registries: [
      {
        key: "story_chambers",
        path: "src/game/authored/chambers",
        status: "active",
        notes: "Story chamber instances are authored progression content, not shared archetype definitions.",
      },
      {
        key: "story_entities",
        path: "src/game/authored/entities",
        status: "planned",
        notes: "Use for authored placement/binding of shared entities into specific story chambers.",
      },
      {
        key: "story_nutrients",
        path: "src/game/authored/nutrients",
        status: "planned",
        notes: "Use for authored placement/binding of shared nutrients into story chambers.",
      },
      {
        key: "objectives",
        path: "src/game/authored/objectives",
        status: "active",
        notes: "Story-only progression and proof logic.",
      },
      {
        key: "story_exits",
        path: "src/game/runtime/exits",
        status: "active",
        notes: "Exit flow is currently story progression logic, even if later some parts become shared patterns.",
      },
    ],
  },

  sandbox_only: {
    purpose: "Testing scaffolds, dev tools, presets, validations, and temporary comparison structures.",
    registries: [
      {
        key: "scenario_presets",
        path: "src/sandbox/authored/presets/SandboxScenarioPresetRegistry.js",
        status: "active",
        notes: "Sandbox scenario launcher data only.",
      },
      {
        key: "sandbox_validation",
        path: "src/sandbox/authored/validation",
        status: "active",
        notes: "Sandbox-specific test and validation rules.",
      },
      {
        key: "sandbox_devtools",
        path: "src/sandbox/authored/registries",
        status: "active",
        notes: "Dev panel tools, HUD configs, camera configs, runtime test surfaces.",
      },
    ],
  },

  shared_test: {
    purpose: "Shared registries that may contain provisional or sandbox-heavy items before full story canonization.",
    registries: [
      {
        key: "mixed_test_materials",
        path: "src/shared/authored/registries/SharedMaterialRegistry.js",
        status: "active",
        notes: "Allowed as long as IDs are unique and material identity remains singular.",
      },
      {
        key: "comparison_entities",
        path: "src/shared/authored/registries/SharedEntityRegistry.js",
        status: "active",
        notes: "Sandbox comparison entities can live here if they are treated as shared test vocabulary.",
      },
    ],
  },
};