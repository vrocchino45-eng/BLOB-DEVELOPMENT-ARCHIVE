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

function indexBy(list, key) {
  const out = {};
  for (const item of list || []) {
    const id = item?.[key];
    if (id) out[id] = item;
  }
  return out;
}

export async function loadSandboxData() {
  const workbookManifestPromise = fetchJsonOptional(
    "./data/generated/workbook/sheetManifest.registry.json",
    { totals: { totalSheets: 0, totalRows: 0, byStatus: {}, byDomain: {} }, sheets: [] }
  );
  const workbookCoveragePromise = fetchJsonOptional(
    "./data/generated/workbook/sheetCoverage.validation.json",
    { unpromotedSheets: [], emptySheets: [] }
  );
  const regionDossiersPromise = fetchJsonOptional(
    "./data/generated/regions/regionDossiers.registry.json",
    []
  );
  const regionDossiersValidationPromise = fetchJsonOptional(
    "./data/generated/regions/regionDossiers.validation.json",
    { regionCount: 0, dossierCount: 0, indexedSheets: [], sheetCoverage: [] }
  );
  const routesPromise = Promise.all([
    fetchJsonOptional("./data/generated/routes/thresholdTypes.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeGates.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeWeather.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeCollapseTypes.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeRepairRites.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeBlessings.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeCurses.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeDebtsTolls.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeOaths.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeImmunities.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeHealingThresholds.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeScarringPatterns.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routeGlyphLanguage.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routePilgrimages.registry.json", []),
    fetchJsonOptional("./data/generated/routes/routes.validation.json", { thresholdTypeCount: 0, routeGateCount: 0 })
  ]);

  const [
    acts,
    worldRows,
    regions,
    chambers,
    regionObjectives,
    regionIdentitySheets,
    regionRiskMatrix,
    regionTraversalModes,
    regionMicroclimates,
    visualLanguagePacks,
    bandsPhases,
    puzzleLaws,
    ambientEncounters,

    nutrients,
    verbs,
    recipes,
    effects,
    chemistryProgression,
    chemistryFailureStates,
    regionChemistry,
    resourceRegionMap,
    chemistryValidation,

    orbiters,
    orbiterLines,
    orbiterAbilities,
    orbiterRelations,
    orbiterRites,
    orbiterEncounters,
    orbiterThresholdEncounters,
    orbiterGiftsCosts,
    companionBonds,
    orbitersValidation,

    entitiesRegistry,
    entityBehaviors,
    regionEcology,
    entityLifeCycles,
    entityVariants,
    entityMutationPaths,
    entityFoodWebs,
    relics,
    ecologyValidation,

    cores,
    coreGrowth,
    playerAbilities,
    archetypePaths,
    bossThreats,
    coreRivalLadders,
    rivalCoreEncounters,
    bossesByRegion,
    coresValidation,

    controls,
    materials,

    progressionGrowthMatrices,
    progressionGrowthBranchRules,
    progressionInteractionValueProfiles,
    progressionAbilityEvolution,
    progressionOrbiterBondProgression,
    progressionEventTypes,
    progressionArchetypeEvolutionPaths,
    progressionEntityGrowthMatrix,
    progressionRelicGrowthMatrix,
    progressionOrbiterGrowthMatrix,
    progressionOrbiterAbilityMatrix,
    progressionBossThreatMatrix,
    progressionCoreChemistryGrowthMatrix,
    progressionCoreScaleModel,
    progressionValidation
  ] = await Promise.all([
    fetchJson("./data/generated/world/acts.registry.json"),
    fetchJsonOptional("./data/generated/world/world.registry.json", []),
    fetchJson("./data/generated/world/regions.registry.json"),
    fetchJson("./data/generated/world/chambers.registry.json"),
    fetchJsonOptional("./data/generated/world/regionObjectives.registry.json", []),
    fetchJsonOptional("./data/generated/world/regionIdentitySheets.registry.json", []),
    fetchJsonOptional("./data/generated/world/regionRiskMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/world/regionTraversalModes.registry.json", []),
    fetchJsonOptional("./data/generated/world/regionMicroclimates.registry.json", []),
    fetchJsonOptional("./data/generated/world/visualLanguagePacks.registry.json", []),
    fetchJsonOptional("./data/generated/world/bandsPhases.registry.json", []),
    fetchJsonOptional("./data/generated/world/puzzleLaws.registry.json", []),
    fetchJsonOptional("./data/generated/world/ambientEncounters.registry.json", []),

    fetchJson("./data/generated/chemistry/nutrients.registry.json"),
    fetchJson("./data/generated/chemistry/verbs.registry.json"),
    fetchJson("./data/generated/chemistry/recipes.registry.json"),
    fetchJson("./data/generated/chemistry/effects.registry.json"),
    fetchJsonOptional("./data/generated/chemistry/chemistryProgression.registry.json", []),
    fetchJsonOptional("./data/generated/chemistry/chemistryFailureStates.registry.json", []),
    fetchJson("./data/generated/chemistry/regionChemistry.registry.json"),
    fetchJsonOptional("./data/generated/chemistry/resourceRegionMap.registry.json", []),
    fetchJsonOptional("./data/generated/chemistry/chemistry.validation.json", {
      unmatchedRegionReferences: []
    }),

    fetchJson("./data/generated/orbiters/orbiters.registry.json"),
    fetchJsonOptional("./data/generated/orbiters/orbiterLines.registry.json", []),
    fetchJson("./data/generated/orbiters/orbiterAbilities.registry.json"),
    fetchJsonOptional("./data/generated/orbiters/orbiterRelations.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiterRites.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiterEncounters.registry.json", []),
    fetchJsonOptional(
      "./data/generated/orbiters/orbiterThresholdEncounters.registry.json",
      []
    ),
    fetchJsonOptional("./data/generated/orbiters/orbiterGiftsCosts.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/companionBonds.registry.json", []),
    fetchJsonOptional("./data/generated/orbiters/orbiters.validation.json", {
      unmatchedOrbiterReferences: {
        abilities: [],
        relations: [],
        rites: [],
        encounters: [],
        thresholdEncounters: [],
        giftsCosts: [],
        companionBonds: []
      }
    }),

    fetchJson("./data/generated/ecology/entities.registry.json"),
    fetchJson("./data/generated/ecology/entityBehaviors.registry.json"),
    fetchJson("./data/generated/ecology/regionEcology.registry.json"),
    fetchJsonOptional("./data/generated/ecology/entityLifeCycles.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/entityVariants.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/entityMutationPaths.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/entityFoodWebs.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/relics.registry.json", []),
    fetchJsonOptional("./data/generated/ecology/ecology.validation.json", {
      unmatchedRegionReferences: [],
      unmatchedHardEntityReferences: [],
      unmatchedSoftEntityExamples: [],
      unmatchedHardRelicReferences: [],
      unmatchedSoftRelicReferences: []
    }),

    fetchJson("./data/generated/cores/cores.registry.json"),
    fetchJson("./data/generated/cores/coreGrowth.registry.json"),
    fetchJson("./data/generated/cores/playerAbilities.registry.json"),
    fetchJsonOptional("./data/generated/cores/archetypePaths.registry.json", []),
    fetchJsonOptional("./data/generated/cores/bossThreats.registry.json", []),
    fetchJsonOptional("./data/generated/cores/coreRivalLadders.registry.json", []),
    fetchJsonOptional("./data/generated/cores/rivalCoreEncounters.registry.json", []),
    fetchJsonOptional("./data/generated/cores/bossesByRegion.registry.json", []),
    fetchJsonOptional("./data/generated/cores/cores.validation.json", {
      playerAbilityCount: 0,
      coreGrowthCount: 0,
      archetypePathCount: 0,
      bossThreatCount: 0,
      coreRivalLadderCount: 0,
      rivalCoreEncounterCount: 0,
      bossesByRegionCount: 0
    }),

    fetchJson("./data/generated/controls/controls.registry.json"),
    fetchJson("./data/generated/materials/materials.registry.json"),

    fetchJsonOptional("./data/generated/progression/growthMatrices.registry.json", []),
    fetchJsonOptional("./data/generated/progression/growthBranchRules.registry.json", []),
    fetchJsonOptional("./data/generated/progression/interactionValueProfiles.registry.json", []),
    fetchJsonOptional("./data/generated/progression/abilityEvolution.registry.json", []),
    fetchJsonOptional("./data/generated/progression/orbiterBondProgression.registry.json", []),
    fetchJsonOptional("./data/generated/progression/progressionEventTypes.registry.json", []),
    fetchJsonOptional("./data/generated/progression/archetypeEvolutionPaths.registry.json", []),
    fetchJsonOptional("./data/generated/progression/entityGrowthMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/relicGrowthMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/orbiterGrowthMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/orbiterAbilityMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/bossThreatMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/coreChemistryGrowthMatrix.registry.json", []),
    fetchJsonOptional("./data/generated/progression/coreScaleModel.registry.json", []),
    fetchJsonOptional("./data/generated/progression/progression.validation.json", {
      growthMatrixCount: 0,
      growthBranchRuleCount: 0,
      interactionValueProfileCount: 0,
      abilityEvolutionCount: 0,
      orbiterBondProgressionCount: 0,
      progressionEventTypeCount: 0,
      archetypeEvolutionPathCount: 0,
      entityGrowthMatrixCount: 0,
      relicGrowthMatrixCount: 0,
      orbiterGrowthMatrixCount: 0,
      orbiterAbilityMatrixCount: 0,
      bossThreatMatrixCount: 0,
      coreChemistryGrowthMatrixCount: 0,
      coreScaleModelCount: 0,
      unmatchedReferences: []
    })
  ]);

  const [
    workbookManifest,
    workbookCoverage,
    regionDossiers,
    regionDossiersValidation,
    routesResolved
  ] = await Promise.all([
    workbookManifestPromise,
    workbookCoveragePromise,
    regionDossiersPromise,
    regionDossiersValidationPromise,
    routesPromise
  ]);

  const [
    thresholdTypes,
    routeGates,
    routeWeather,
    routeCollapseTypes,
    routeRepairRites,
    routeBlessings,
    routeCurses,
    routeDebtsTolls,
    routeOaths,
    routeImmunities,
    routeHealingThresholds,
    routeScarringPatterns,
    routeGlyphLanguage,
    routePilgrimages,
    routesValidation
  ] = routesResolved;

  const resolvedOrbiterLines = orbiterLines.length ? orbiterLines : orbiters;

  const data = {
    workbookManifest,
    workbookCoverage,
    regionDossiers,

    routes: {
      thresholdTypes,
      routeGates,
      routeWeather,
      routeCollapseTypes,
      routeRepairRites,
      routeBlessings,
      routeCurses,
      routeDebtsTolls,
      routeOaths,
      routeImmunities,
      routeHealingThresholds,
      routeScarringPatterns,
      routeGlyphLanguage,
      routePilgrimages
    },

    acts,
    worldRows,
    regions,
    chambers,
    regionObjectives,
    regionIdentitySheets,
    regionRiskMatrix,
    regionTraversalModes,
    regionMicroclimates,
    visualLanguagePacks,
    bandsPhases,
    puzzleLaws,
    ambientEncounters,

    chemistry: {
      nutrients,
      verbs,
      recipes,
      effects,
      chemistryProgression,
      chemistryFailureStates,
      regionChemistry,
      resourceRegionMap
    },

    orbiters,
    orbiterLines: resolvedOrbiterLines,
    orbiterAbilities,
    orbiterRelations,
    orbiterRites,
    orbiterEncounters,
    orbiterThresholdEncounters,
    orbiterGiftsCosts,
    companionBonds,

    entitiesRegistry,
    entityBehaviors,
    regionEcology,
    entityLifeCycles,
    entityVariants,
    entityMutationPaths,
    entityFoodWebs,
    relics,

    cores,
    coreGrowth,
    playerAbilities,
    archetypePaths,
    bossThreats,
    coreRivalLadders,
    rivalCoreEncounters,
    bossesByRegion,

    controls,
    materials,

    progression: {
      growthMatrices: progressionGrowthMatrices,
      growthBranchRules: progressionGrowthBranchRules,
      interactionValueProfiles: progressionInteractionValueProfiles,
      abilityEvolution: progressionAbilityEvolution,
      orbiterBondProgression: progressionOrbiterBondProgression,
      progressionEventTypes: progressionEventTypes,
      archetypeEvolutionPaths: progressionArchetypeEvolutionPaths,
      entityGrowthMatrix: progressionEntityGrowthMatrix,
      relicGrowthMatrix: progressionRelicGrowthMatrix,
      orbiterGrowthMatrix: progressionOrbiterGrowthMatrix,
      orbiterAbilityMatrix: progressionOrbiterAbilityMatrix,
      bossThreatMatrix: progressionBossThreatMatrix,
      coreChemistryGrowthMatrix: progressionCoreChemistryGrowthMatrix,
      coreScaleModel: progressionCoreScaleModel
    },

    validation: {
      workbook: workbookCoverage,
      regionDossiers: regionDossiersValidation,
      routes: routesValidation,
      ecology: ecologyValidation,
      chemistry: chemistryValidation,
      orbiters: orbitersValidation,
      cores: coresValidation,
      progression: progressionValidation
    }
  };

  data.index = {
    actsById: indexBy(acts, "actId"),
    regionsById: indexBy(regions, "regionId"),
    chambersById: indexBy(chambers, "chamberId"),
    regionDossiersByRegionId: indexBy(regionDossiers, "regionId"),
    regionDossiersById: indexBy(regionDossiers, "dossierId"),
    thresholdTypesById: indexBy(thresholdTypes, "thresholdTypeId"),
    routeGatesById: indexBy(routeGates, "routeGateId"),

    regionObjectivesById: indexBy(regionObjectives, "objectiveId"),
    regionIdentitySheetsById: indexBy(regionIdentitySheets, "identitySheetId"),
    regionRiskMatrixById: indexBy(regionRiskMatrix, "riskMatrixId"),
    regionTraversalModesById: indexBy(regionTraversalModes, "traversalModeId"),
    regionMicroclimatesById: indexBy(regionMicroclimates, "microclimateId"),
    visualLanguagePacksById: indexBy(visualLanguagePacks, "visualLanguagePackId"),
    bandsPhasesById: indexBy(bandsPhases, "bandPhaseId"),
    puzzleLawsById: indexBy(puzzleLaws, "puzzleLawId"),
    ambientEncountersById: indexBy(ambientEncounters, "ambientEncounterId"),

    nutrientsById: indexBy(nutrients, "nutrientId"),
    verbsById: indexBy(verbs, "verbId"),
    recipesById: indexBy(recipes, "recipeId"),
    effectsById: indexBy(effects, "effectId"),
    chemistryProgressionById: indexBy(chemistryProgression, "progressionId"),
    chemistryFailureStatesById: indexBy(chemistryFailureStates, "failureStateId"),
    regionChemistryById: indexBy(regionChemistry, "regionChemistryId"),
    resourceRegionMapById: indexBy(resourceRegionMap, "resourceRegionId"),

    coresById: indexBy(cores, "coreId"),
    coreGrowthById: indexBy(coreGrowth, "growthStateId"),
    playerAbilitiesById: indexBy(playerAbilities, "abilityId"),
    archetypePathsById: indexBy(archetypePaths, "archetypePathId"),
    bossThreatsById: indexBy(bossThreats, "bossThreatId"),
    coreRivalLaddersById: indexBy(coreRivalLadders, "coreRivalLadderId"),
    rivalCoreEncountersById: indexBy(
      rivalCoreEncounters,
      "rivalCoreEncounterId"
    ),
    bossesByRegionById: indexBy(bossesByRegion, "bossRegionId"),

    orbitersById: indexBy(orbiters, "orbiterId"),
    orbiterLinesById: indexBy(resolvedOrbiterLines, "orbiterId"),
    orbiterAbilitiesById: indexBy(orbiterAbilities, "orbiterAbilityId"),
    orbiterRelationsById: indexBy(orbiterRelations, "orbiterRelationId"),
    orbiterRitesById: indexBy(orbiterRites, "orbiterRiteId"),
    orbiterEncountersById: indexBy(orbiterEncounters, "orbiterEncounterId"),
    orbiterThresholdEncountersById: indexBy(
      orbiterThresholdEncounters,
      "orbiterThresholdEncounterId"
    ),
    orbiterGiftsCostsById: indexBy(orbiterGiftsCosts, "orbiterGiftCostId"),
    companionBondsById: indexBy(companionBonds, "companionBondId"),

    entitiesRegistryById: indexBy(entitiesRegistry, "entityId"),
    entityBehaviorsById: indexBy(entityBehaviors, "behaviorId"),
    regionEcologyById: indexBy(regionEcology, "ecologyId"),
    entityLifeCyclesById: indexBy(entityLifeCycles, "lifecycleId"),
    entityVariantsById: indexBy(entityVariants, "variantId"),
    entityMutationPathsById: indexBy(entityMutationPaths, "mutationPathId"),
    entityFoodWebsById: indexBy(entityFoodWebs, "foodWebId"),
    relicsById: indexBy(relics, "relicId"),

    controlsById: indexBy(controls, "controlProfileId"),
    materialsById: indexBy(materials, "materialId"),

    growthMatricesById: indexBy(progressionGrowthMatrices, "growthMatrixId"),
    growthBranchRulesById: indexBy(progressionGrowthBranchRules, "branchRuleId"),
    interactionValueProfilesById: indexBy(
      progressionInteractionValueProfiles,
      "interactionValueProfileId"
    ),
    abilityEvolutionById: indexBy(
      progressionAbilityEvolution,
      "abilityEvolutionId"
    ),
    orbiterBondProgressionById: indexBy(
      progressionOrbiterBondProgression,
      "orbiterBondProgressionId"
    ),
    progressionEventTypesById: indexBy(
      progressionEventTypes,
      "progressionEventTypeId"
    ),
    archetypeEvolutionPathsById: indexBy(
      progressionArchetypeEvolutionPaths,
      "archetypeEvolutionPathId"
    ),
    entityGrowthMatrixById: indexBy(
      progressionEntityGrowthMatrix,
      "entityGrowthMatrixId"
    ),
    relicGrowthMatrixById: indexBy(
      progressionRelicGrowthMatrix,
      "relicGrowthMatrixId"
    ),
    orbiterGrowthMatrixById: indexBy(
      progressionOrbiterGrowthMatrix,
      "orbiterGrowthMatrixId"
    ),
    orbiterAbilityMatrixById: indexBy(
      progressionOrbiterAbilityMatrix,
      "orbiterAbilityMatrixId"
    ),
    bossThreatMatrixById: indexBy(
      progressionBossThreatMatrix,
      "bossThreatMatrixId"
    ),
    coreChemistryGrowthMatrixById: indexBy(
      progressionCoreChemistryGrowthMatrix,
      "coreChemistryGrowthMatrixId"
    ),
    coreScaleModelById: indexBy(
      progressionCoreScaleModel,
      "coreScaleModelId"
    )
  };

  return data;
}
