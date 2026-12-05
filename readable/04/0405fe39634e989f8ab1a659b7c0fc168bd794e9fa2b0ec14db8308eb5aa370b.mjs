import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildProgressionRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const growthMatrixStagesSheet = firstSheetRows(sheets, ["Growth_Matrix_Stages"]);
const growthBranchRulesSheet = firstSheetRows(sheets, ["Growth_Branch_Rules"]);
const interactionValueProfilesSheet = firstSheetRows(sheets, ["Interaction_Value_Profiles"]);
const abilityEvolutionSheet = firstSheetRows(sheets, ["Ability_Evolution"]);
const orbiterBondProgressionSheet = firstSheetRows(sheets, ["Orbiter_Bond_Progression"]);
const progressionEventTypesSheet = firstSheetRows(sheets, ["Progression_Event_Types"]);
const archetypeEvolutionPathsSheet = firstSheetRows(sheets, ["Archetype_Evolution_Paths"]);
const entityGrowthMatrixSheet = firstSheetRows(sheets, ["Entity_Growth_Matrix"]);
const relicGrowthMatrixSheet = firstSheetRows(sheets, ["Relic_Growth_Matrix"]);
const orbiterGrowthMatrixSheet = firstSheetRows(sheets, ["Orbiter_Growth_Matrix"]);
const orbiterAbilityMatrixSheet = firstSheetRows(sheets, ["Orbiter_Ability_Matrix"]);
const bossThreatMatrixSheet = firstSheetRows(sheets, ["Boss_Threat_Matrix"]);
const coreChemistryGrowthMatrixSheet = firstSheetRows(sheets, ["Core_Chemistry_Growth_Matrix"]);
const coreScaleModelSheet = firstSheetRows(sheets, ["Core_Scale_Model"]);

ensureDir(outDir);

const growthMatrices = buildGrowthMatrices(growthMatrixStagesSheet);
const growthBranchRules = buildGrowthBranchRules(growthBranchRulesSheet);
const interactionValueProfiles = buildInteractionValueProfiles(interactionValueProfilesSheet);
const abilityEvolution = buildAbilityEvolution(abilityEvolutionSheet);
const orbiterBondProgression = buildOrbiterBondProgression(orbiterBondProgressionSheet);
const progressionEventTypes = buildProgressionEventTypes(progressionEventTypesSheet);
const archetypeEvolutionPaths = buildArchetypeEvolutionPaths(archetypeEvolutionPathsSheet);
const entityGrowthMatrix = buildEntityGrowthMatrix(entityGrowthMatrixSheet);
const relicGrowthMatrix = buildRelicGrowthMatrix(relicGrowthMatrixSheet);
const orbiterGrowthMatrix = buildOrbiterGrowthMatrix(orbiterGrowthMatrixSheet);
const orbiterAbilityMatrix = buildOrbiterAbilityMatrix(orbiterAbilityMatrixSheet);
const bossThreatMatrix = buildBossThreatMatrix(bossThreatMatrixSheet);
const coreChemistryGrowthMatrix = buildCoreChemistryGrowthMatrix(coreChemistryGrowthMatrixSheet);
const coreScaleModel = buildCoreScaleModel(coreScaleModelSheet);

const validation = buildValidation({
  growthMatrices,
  growthBranchRules,
  interactionValueProfiles,
  abilityEvolution,
  orbiterBondProgression,
  progressionEventTypes,
  archetypeEvolutionPaths,
  entityGrowthMatrix,
  relicGrowthMatrix,
  orbiterGrowthMatrix,
  orbiterAbilityMatrix,
  bossThreatMatrix,
  coreChemistryGrowthMatrix,
  coreScaleModel
});

writeJson(path.join(outDir, "growthMatrices.registry.json"), growthMatrices);
writeJson(path.join(outDir, "growthBranchRules.registry.json"), growthBranchRules);
writeJson(path.join(outDir, "interactionValueProfiles.registry.json"), interactionValueProfiles);
writeJson(path.join(outDir, "abilityEvolution.registry.json"), abilityEvolution);
writeJson(path.join(outDir, "orbiterBondProgression.registry.json"), orbiterBondProgression);
writeJson(path.join(outDir, "progressionEventTypes.registry.json"), progressionEventTypes);
writeJson(path.join(outDir, "archetypeEvolutionPaths.registry.json"), archetypeEvolutionPaths);
writeJson(path.join(outDir, "entityGrowthMatrix.registry.json"), entityGrowthMatrix);
writeJson(path.join(outDir, "relicGrowthMatrix.registry.json"), relicGrowthMatrix);
writeJson(path.join(outDir, "orbiterGrowthMatrix.registry.json"), orbiterGrowthMatrix);
writeJson(path.join(outDir, "orbiterAbilityMatrix.registry.json"), orbiterAbilityMatrix);
writeJson(path.join(outDir, "bossThreatMatrix.registry.json"), bossThreatMatrix);
writeJson(path.join(outDir, "coreChemistryGrowthMatrix.registry.json"), coreChemistryGrowthMatrix);
writeJson(path.join(outDir, "coreScaleModel.registry.json"), coreScaleModel);
writeJson(path.join(outDir, "progression.validation.json"), validation);

console.log(`Generated growth matrices: ${growthMatrices.length}`);
console.log(`Generated growth branch rules: ${growthBranchRules.length}`);
console.log(`Generated interaction value profiles: ${interactionValueProfiles.length}`);
console.log(`Generated ability evolution rows: ${abilityEvolution.length}`);
console.log(`Generated orbiter bond progression rows: ${orbiterBondProgression.length}`);
console.log(`Generated progression event types: ${progressionEventTypes.length}`);
console.log(`Generated archetype evolution paths: ${archetypeEvolutionPaths.length}`);
console.log(`Generated entity growth matrix rows: ${entityGrowthMatrix.length}`);
console.log(`Generated relic growth matrix rows: ${relicGrowthMatrix.length}`);
console.log(`Generated orbiter growth matrix rows: ${orbiterGrowthMatrix.length}`);
console.log(`Generated orbiter ability matrix rows: ${orbiterAbilityMatrix.length}`);
console.log(`Generated boss threat matrix rows: ${bossThreatMatrix.length}`);
console.log(`Generated core chemistry growth matrix rows: ${coreChemistryGrowthMatrix.length}`);
console.log(`Generated core scale model rows: ${coreScaleModel.length}`);

function getSheetRows(allSheets, sheetName) {
  const sheet = allSheets[sheetName];
  if (!sheet) return [];
  if (Array.isArray(sheet.rows)) return sheet.rows;
  if (Array.isArray(sheet.rawRows)) return sheet.rawRows;
  return [];
}

function firstSheetRows(allSheets, names) {
  for (const name of names) {
    const rows = getSheetRows(allSheets, name);
    if (rows.length) return rows;
  }
  return [];
}

function readFirst(row, keys, fallback = "") {
  for (const key of keys) {
    const value = row?.[key];
    if (value != null && String(value).trim() !== "") {
      return value;
    }
  }
  return fallback;
}

function buildGrowthMatrices(rows) {
  return rows
    .map((row, index) => {
      const growthStateName = clean(
        readFirst(row, [
          "growth_state_name",
          "state_name",
          "growth_state",
          "displayName",
          "display_name",
          "name"
        ])
      );
      if (!growthStateName) return null;

      return {
        growthMatrixId:
          clean(readFirst(row, ["growth_matrix_id", "matrixId", "matrix_id"])) ||
          `GMX-${String(index + 1).padStart(3, "0")}`,
        growthStateId:
          clean(readFirst(row, ["growth_state_id", "state_id", "growthStateId", "stateId", "id"])) ||
          slug(growthStateName),
        growthStateName,
        stageIndex: toNumber(readFirst(row, ["stage_index", "stageIndex", "stage", "order"]), index + 1),
        scaleTier: clean(readFirst(row, ["scale_tier", "scaleTier", "sizeBandName", "scale_label", "scaleLabel"])),
        physicalScaleMin: toNumber(readFirst(row, ["physical_scale_min", "physicalScaleMin", "localPlayerMeshScaleMin"])),
        physicalScaleMax: toNumber(readFirst(row, ["physical_scale_max", "physicalScaleMax", "localPlayerMeshScaleMax"])),
        requiredMass: toNumber(readFirst(row, ["required_mass", "reqMass", "massRequired"])),
        requiredStructure: toNumber(readFirst(row, ["required_structure", "reqStructure", "structureRequired"])),
        requiredResonance: toNumber(readFirst(row, ["required_resonance", "reqResonance", "resonanceRequired"])),
        requiredMemory: toNumber(readFirst(row, ["required_memory", "reqMemory", "memoryRequired"])),
        requiredPressure: toNumber(readFirst(row, ["required_pressure", "reqPressure", "pressureRequired"])),
        requiredBloom: toNumber(readFirst(row, ["required_bloom", "reqBloom", "bloomRequired"])),
        requiredAbilitySuccesses: toNumber(readFirst(row, ["required_ability_successes", "abilitySuccessesRequired"])),
        requiredAbsorptions: toNumber(readFirst(row, ["required_absorptions", "absorptionsRequired"])),
        requiredRecipesCompleted: toNumber(readFirst(row, ["required_recipes_completed", "recipesCompletedRequired"])),
        requiredRivalSurvivals: toNumber(readFirst(row, ["required_rival_survivals", "rivalSurvivalsRequired"])),
        requiredBossDefeats: toNumber(readFirst(row, ["required_boss_defeats", "bossDefeatsRequired"])),
        bodyChange: clean(readFirst(row, ["body_change", "bodyChange", "physicalChange"])),
        abilitySlotUnlock: toNumber(readFirst(row, ["ability_slot_unlock", "abilitySlots", "abilitySlotCount"])),
        orbiterSlotUnlock: toNumber(readFirst(row, ["orbiter_slot_unlock", "orbiterSlots", "orbiterSlotCount"])),
        growthFocus: clean(readFirst(row, ["growthFocus", "growth_focus"])),
        primaryArchetypeLean: clean(readFirst(row, ["primaryArchetypeLean", "primary_archetype_lean"])),
        condition1: clean(readFirst(row, ["condition1", "condition_1"])),
        condition2: clean(readFirst(row, ["condition2", "condition_2"])),
        implementationStatus: clean(readFirst(row, ["implementationStatus", "implementation_status"])),
        validationStatus: clean(readFirst(row, ["validationStatus", "validation_status"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Growth_Matrix_Stages",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildGrowthBranchRules(rows) {
  return rows
    .map((row, index) => {
      const branchRuleId =
        clean(readFirst(row, ["branch_rule_id", "branchRuleId", "branchId", "id"])) ||
        `GBR-${String(index + 1).padStart(3, "0")}`;

      const branchName =
        clean(readFirst(row, ["branch_name", "branchName", "branch", "resultMood", "result_mood"])) ||
        titleFromSlug(branchRuleId);

      if (!branchRuleId && !branchName) return null;

      return {
        branchRuleId,
        branchName,
        dominantCurrency: clean(readFirst(row, ["dominant_currency", "dominantCurrency"])),
        secondaryCurrency: clean(readFirst(row, ["secondary_currency", "secondaryCurrency"])),
        resultMood: clean(readFirst(row, ["result_mood", "resultMood"])),
        resultTraversalBias: clean(readFirst(row, ["result_traversal_bias", "resultTraversalBias"])),
        resultPressureBias: clean(readFirst(row, ["result_pressure_bias", "resultPressureBias"])),
        bodyLean: clean(readFirst(row, ["body_lean", "bodyLean"])),
        abilityLean: clean(readFirst(row, ["ability_lean", "abilityLean"])),
        orbiterLean: clean(readFirst(row, ["orbiter_lean", "orbiterLean"])),
        preferredArchetypes: splitMulti(
          readFirst(row, ["preferred_archetypes", "preferredArchetypes", "linkedArchetypes", "linked_archetypes"])
        ),
        implementationStatus: clean(readFirst(row, ["implementationStatus", "implementation_status"])),
        validationStatus: clean(readFirst(row, ["validationStatus", "validation_status"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Growth_Branch_Rules",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildInteractionValueProfiles(rows) {
  return rows
    .map((row, index) => {
      const interactionValueProfileId =
        clean(readFirst(row, ["interaction_value_profile_id", "interactionValueProfileId", "profileId", "profile_id", "id"])) ||
        `IVP-${String(index + 1).padStart(3, "0")}`;

      const profileName =
        clean(readFirst(row, ["profile_name", "profileName", "match_name", "target_name", "targetName", "matchValue", "match_value", "name"])) ||
        titleFromSlug(interactionValueProfileId);

      if (!interactionValueProfileId && !profileName) return null;

      return {
        interactionValueProfileId,
        profileName,
        interactionKind: clean(readFirst(row, ["interaction_kind", "interactionKind", "kind"])),
        targetType: clean(readFirst(row, ["target_type", "targetType", "kind"])),
        targetId: clean(readFirst(row, ["target_id", "targetId"])),
        targetName: clean(readFirst(row, ["target_name", "targetName", "matchValue", "match_value"])) || profileName,
        matchField: clean(readFirst(row, ["match_field", "matchField"])),
        matchValue: clean(readFirst(row, ["match_value", "matchValue"])),
        eventType: clean(readFirst(row, ["event_type", "eventType"])),
        massYield: toNumber(readFirst(row, ["mass_yield", "massYield", "mass"])),
        structureYield: toNumber(readFirst(row, ["structure_yield", "structureYield", "structure"])),
        resonanceYield: toNumber(readFirst(row, ["resonance_yield", "resonanceYield", "resonance"])),
        memoryYield: toNumber(readFirst(row, ["memory_yield", "memoryYield", "memory"])),
        pressureYield: toNumber(readFirst(row, ["pressure_yield", "pressureYield", "pressure"])),
        bloomYield: toNumber(readFirst(row, ["bloom_yield", "bloomYield", "bloom"])),
        physicalGrowthYield: toNumber(readFirst(row, ["physical_growth_yield", "physicalGrowthYield", "physicalYield", "physical_yield"])),
        abilityGrowthYield: toNumber(readFirst(row, ["ability_growth_yield", "abilityGrowthYield", "abilityYield", "ability_yield"])),
        orbiterGrowthYield: toNumber(readFirst(row, ["orbiter_growth_yield", "orbiterGrowthYield", "orbiterAffinityYield", "orbiter_affinity_yield"])),
        riskYield: toNumber(readFirst(row, ["risk_yield", "riskYield", "risk"])),
        tags: splitMulti(readFirst(row, ["tags", "tagList", "tag_list"])),
        abilityYield: clean(readFirst(row, ["abilityYield", "ability_yield"])),
        orbiterAffinityYield: clean(readFirst(row, ["orbiterAffinityYield", "orbiter_affinity_yield"])),
        successCondition: clean(readFirst(row, ["success_condition", "successCondition"])),
        implementationStatus: clean(readFirst(row, ["implementationStatus", "implementation_status"])),
        validationStatus: clean(readFirst(row, ["validationStatus", "validation_status"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Interaction_Value_Profiles",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildAbilityEvolution(rows) {
  return rows
    .map((row, index) => {
      const abilityName = clean(readFirst(row, ["ability_name", "abilityName", "name"]));
      if (!abilityName) return null;

      return {
        abilityEvolutionId:
          clean(readFirst(row, ["ability_evolution_id", "abilityEvolutionId", "id"])) ||
          `AEV-${String(index + 1).padStart(3, "0")}`,
        abilityId: clean(readFirst(row, ["ability_id", "abilityId"])) || slug(abilityName),
        abilityName,
        firstGrowthState: clean(readFirst(row, ["firstGrowthState", "first_growth_state"])),
        archetypeLean: clean(readFirst(row, ["archetypeLean", "archetype_lean"])),
        primaryCurrency: clean(readFirst(row, ["primaryCurrency", "primary_currency"])),
        secondaryCurrency: clean(readFirst(row, ["secondaryCurrency", "secondary_currency"])),
        successMetric: clean(readFirst(row, ["successMetric", "success_metric"])),
        tier2Threshold: clean(readFirst(row, ["tier2Threshold", "tier_2_threshold"])),
        tier3Threshold: clean(readFirst(row, ["tier3Threshold", "tier_3_threshold"])),
        baseEffect: clean(readFirst(row, ["baseEffect", "base_effect"])),
        evolvedEffect: clean(readFirst(row, ["evolvedEffect", "evolved_effect"])),
        masteredEffect: clean(readFirst(row, ["masteredEffect", "mastered_effect"])),
        implementationStatus: clean(readFirst(row, ["implementationStatus", "implementation_status"])),
        validationStatus: clean(readFirst(row, ["validationStatus", "validation_status"])),
        notes: clean(readFirst(row, ["notes", "notes_2", "summary", "description"])),
        sourceSheet: "Ability_Evolution",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildOrbiterBondProgression(rows) {
  return rows
    .map((row, index) => {
      const orbiterName = clean(readFirst(row, ["orbiter_name", "orbiter_line", "orbiter_id", "orbiterLine", "orbiterName"]));
      if (!orbiterName) return null;

      return {
        orbiterBondProgressionId:
          clean(readFirst(row, ["orbiter_bond_progression_id", "orbiterBondProgressionId", "id"])) ||
          `OBP-${String(index + 1).padStart(3, "0")}`,
        orbiterId: clean(readFirst(row, ["orbiterId", "orbiter_id"])),
        orbiterLine: clean(readFirst(row, ["orbiterLine", "orbiter_line"])) || orbiterName,
        bondStage: clean(readFirst(row, ["bondStage", "bond_stage", "stage"])) || "distant",
        bondXPRequired: toNumber(readFirst(row, ["minXP", "bond_xp_required", "bondXPRequired"])),
        triggerEvent: clean(readFirst(row, ["triggerEvent", "trigger_event", "event_type", "eventType"])),
        xpGain: toNumber(readFirst(row, ["xpGain", "xp_gain"])),
        driftChannel1: clean(readFirst(row, ["driftChannel1", "drift_channel_1", "drift_channel"])),
        driftChannel2: clean(readFirst(row, ["driftChannel2", "drift_channel_2"])),
        driftChannel3: clean(readFirst(row, ["driftChannel3", "drift_channel_3"])),
        stageUnlock1: clean(readFirst(row, ["stageUnlock1", "stage_unlock_1", "unlock_name", "unlockName"])),
        stageUnlock2: clean(readFirst(row, ["stageUnlock2", "stage_unlock_2"])),
        implementationStatus: clean(readFirst(row, ["implementationStatus", "implementation_status"])),
        validationStatus: clean(readFirst(row, ["validationStatus", "validation_status"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Orbiter_Bond_Progression",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildProgressionEventTypes(rows) {
  return rows
    .map((row, index) => {
      const eventType = clean(readFirst(row, ["event_type", "eventType", "name"]));
      if (!eventType) return null;

      return {
        progressionEventTypeId:
          clean(readFirst(row, ["progression_event_type_id", "progressionEventTypeId", "id"])) ||
          `PET-${String(index + 1).padStart(3, "0")}`,
        eventType,
        category: clean(readFirst(row, ["category"])),
        sourceSystem: clean(readFirst(row, ["source_system", "sourceSystem"])),
        progressionTarget: clean(readFirst(row, ["progression_target", "progressionTarget"])),
        successMeaning: clean(readFirst(row, ["success_meaning", "successMeaning"])),
        failureMeaning: clean(readFirst(row, ["failure_meaning", "failureMeaning"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Progression_Event_Types",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildArchetypeEvolutionPaths(rows) {
  return rows
    .map((row, index) => {
      const pathName = clean(readFirst(row, ["path_name", "pathName", "name"]));
      if (!pathName) return null;

      return {
        archetypeEvolutionPathId:
          clean(readFirst(row, ["archetype_evolution_path_id", "archetypeEvolutionPathId", "id"])) ||
          `ARP-${String(index + 1).padStart(3, "0")}`,
        archetypePathId: clean(readFirst(row, ["archetype_path_id", "archetypePathId"])) || slug(pathName),
        pathName,
        dominantCurrencies: splitMulti(readFirst(row, ["dominant_currencies", "dominantCurrencies"])),
        favoredAbilities: splitMulti(readFirst(row, ["favored_abilities", "favoredAbilities"])),
        orbiterAffinity: splitMulti(readFirst(row, ["orbiter_affinity", "orbiterAffinity"])),
        chemistryBias: clean(readFirst(row, ["chemistry_bias", "chemistryBias"])),
        growthBias: clean(readFirst(row, ["growth_bias", "growthBias"])),
        shadowRisk: clean(readFirst(row, ["shadow_risk", "shadowRisk"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Archetype_Evolution_Paths",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEntityGrowthMatrix(rows) {
  return rows
    .map((row, index) => {
      const entityName = clean(readFirst(row, ["entity_name", "entityName", "name"]));
      if (!entityName) return null;

      return {
        entityGrowthMatrixId:
          clean(readFirst(row, ["entity_growth_matrix_id", "entityGrowthMatrixId", "id"])) ||
          `EGM-${String(index + 1).padStart(3, "0")}`,
        entityId: clean(readFirst(row, ["entity_id", "entityId"])) || slug(entityName),
        entityName,
        entityBand: clean(readFirst(row, ["entity_band", "entityBand"])),
        encounterRole: clean(readFirst(row, ["encounter_role", "encounterRole"])),
        massYield: toNumber(readFirst(row, ["mass_yield", "massYield", "mass"])),
        structureYield: toNumber(readFirst(row, ["structure_yield", "structureYield", "structure"])),
        resonanceYield: toNumber(readFirst(row, ["resonance_yield", "resonanceYield", "resonance"])),
        memoryYield: toNumber(readFirst(row, ["memory_yield", "memoryYield", "memory"])),
        pressureYield: toNumber(readFirst(row, ["pressure_yield", "pressureYield", "pressure"])),
        bloomYield: toNumber(readFirst(row, ["bloom_yield", "bloomYield", "bloom"])),
        physicalGrowthYield: toNumber(readFirst(row, ["physical_growth_yield", "physicalGrowthYield"])),
        riskYield: toNumber(readFirst(row, ["risk_yield", "riskYield", "risk"])),
        compatibilityTag: clean(readFirst(row, ["compatibility_tag", "compatibilityTag"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Entity_Growth_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildRelicGrowthMatrix(rows) {
  return rows
    .map((row, index) => {
      const relicName = clean(readFirst(row, ["relic_name", "relicName", "name"]));
      if (!relicName) return null;

      return {
        relicGrowthMatrixId:
          clean(readFirst(row, ["relic_growth_matrix_id", "relicGrowthMatrixId", "id"])) ||
          `RGM-${String(index + 1).padStart(3, "0")}`,
        relicId: clean(readFirst(row, ["relic_id", "relicId"])) || slug(relicName),
        relicName,
        relicFamily: clean(readFirst(row, ["relic_family", "relicFamily"])),
        memoryYield: toNumber(readFirst(row, ["memory_yield", "memoryYield", "memory"])),
        structureYield: toNumber(readFirst(row, ["structure_yield", "structureYield", "structure"])),
        resonanceYield: toNumber(readFirst(row, ["resonance_yield", "resonanceYield", "resonance"])),
        pressureYield: toNumber(readFirst(row, ["pressure_yield", "pressureYield", "pressure"])),
        bloomYield: toNumber(readFirst(row, ["bloom_yield", "bloomYield", "bloom"])),
        interpretationXP: toNumber(readFirst(row, ["interpretation_xp", "interpretationXP"])),
        failureRiskYield: toNumber(readFirst(row, ["failure_risk_yield", "failureRiskYield"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Relic_Growth_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildOrbiterGrowthMatrix(rows) {
  return rows
    .map((row, index) => {
      const orbiterName = clean(readFirst(row, ["orbiter_name", "orbiter_line", "orbiter_id", "orbiterLine", "orbiterName"]));
      if (!orbiterName) return null;

      return {
        orbiterGrowthMatrixId:
          clean(readFirst(row, ["orbiter_growth_matrix_id", "orbiterGrowthMatrixId", "id"])) ||
          `OGM-${String(index + 1).padStart(3, "0")}`,
        orbiterId: clean(readFirst(row, ["orbiter_id", "orbiterId"])),
        orbiterLine: clean(readFirst(row, ["orbiter_line", "orbiterLine"])) || orbiterName,
        growthFocus: clean(readFirst(row, ["growth_focus", "growthFocus"])),
        bondXPWeight: toNumber(readFirst(row, ["bond_xp_weight", "bondXPWeight"])),
        supportGrowthWeight: toNumber(readFirst(row, ["support_growth_weight", "supportGrowthWeight"])),
        chemistryAffinity: splitMulti(readFirst(row, ["chemistry_affinity", "chemistryAffinity"])),
        archetypeAffinity: splitMulti(readFirst(row, ["archetype_affinity", "archetypeAffinity"])),
        stageUnlocks: splitMulti(readFirst(row, ["stage_unlocks", "stageUnlocks"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Orbiter_Growth_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildOrbiterAbilityMatrix(rows) {
  return rows
    .map((row, index) => {
      const abilityName = clean(
        readFirst(row, [
          "orbiter_ability_name",
          "ability_name",
          "orbiterAbilityName",
          "abilityName",
          "abilityFamily",
          "ability_family"
        ])
      );

      if (!abilityName) return null;

      return {
        orbiterAbilityMatrixId:
          clean(
            readFirst(row, [
              "orbiter_ability_matrix_id",
              "orbiterAbilityMatrixId",
              "matrixId",
              "matrix_id",
              "id"
            ])
          ) || `OAM-${String(index + 1).padStart(3, "0")}`,

        orbiterAbilityId:
          clean(
            readFirst(row, [
              "orbiter_ability_id",
              "orbiterAbilityId",
              "ability_id"
            ])
          ) || slug(abilityName),

        orbiterId: clean(
          readFirst(row, [
            "orbiter_id",
            "orbiterId"
          ])
        ),

        orbiterLine: clean(
          readFirst(row, [
            "orbiter_line",
            "orbiterLine"
          ])
        ),

        orbiterAbilityName: abilityName,

        effectType: clean(
          readFirst(row, [
            "effect_type",
            "effectType",
            "primaryEffect",
            "primary_effect"
          ])
        ),

        bondStageRequired: clean(
          readFirst(row, [
            "bond_stage_required",
            "bondStageRequired",
            "bondXPBonus",
            "bond_xp_bonus"
          ])
        ),

        resonanceRequired: toNumber(
          readFirst(row, [
            "resonance_required",
            "resonanceRequired"
          ])
        ),

        memoryRequired: toNumber(
          readFirst(row, [
            "memory_required",
            "memoryRequired"
          ])
        ),

        stabilityRequired: toNumber(
          readFirst(row, [
            "stability_required",
            "stabilityRequired"
          ])
        ),

        unlockEffect: clean(
          readFirst(row, [
            "unlock_effect",
            "unlockEffect",
            "growthLink",
            "growth_link",
            "abilityXPChannel",
            "ability_xp_channel",
            "worldSystemLink",
            "world_system_link"
          ])
        ),

        notes: clean(
          readFirst(row, [
            "notes",
            "summary",
            "description"
          ])
        ),

        sourceSheet: "Orbiter_Ability_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildBossThreatMatrix(rows) {
  return rows
    .map((row, index) => {
      const bossThreatName = clean(readFirst(row, ["boss_threat_name", "boss_or_threat", "threat_archetype", "bossThreatName", "bossOrThreat"]));
      if (!bossThreatName) return null;

      return {
        bossThreatMatrixId:
          clean(readFirst(row, ["boss_threat_matrix_id", "bossThreatMatrixId", "id"])) ||
          `BTM-${String(index + 1).padStart(3, "0")}`,
        bossThreatId: clean(readFirst(row, ["boss_threat_id", "bossThreatId"])) || slug(bossThreatName),
        bossThreatName,
        bossFamily: clean(readFirst(row, ["boss_family", "bossFamily"])),
        chemistryPressure: clean(readFirst(row, ["chemistry_pressure", "chemistryPressure"])),
        massReward: toNumber(readFirst(row, ["mass_reward", "massReward"])),
        structureReward: toNumber(readFirst(row, ["structure_reward", "structureReward"])),
        resonanceReward: toNumber(readFirst(row, ["resonance_reward", "resonanceReward"])),
        memoryReward: toNumber(readFirst(row, ["memory_reward", "memoryReward"])),
        pressureReward: toNumber(readFirst(row, ["pressure_reward", "pressureReward"])),
        bloomReward: toNumber(readFirst(row, ["bloom_reward", "bloomReward"])),
        unlockGate: clean(readFirst(row, ["unlock_gate", "unlockGate"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Boss_Threat_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildCoreChemistryGrowthMatrix(rows) {
  return rows
    .map((row, index) => {
      const growthStateName = clean(readFirst(row, ["growth_state_name", "state_name", "growthStateName", "stateName", "displayName"]));
      if (!growthStateName) return null;

      return {
        coreChemistryGrowthMatrixId:
          clean(readFirst(row, ["core_chemistry_growth_matrix_id", "coreChemistryGrowthMatrixId", "id"])) ||
          `CCG-${String(index + 1).padStart(3, "0")}`,
        growthStateId: clean(readFirst(row, ["growth_state_id", "growthStateId", "state_id", "stateId"])) || slug(growthStateName),
        growthStateName,
        chemistryUsePattern: clean(readFirst(row, ["chemistry_use_pattern", "chemistryUsePattern"])),
        favoredNutrients: splitMulti(readFirst(row, ["favored_nutrients", "favoredNutrients"])),
        favoredVerbs: splitMulti(readFirst(row, ["favored_verbs", "favoredVerbs"])),
        favoredRecipes: splitMulti(readFirst(row, ["favored_recipes", "favoredRecipes"])),
        dominantCurrencies: splitMulti(readFirst(row, ["dominant_currencies", "dominantCurrencies"])),
        instabilityRisk: clean(readFirst(row, ["instability_risk", "instabilityRisk"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Core_Chemistry_Growth_Matrix",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildCoreScaleModel(rows) {
  return rows
    .map((row, index) => {
      const scaleLabel = clean(readFirst(row, ["scale_label", "scale_tier", "growth_state_name", "scaleLabel", "scaleTier", "sizeBandName", "displayName"]));
      if (!scaleLabel) return null;

      return {
        coreScaleModelId:
          clean(readFirst(row, ["core_scale_model_id", "coreScaleModelId", "id"])) ||
          `CSM-${String(index + 1).padStart(3, "0")}`,
        growthStateId: clean(readFirst(row, ["growth_state_id", "growthStateId", "state_id"])),
        growthStateName: clean(readFirst(row, ["growth_state_name", "growthStateName", "state_name", "displayName"])),
        scaleLabel,
        scaleNotation: clean(readFirst(row, ["scale_notation", "scaleNotation", "scientificRange"])),
        localMeshScaleMin: toNumber(readFirst(row, ["local_mesh_scale_min", "localMeshScaleMin", "localPlayerMeshScaleMin"])),
        localMeshScaleMax: toNumber(readFirst(row, ["local_mesh_scale_max", "localMeshScaleMax", "localPlayerMeshScaleMax"])),
        regionScaleShift: clean(readFirst(row, ["region_scale_shift", "regionScaleShift", "regionScaleStrategy"])),
        cameraShift: clean(readFirst(row, ["camera_shift", "cameraShift", "cameraStrategy"])),
        comparisonLogic: clean(readFirst(row, ["comparison_logic", "comparisonLogic", "whyThisModelWorks"])),
        presentationRule: clean(readFirst(row, ["presentation_rule", "presentationRule"])),
        notes: clean(readFirst(row, ["notes", "summary", "description"])),
        sourceSheet: "Core_Scale_Model",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildValidation(data) {
  const expected = {
    growthMatrixCount: 8,
    growthBranchRuleCount: 4,
    interactionValueProfileCount: 12,
    abilityEvolutionCount: 15,
    archetypeEvolutionPathCount: 8,
    entityGrowthMatrixCount: 18,
    relicGrowthMatrixCount: 12,
    orbiterGrowthMatrixCount: 9,
    orbiterAbilityMatrixCount: 9,
    bossThreatMatrixCount: 7,
    coreChemistryGrowthMatrixCount: 8,
    coreScaleModelCount: 8
  };

  return {
    growthMatrixCount: data.growthMatrices.length,
    growthBranchRuleCount: data.growthBranchRules.length,
    interactionValueProfileCount: data.interactionValueProfiles.length,
    abilityEvolutionCount: data.abilityEvolution.length,
    orbiterBondProgressionCount: data.orbiterBondProgression.length,
    progressionEventTypeCount: data.progressionEventTypes.length,
    archetypeEvolutionPathCount: data.archetypeEvolutionPaths.length,
    entityGrowthMatrixCount: data.entityGrowthMatrix.length,
    relicGrowthMatrixCount: data.relicGrowthMatrix.length,
    orbiterGrowthMatrixCount: data.orbiterGrowthMatrix.length,
    orbiterAbilityMatrixCount: data.orbiterAbilityMatrix.length,
    bossThreatMatrixCount: data.bossThreatMatrix.length,
    coreChemistryGrowthMatrixCount: data.coreChemistryGrowthMatrix.length,
    coreScaleModelCount: data.coreScaleModel.length,
    expectedCounts: expected,
    failingChecks: [
      checkCount("growthMatrixCount", data.growthMatrices.length, expected.growthMatrixCount),
      checkCount("growthBranchRuleCount", data.growthBranchRules.length, expected.growthBranchRuleCount),
      checkCount("interactionValueProfileCount", data.interactionValueProfiles.length, expected.interactionValueProfileCount),
      checkCount("abilityEvolutionCount", data.abilityEvolution.length, expected.abilityEvolutionCount),
      checkCount("archetypeEvolutionPathCount", data.archetypeEvolutionPaths.length, expected.archetypeEvolutionPathCount),
      checkCount("entityGrowthMatrixCount", data.entityGrowthMatrix.length, expected.entityGrowthMatrixCount),
      checkCount("relicGrowthMatrixCount", data.relicGrowthMatrix.length, expected.relicGrowthMatrixCount),
      checkCount("orbiterGrowthMatrixCount", data.orbiterGrowthMatrix.length, expected.orbiterGrowthMatrixCount),
      checkCount("orbiterAbilityMatrixCount", data.orbiterAbilityMatrix.length, expected.orbiterAbilityMatrixCount),
      checkCount("bossThreatMatrixCount", data.bossThreatMatrix.length, expected.bossThreatMatrixCount),
      checkCount("coreChemistryGrowthMatrixCount", data.coreChemistryGrowthMatrix.length, expected.coreChemistryGrowthMatrixCount),
      checkCount("coreScaleModelCount", data.coreScaleModel.length, expected.coreScaleModelCount)
    ].filter(Boolean),
    unmatchedReferences: [],
    truthStatus: "workbook_authoritative_progression_registry"
  };
}

function checkCount(name, actual, expected) {
  if (actual === expected) return null;
  return { field: name, actual, expected };
}

function splitMulti(value) {
  return clean(value)
    .split(/\/|,|;|\+|\|/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function toNumber(value, fallback = 0) {
  if (value == null || value === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clean(value) {
  if (value == null) return "";
  return String(value).trim();
}

function titleFromSlug(value) {
  return clean(value)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function slug(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
