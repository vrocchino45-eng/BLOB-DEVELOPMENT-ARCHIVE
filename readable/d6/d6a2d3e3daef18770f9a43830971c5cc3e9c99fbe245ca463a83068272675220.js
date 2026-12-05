function row(label, value) {
  return `
    <div class="stack-row">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function statusRow(label, ok) {
  return `
    <div class="stack-row">
      <span>${label}</span>
      <strong>${ok ? "OK" : "Needs Work"}</strong>
    </div>
  `;
}

function section(title, body) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      ${body}
    </div>
  `;
}

function detailCard(title, fields) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      <div class="stack-list">
        ${fields
          .map(
            (field) => `
              <div class="stack-row">
                <span>${field.label}</span>
                <strong>${
                  Array.isArray(field.value)
                    ? field.value.join(", ")
                    : (field.value ?? "—")
                }</strong>
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function countOrbiterUnmatched(orbitersValidation) {
  const unmatched = orbitersValidation?.unmatchedOrbiterReferences || {};
  return Object.values(unmatched).reduce((sum, value) => {
    if (!Array.isArray(value)) return sum;
    return sum + value.length;
  }, 0);
}

function formatNumber(value, digits = 2) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(digits) : "—";
}

function progressRequirementRow(label, current, required) {
  const req = Number(required || 0);
  const cur = Number(current || 0);

  if (!req) {
    return {
      label,
      value: "Not required"
    };
  }

  return {
    label,
    value: `${formatNumber(cur)} / ${formatNumber(req)}`
  };
}

export function renderValidationTab(state, world) {
  const tab = state.get().workspace?.activeSubtabs?.validation || "status";

  const data = state.data || {};
  const chemistry = data.chemistry || {};
  const progression = data.progression || {};
  const validation = data.validation || {};
  const workbookManifest = data.workbookManifest || { totals: {}, sheets: [] };
  const workbookCoverage = data.workbookCoverage || {};
  const regionDossierValidation = validation.regionDossiers || {};

  const ecologyValidation = validation.ecology || {};
  const chemistryValidation = validation.chemistry || {};
  const orbitersValidation = validation.orbiters || {};
  const coresValidation = validation.cores || {};
  const progressionValidation = validation.progression || {};

  const progressionState = state.getProgressionState?.() || {};
const progressionCurrencies = progressionState.currencies || {};
const progressionTotals = progressionState.totals || {};
const currentGrowthMatrix = state.getResolvedGrowthMatrix?.() || null;
const nextGrowthMatrix = state.getResolvedNextGrowthMatrix?.() || null;
const currentScaleModel = state.getResolvedCoreScaleModel?.() || null;
const nextScaleModel = state.getResolvedNextCoreScaleModel?.() || null;
const activeBranchRule = state.getResolvedBranchRule?.() || null;
const activeCoreChemistryGrowth =
  state.getResolvedCoreChemistryGrowthMatrix?.() || null;
const activeAbilityEvolutionRows =
  state.getResolvedAbilityEvolutionRows?.() || [];
const activeOrbiterBondRows =
  state.getResolvedOrbiterBondProgressionRows?.() || [];

  const acts = data.acts || [];
  const regions = data.regions || [];
  const chambers = data.chambers || [];
  const worldRows = data.worldRows || [];

  const regionObjectives = data.regionObjectives || [];
  const regionIdentitySheets = data.regionIdentitySheets || [];
  const regionRiskMatrix = data.regionRiskMatrix || [];
  const regionTraversalModes = data.regionTraversalModes || [];
  const regionMicroclimates = data.regionMicroclimates || [];
  const visualLanguagePacks = data.visualLanguagePacks || [];
  const bandsPhases = data.bandsPhases || [];
  const puzzleLaws = data.puzzleLaws || [];
  const ambientEncounters = data.ambientEncounters || [];
  const routes = data.routes || {};
  const thresholdTypes = routes.thresholdTypes || [];
  const routeGates = routes.routeGates || [];

  const nutrients = chemistry.nutrients || [];
  const verbs = chemistry.verbs || [];
  const recipes = chemistry.recipes || [];
  const effects = chemistry.effects || [];
  const chemistryProgression = chemistry.chemistryProgression || [];
  const chemistryFailureStates = chemistry.chemistryFailureStates || [];
  const regionChemistry = chemistry.regionChemistry || [];
  const resourceRegionMap = chemistry.resourceRegionMap || [];

  const orbiters = data.orbiters || [];
  const orbiterLines = data.orbiterLines || [];
  const orbiterAbilities = data.orbiterAbilities || [];
  const orbiterRelations = data.orbiterRelations || [];
  const orbiterRites = data.orbiterRites || [];
  const orbiterEncounters = data.orbiterEncounters || [];
  const orbiterThresholdEncounters = data.orbiterThresholdEncounters || [];
  const orbiterGiftsCosts = data.orbiterGiftsCosts || [];
  const companionBonds = data.companionBonds || [];

  const entities = data.entitiesRegistry || [];
  const entityBehaviors = data.entityBehaviors || [];
  const regionEcology = data.regionEcology || [];
  const entityLifeCycles = data.entityLifeCycles || [];
  const entityVariants = data.entityVariants || [];
  const entityMutationPaths = data.entityMutationPaths || [];
  const entityFoodWebs = data.entityFoodWebs || [];
  const relics = data.relics || [];

  const cores = data.cores || [];
  const coreGrowth = data.coreGrowth || [];
  const playerAbilities = data.playerAbilities || [];
  const archetypePaths = data.archetypePaths || [];
  const bossThreats = data.bossThreats || [];
  const coreRivalLadders = data.coreRivalLadders || [];
  const rivalCoreEncounters = data.rivalCoreEncounters || [];
  const bossesByRegion = data.bossesByRegion || [];

  const controls = data.controls || [];
  const materials = data.materials || [];

  const growthMatrices = progression.growthMatrices || [];
  const growthBranchRules = progression.growthBranchRules || [];
  const interactionValueProfiles = progression.interactionValueProfiles || [];
  const abilityEvolution = progression.abilityEvolution || [];
  const orbiterBondProgression = progression.orbiterBondProgression || [];
  const progressionEventTypes = progression.progressionEventTypes || [];
  const archetypeEvolutionPaths = progression.archetypeEvolutionPaths || [];
  const entityGrowthMatrix = progression.entityGrowthMatrix || [];
  const relicGrowthMatrix = progression.relicGrowthMatrix || [];
  const orbiterGrowthMatrix = progression.orbiterGrowthMatrix || [];
  const orbiterAbilityMatrix = progression.orbiterAbilityMatrix || [];
  const bossThreatMatrix = progression.bossThreatMatrix || [];
  const coreChemistryGrowthMatrix = progression.coreChemistryGrowthMatrix || [];
  const coreScaleModel = progression.coreScaleModel || [];

  const unmatchedEcologyRegionRefs =
    ecologyValidation.unmatchedRegionReferences?.length || 0;
  const unmatchedHardEntityRefs =
    ecologyValidation.unmatchedHardEntityReferences?.length || 0;
  const unmatchedSoftEntityExamples =
    ecologyValidation.unmatchedSoftEntityExamples?.length || 0;
  const unmatchedHardRelicRefs =
    ecologyValidation.unmatchedHardRelicReferences?.length || 0;
  const unmatchedSoftRelicRefs =
    ecologyValidation.unmatchedSoftRelicReferences?.length || 0;

  const unmatchedChemistryRegionRefs =
    chemistryValidation.unmatchedRegionReferences?.length || 0;
  const unmatchedOrbiterRefs = countOrbiterUnmatched(orbitersValidation);
  const unmatchedProgressionRefs =
    progressionValidation.unmatchedReferences?.length || 0;
  const progressionFailingChecks = progressionValidation.failingChecks || [];

  const entityInstances = world?.getEntityCount?.() ?? 0;
  const orbiterInstances = world?.getOrbiterCount?.() ?? 0;

  const extendedWorldRegistryCount =
    regionObjectives.length +
    regionIdentitySheets.length +
    regionRiskMatrix.length +
    regionTraversalModes.length +
    regionMicroclimates.length +
    visualLanguagePacks.length +
    bandsPhases.length +
    puzzleLaws.length +
    ambientEncounters.length;

  const progressionRegistryCount =
    growthMatrices.length +
    growthBranchRules.length +
    interactionValueProfiles.length +
    abilityEvolution.length +
    orbiterBondProgression.length +
    progressionEventTypes.length +
    archetypeEvolutionPaths.length +
    entityGrowthMatrix.length +
    relicGrowthMatrix.length +
    orbiterGrowthMatrix.length +
    orbiterAbilityMatrix.length +
    bossThreatMatrix.length +
    coreChemistryGrowthMatrix.length +
    coreScaleModel.length;

  const worldBackboneOk =
    acts.length > 0 &&
    regions.length > 0 &&
    chambers.length > 0 &&
    worldRows.length > 0;

  const extendedWorldOk =
    regionObjectives.length > 0 &&
    regionIdentitySheets.length > 0 &&
    regionRiskMatrix.length > 0 &&
    regionTraversalModes.length > 0 &&
    regionMicroclimates.length > 0 &&
    visualLanguagePacks.length > 0 &&
    bandsPhases.length > 0 &&
    puzzleLaws.length > 0 &&
    ambientEncounters.length > 0;

  const chemistryOk =
    nutrients.length > 0 &&
    verbs.length > 0 &&
    recipes.length > 0 &&
    effects.length > 0 &&
    regionChemistry.length > 0;

  const orbiterPipelineOk =
    orbiters.length > 0 &&
    orbiterAbilities.length > 0 &&
    unmatchedOrbiterRefs === 0;

  const ecologyBackboneOk =
    entities.length > 0 &&
    entityBehaviors.length > 0 &&
    regionEcology.length > 0;

  const ecologySupportOk =
    entityLifeCycles.length > 0 &&
    entityVariants.length > 0 &&
    entityMutationPaths.length > 0 &&
    entityFoodWebs.length > 0 &&
    relics.length > 0;

  const ecologyHardRefOk =
    unmatchedHardEntityRefs === 0 && unmatchedHardRelicRefs === 0;

  const corePipelineOk =
    cores.length > 0 &&
    coreGrowth.length > 0 &&
    playerAbilities.length > 0 &&
    bossThreats.length > 0 &&
    coreRivalLadders.length > 0 &&
    rivalCoreEncounters.length > 0 &&
    bossesByRegion.length > 0;

  const coreValidationFileOk =
    Number(coresValidation.playerAbilityCount || 0) === playerAbilities.length &&
    Number(coresValidation.coreGrowthCount || 0) === coreGrowth.length &&
    Number(coresValidation.archetypePathCount || 0) === archetypePaths.length &&
    Number(coresValidation.bossThreatCount || 0) === bossThreats.length &&
    Number(coresValidation.coreRivalLadderCount || 0) === coreRivalLadders.length &&
    Number(coresValidation.rivalCoreEncounterCount || 0) === rivalCoreEncounters.length &&
    Number(coresValidation.bossesByRegionCount || 0) === bossesByRegion.length;

  const progressionPipelineOk =
    growthMatrices.length > 0 &&
    interactionValueProfiles.length > 0 &&
    abilityEvolution.length > 0 &&
    orbiterBondProgression.length > 0 &&
    archetypeEvolutionPaths.length > 0 &&
    coreChemistryGrowthMatrix.length > 0 &&
    coreScaleModel.length > 0;

  const progressionValidationOk = progressionFailingChecks.length === 0;

  const expectedCounts = progressionValidation.expectedCounts || {};

  if (tab === "data") {
    return `
      <div class="group">
        <h3>Validation Data</h3>

        <div class="stack-list">
          ${row("Workbook Sheets", workbookManifest.totals?.totalSheets ?? workbookManifest.sheets?.length ?? 0)}
          ${row("Workbook Rows", workbookManifest.totals?.totalRows ?? 0)}
          ${row("Registry Active Sheets", workbookManifest.totals?.byStatus?.registry_active ?? 0)}
          ${row("Dossier Indexed Sheets", workbookManifest.totals?.byStatus?.dossier_indexed ?? 0)}
          ${row("Staged / Unpromoted Sheets", workbookCoverage.unpromotedSheets?.length ?? 0)}
          ${row("Region Dossiers", regionDossierValidation.dossierCount ?? data.regionDossiers?.length ?? 0)}

          ${row("Acts", acts.length)}
          ${row("World Rows", worldRows.length)}
          ${row("Regions", regions.length)}
          ${row("Chambers", chambers.length)}

          ${row("Region Objectives", regionObjectives.length)}
          ${row("Region Identity Sheets", regionIdentitySheets.length)}
          ${row("Region Risk Matrix", regionRiskMatrix.length)}
          ${row("Region Traversal Modes", regionTraversalModes.length)}
          ${row("Region Microclimates", regionMicroclimates.length)}
          ${row("Visual Language Packs", visualLanguagePacks.length)}
          ${row("Bands / Phases", bandsPhases.length)}
          ${row("Puzzle Laws", puzzleLaws.length)}
          ${row("Ambient Encounters", ambientEncounters.length)}
          ${row("Threshold Types", thresholdTypes.length)}
          ${row("Route Gates", routeGates.length)}

          ${row("Nutrients", nutrients.length)}
          ${row("Verbs", verbs.length)}
          ${row("Recipes", recipes.length)}
          ${row("Effects", effects.length)}
          ${row("Chemistry Progression", chemistryProgression.length)}
          ${row("Chemistry Failure States", chemistryFailureStates.length)}
          ${row("Region Chemistry Rows", regionChemistry.length)}
          ${row("Resource Region Rows", resourceRegionMap.length)}
          ${row("Unmatched Chemistry Region Refs", unmatchedChemistryRegionRefs)}

          ${row("Orbiters", orbiters.length)}
          ${row("Orbiter Lines", orbiterLines.length)}
          ${row("Orbiter Abilities", orbiterAbilities.length)}
          ${row("Orbiter Relations", orbiterRelations.length)}
          ${row("Orbiter Rites", orbiterRites.length)}
          ${row("Orbiter Encounters", orbiterEncounters.length)}
          ${row("Orbiter Threshold Encounters", orbiterThresholdEncounters.length)}
          ${row("Orbiter Gifts / Costs", orbiterGiftsCosts.length)}
          ${row("Companion Bonds", companionBonds.length)}
          ${row("Unmatched Orbiter Refs", unmatchedOrbiterRefs)}

          ${row("Entities", entities.length)}
          ${row("Entity Behaviors", entityBehaviors.length)}
          ${row("Region Ecology Rows", regionEcology.length)}
          ${row("Entity Life Cycles", entityLifeCycles.length)}
          ${row("Entity Variants", entityVariants.length)}
          ${row("Entity Mutation Paths", entityMutationPaths.length)}
          ${row("Entity Food Webs", entityFoodWebs.length)}
          ${row("Relics", relics.length)}
          ${row("Unmatched Ecology Region Refs", unmatchedEcologyRegionRefs)}
          ${row("Unmatched Hard Entity Refs", unmatchedHardEntityRefs)}
          ${row("Unmatched Soft Entity Examples", unmatchedSoftEntityExamples)}
          ${row("Unmatched Hard Relic Refs", unmatchedHardRelicRefs)}
          ${row("Unmatched Soft Relic Refs", unmatchedSoftRelicRefs)}

          ${row("Cores", cores.length)}
          ${row("Core Growth States", coreGrowth.length)}
          ${row("Player Abilities", playerAbilities.length)}
          ${row("Archetype Paths", archetypePaths.length)}
          ${row("Boss Threats", bossThreats.length)}
          ${row("Core Rival Ladders", coreRivalLadders.length)}
          ${row("Rival Core Encounters", rivalCoreEncounters.length)}
          ${row("Bosses By Region", bossesByRegion.length)}

          ${row("Growth Matrices", growthMatrices.length)}
          ${row("Growth Branch Rules", growthBranchRules.length)}
          ${row("Interaction Value Profiles", interactionValueProfiles.length)}
          ${row("Ability Evolution", abilityEvolution.length)}
          ${row("Orbiter Bond Progression", orbiterBondProgression.length)}
          ${row("Progression Event Types", progressionEventTypes.length)}
          ${row("Archetype Evolution Paths", archetypeEvolutionPaths.length)}
          ${row("Entity Growth Matrix", entityGrowthMatrix.length)}
          ${row("Relic Growth Matrix", relicGrowthMatrix.length)}
          ${row("Orbiter Growth Matrix", orbiterGrowthMatrix.length)}
          ${row("Orbiter Ability Matrix", orbiterAbilityMatrix.length)}
          ${row("Boss Threat Matrix", bossThreatMatrix.length)}
          ${row("Core Chemistry Growth Matrix", coreChemistryGrowthMatrix.length)}
          ${row("Core Scale Model", coreScaleModel.length)}
          ${row("Progression Failing Checks", progressionFailingChecks.length)}
          ${row("Unmatched Progression Refs", unmatchedProgressionRefs)}

          ${row("Controls", controls.length)}
          ${row("Materials", materials.length)}

          ${row("Live Entity Instances", entityInstances)}
          ${row("Live Orbiter Instances", orbiterInstances)}
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Validation Status</h3>

      ${section(
        "Active Scope",
        `
          <div class="stack-list">
            ${row("Active Act", state.getActiveAct?.()?.name || state.getActiveAct?.()?.actId || "—")}
            ${row("Active Region", state.getActiveRegion?.()?.name || "—")}
            ${row("Active Chamber", state.getActiveChamber?.()?.name || "—")}
          </div>
        `
      )}

      ${section(
        "Health",
        `
          <div class="stack-list">
            ${statusRow("Workbook Manifest", (workbookManifest.sheets?.length || 0) > 0)}
            ${statusRow("Region Dossiers", (regionDossierValidation.dossierCount || data.regionDossiers?.length || 0) === regions.length)}
            ${statusRow("World Backbone", worldBackboneOk)}
            ${statusRow("Extended World Registries", extendedWorldOk)}
            ${statusRow("Chemistry Loaded", chemistryOk)}
            ${statusRow("Orbiter Pipeline", orbiterPipelineOk)}
            ${statusRow("Ecology Backbone", ecologyBackboneOk)}
            ${statusRow("Ecology Support Registries", ecologySupportOk)}
            ${statusRow("Ecology Hard Ref Health", ecologyHardRefOk)}
            ${statusRow("Core Pipeline", corePipelineOk)}
            ${statusRow("Core Validation File", coreValidationFileOk)}
            ${statusRow("Progression Pipeline", progressionPipelineOk)}
            ${statusRow("Progression Validation File", progressionValidationOk)}
            ${statusRow("Runtime Ecology Live", entityInstances > 0)}
            ${statusRow("Runtime Orbiters Live", orbiterInstances > 0)}
          </div>
        `
      )}

      ${section(
        "Quick Totals",
        `
          <div class="stack-list">
            ${row("Workbook Sheets", workbookManifest.totals?.totalSheets ?? 0)}
            ${row("Workbook Rows", workbookManifest.totals?.totalRows ?? 0)}
            ${row("Region Dossiers", regionDossierValidation.dossierCount ?? 0)}
            ${row("World Registry Rows", acts.length + worldRows.length + regions.length + chambers.length)}
            ${row("Extended World Rows", extendedWorldRegistryCount)}
            ${row("Chemistry Rows", nutrients.length + verbs.length + recipes.length + effects.length + chemistryProgression.length + chemistryFailureStates.length + regionChemistry.length + resourceRegionMap.length)}
            ${row("Orbiter Rows", orbiters.length + orbiterLines.length + orbiterAbilities.length + orbiterRelations.length + orbiterRites.length + orbiterEncounters.length + orbiterThresholdEncounters.length + orbiterGiftsCosts.length + companionBonds.length)}
            ${row("Ecology Rows", entities.length + entityBehaviors.length + regionEcology.length + entityLifeCycles.length + entityVariants.length + entityMutationPaths.length + entityFoodWebs.length + relics.length)}
            ${row("Core Rows", cores.length + coreGrowth.length + playerAbilities.length + archetypePaths.length + bossThreats.length + coreRivalLadders.length + rivalCoreEncounters.length + bossesByRegion.length)}
            ${row("Progression Rows", progressionRegistryCount)}
          </div>
        `
      )}

      ${detailCard("Progression Registry Status", [
        { label: "Growth Matrices", value: `${growthMatrices.length} / ${expectedCounts.growthMatrixCount ?? "—"}` },
        { label: "Ability Evolution", value: `${abilityEvolution.length} / ${expectedCounts.abilityEvolutionCount ?? "—"}` },
        { label: "Archetype Evolution Paths", value: `${archetypeEvolutionPaths.length} / ${expectedCounts.archetypeEvolutionPathCount ?? "—"}` },
        { label: "Entity Growth Matrix", value: `${entityGrowthMatrix.length} / ${expectedCounts.entityGrowthMatrixCount ?? "—"}` },
        { label: "Relic Growth Matrix", value: `${relicGrowthMatrix.length} / ${expectedCounts.relicGrowthMatrixCount ?? "—"}` },
        { label: "Orbiter Growth Matrix", value: `${orbiterGrowthMatrix.length} / ${expectedCounts.orbiterGrowthMatrixCount ?? "—"}` },
        { label: "Orbiter Ability Matrix", value: `${orbiterAbilityMatrix.length} / ${expectedCounts.orbiterAbilityMatrixCount ?? "—"}` },
        { label: "Boss Threat Matrix", value: `${bossThreatMatrix.length} / ${expectedCounts.bossThreatMatrixCount ?? "—"}` },
        { label: "Core Chemistry Growth Matrix", value: `${coreChemistryGrowthMatrix.length} / ${expectedCounts.coreChemistryGrowthMatrixCount ?? "—"}` },
        { label: "Core Scale Model", value: `${coreScaleModel.length} / ${expectedCounts.coreScaleModelCount ?? "—"}` }
      ])}

      ${progressionFailingChecks.length
        ? detailCard(
            "Progression Failing Checks",
            progressionFailingChecks.map((item) => ({
              label: item.field || "Check",
              value: `actual ${item.actual ?? 0} / expected ${item.expected ?? 0}`
            }))
          )
        : '<div class="group" style="margin-top:16px;"><h3>Progression Failing Checks</h3><p class="subtle">No progression count mismatches detected.</p></div>'}

      ${detailCard("Runtime Progression Snapshot", [
  {
    label: "Current Growth Matrix",
    value:
      currentGrowthMatrix?.growthStateName ||
      currentGrowthMatrix?.growthStateId ||
      "—"
  },
  {
    label: "Next Growth Matrix",
    value:
      nextGrowthMatrix?.growthStateName ||
      nextGrowthMatrix?.growthStateId ||
      "—"
  },
  {
    label: "Current Scale Model",
    value:
      currentScaleModel?.scaleLabel ||
      currentScaleModel?.growthStateName ||
      "—"
  },
  {
    label: "Next Scale Model",
    value:
      nextScaleModel?.scaleLabel ||
      nextScaleModel?.growthStateName ||
      "—"
  },
  {
    label: "Growth Progress Ratio",
    value: formatNumber(progressionState.growthProgressRatio ?? 0)
  },
  {
    label: "Active Branch Rule",
    value: activeBranchRule?.branchName || "—"
  },
  {
    label: "Chemistry Use Pattern",
    value: activeCoreChemistryGrowth?.chemistryUsePattern || "—"
  },
  {
    label: "Active Ability Evolution Rows",
    value: activeAbilityEvolutionRows.length
  },
  {
    label: "Active Orbiter Bond Rows",
    value: activeOrbiterBondRows.length
  }
])}

${detailCard("Live Progression Currencies", [
  { label: "Mass", value: formatNumber(progressionCurrencies.mass ?? 0) },
  { label: "Structure", value: formatNumber(progressionCurrencies.structure ?? 0) },
  { label: "Resonance", value: formatNumber(progressionCurrencies.resonance ?? 0) },
  { label: "Memory", value: formatNumber(progressionCurrencies.memory ?? 0) },
  { label: "Pressure", value: formatNumber(progressionCurrencies.pressure ?? 0) },
  { label: "Bloom", value: formatNumber(progressionCurrencies.bloom ?? 0) }
])}


${detailCard("Live Progression Totals", [
  {
    label: "Physical Growth",
    value: formatNumber(progressionTotals.physicalGrowth ?? 0)
  },
  {
    label: "Ability Growth",
    value: formatNumber(progressionTotals.abilityGrowth ?? 0)
  },
  {
    label: "Orbiter Growth",
    value: formatNumber(progressionTotals.orbiterGrowth ?? 0)
  },
  {
    label: "Absorbed Entities",
    value: formatNumber(progressionTotals.absorbedEntities ?? 0, 0)
  },
  {
    label: "Absorbed Relics",
    value: formatNumber(progressionTotals.absorbedRelics ?? 0, 0)
  },
  {
    label: "Absorbed Nutrients",
    value: formatNumber(progressionTotals.absorbedNutrients ?? 0, 0)
  },
  {
    label: "Recipes Completed",
    value: formatNumber(progressionTotals.recipesCompleted ?? 0, 0)
  },
  {
    label: "Boss Defeats",
    value: formatNumber(progressionTotals.bossDefeats ?? 0, 0)
  },
  {
    label: "Rival Survivals",
    value: formatNumber(progressionTotals.rivalSurvivals ?? 0, 0)
  },
  {
    label: "Ability Successes",
    value: formatNumber(progressionTotals.abilitySuccesses ?? 0, 0)
  }
])}

${nextGrowthMatrix
  ? detailCard("Next Growth Requirements", [
      progressRequirementRow(
        "Mass",
        progressionCurrencies.mass,
        nextGrowthMatrix.requiredMass
      ),
      progressRequirementRow(
        "Structure",
        progressionCurrencies.structure,
        nextGrowthMatrix.requiredStructure
      ),
      progressRequirementRow(
        "Resonance",
        progressionCurrencies.resonance,
        nextGrowthMatrix.requiredResonance
      ),
      progressRequirementRow(
        "Memory",
        progressionCurrencies.memory,
        nextGrowthMatrix.requiredMemory
      ),
      progressRequirementRow(
        "Pressure",
        progressionCurrencies.pressure,
        nextGrowthMatrix.requiredPressure
      ),
      progressRequirementRow(
        "Bloom",
        progressionCurrencies.bloom,
        nextGrowthMatrix.requiredBloom
      ),
      progressRequirementRow(
        "Ability Successes",
        progressionTotals.abilitySuccesses,
        nextGrowthMatrix.requiredAbilitySuccesses
      ),
      progressRequirementRow(
        "Absorptions",
        (Number(progressionTotals.absorbedEntities || 0) +
          Number(progressionTotals.absorbedNutrients || 0)),
        nextGrowthMatrix.requiredAbsorptions
      ),
      progressRequirementRow(
        "Recipes Completed",
        progressionTotals.recipesCompleted,
        nextGrowthMatrix.requiredRecipesCompleted
      ),
      progressRequirementRow(
        "Rival Survivals",
        progressionTotals.rivalSurvivals,
        nextGrowthMatrix.requiredRivalSurvivals
      ),
      progressRequirementRow(
        "Boss Defeats",
        progressionTotals.bossDefeats,
        nextGrowthMatrix.requiredBossDefeats
      ),
      {
        label: "Body Change",
        value: nextGrowthMatrix.bodyChange || "—"
      },
      {
        label: "Ability Slot Unlock",
        value: nextGrowthMatrix.abilitySlotUnlock ?? "—"
      },
      {
        label: "Orbiter Slot Unlock",
        value: nextGrowthMatrix.orbiterSlotUnlock ?? "—"
      }
    ])
  : '<div class="group" style="margin-top:16px;"><h3>Next Growth Requirements</h3><p class="subtle">No next growth matrix resolved.</p></div>'}
    </div>
  `;
}
