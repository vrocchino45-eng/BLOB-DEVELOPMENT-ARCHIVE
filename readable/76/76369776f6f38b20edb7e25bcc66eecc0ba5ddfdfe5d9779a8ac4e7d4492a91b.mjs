import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildCoreRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const coreProfilesSheet = firstSheetRows(sheets, [
  "Cores",
  "Core_Profiles",
  "Core_Profile",
  "Core_Registry"
]);

const playerAbilitiesSheet = firstSheetRows(sheets, ["Player_Abilities"]);
const coreGrowthStatesSheet = firstSheetRows(sheets, ["Core_Growth_States"]);
const archetypePathsSheet = firstSheetRows(sheets, ["Archetype_Paths"]);

const bossThreatsSheet = firstSheetRows(sheets, ["Boss_Threats"]);
const coreRivalLaddersSheet = firstSheetRows(sheets, ["Core_Rival_Ladders"]);
const rivalCoreEncountersSheet = firstSheetRows(sheets, [
  "Rival_Core_Encounters_by_Region"
]);
const bossesByRegionSheet = firstSheetRows(sheets, ["Bosses_by_Region"]);

ensureDir(outDir);

const playerAbilities = buildPlayerAbilities(playerAbilitiesSheet);
const coreGrowth = buildCoreGrowth(coreGrowthStatesSheet);
const archetypePaths = buildArchetypePaths(archetypePathsSheet);

const cores = buildCores(coreProfilesSheet, {
  coreGrowth,
  archetypePaths,
  playerAbilities
});

const bossThreats = buildBossThreats(bossThreatsSheet);
const coreRivalLadders = buildCoreRivalLadders(coreRivalLaddersSheet);
const rivalCoreEncounters = buildRivalCoreEncounters(rivalCoreEncountersSheet);
const bossesByRegion = buildBossesByRegion(bossesByRegionSheet);

const validation = {
  coreCount: cores.length,
  playerAbilityCount: playerAbilities.length,
  coreGrowthCount: coreGrowth.length,
  archetypePathCount: archetypePaths.length,
  bossThreatCount: bossThreats.length,
  coreRivalLadderCount: coreRivalLadders.length,
  rivalCoreEncounterCount: rivalCoreEncounters.length,
  bossesByRegionCount: bossesByRegion.length,
  truthStatus: "workbook_authoritative_core_registry"
};

writeJson(path.join(outDir, "cores.registry.json"), cores);
writeJson(path.join(outDir, "playerAbilities.registry.json"), playerAbilities);
writeJson(path.join(outDir, "coreGrowth.registry.json"), coreGrowth);
writeJson(path.join(outDir, "archetypePaths.registry.json"), archetypePaths);

writeJson(path.join(outDir, "bossThreats.registry.json"), bossThreats);
writeJson(path.join(outDir, "coreRivalLadders.registry.json"), coreRivalLadders);
writeJson(
  path.join(outDir, "rivalCoreEncounters.registry.json"),
  rivalCoreEncounters
);
writeJson(path.join(outDir, "bossesByRegion.registry.json"), bossesByRegion);

writeJson(path.join(outDir, "cores.validation.json"), validation);

console.log(`Generated cores: ${cores.length}`);
console.log(`Generated player abilities: ${playerAbilities.length}`);
console.log(`Generated core growth states: ${coreGrowth.length}`);
console.log(`Generated archetype paths: ${archetypePaths.length}`);
console.log(`Generated boss threats: ${bossThreats.length}`);
console.log(`Generated core rival ladders: ${coreRivalLadders.length}`);
console.log(`Generated rival core encounters: ${rivalCoreEncounters.length}`);
console.log(`Generated bosses by region: ${bossesByRegion.length}`);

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

function buildCores(rows, context) {
  const { coreGrowth, archetypePaths, playerAbilities } = context || {};

  const built = (rows || [])
    .map((row, index) => {
      const coreId =
        clean(row.core_id) ||
        clean(row.id) ||
        `CORE-${String(index + 1).padStart(2, "0")}`;

      const coreName =
        clean(row.core_name) ||
        clean(row.name) ||
        clean(row.core) ||
        "";

      if (!coreId || !coreName) return null;

      return {
        coreId,
        coreName,
        name: coreName,
        movementProfile:
          clean(row.movement_profile) ||
          clean(row.motion_profile) ||
          clean(row.movement) ||
          "glide",
        orbiterSlots: toNumber(row.orbiter_slots, 2),
        pulseProfile:
          clean(row.pulse_profile) ||
          clean(row.default_pulse_profile) ||
          "standard_pulse",
        defaultGrowthStateId:
          clean(row.default_growth_state_id) ||
          clean(row.growth_state_id) ||
          "",
        defaultArchetypePathId:
          clean(row.default_archetype_path_id) ||
          clean(row.archetype_path_id) ||
          "",
        defaultAbilityIds: splitMulti(
          row.default_ability_ids || row.ability_ids || row.default_abilities
        ),
        shellType: clean(row.shell_type),
        temperament: clean(row.temperament),
        worldRole: clean(row.world_role),
        notes: clean(row.notes),
        sourceSheet: "Cores",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);

  if (built.length) {
    return built.map((core) => finalizeCore(core, context));
  }

  return [
    finalizeCore(
      {
        coreId: "seed_core",
        coreName: "Seed Core",
        name: "Seed Core",
        movementProfile: "glide",
        orbiterSlots: 2,
        pulseProfile: "standard_pulse",
        defaultGrowthStateId: coreGrowth?.[0]?.growthStateId || "",
        defaultArchetypePathId: archetypePaths?.[0]?.archetypePathId || "",
        defaultAbilityIds: (playerAbilities || [])
          .slice(0, 3)
          .map((item) => item.abilityId),
        shellType: "seed",
        temperament: "adaptive",
        worldRole: "player_origin",
        notes: "Fallback core generated because no explicit core sheet was found.",
        sourceSheet: "generated_fallback",
        truthStatus: "derived_fallback"
      },
      context
    )
  ];
}

function finalizeCore(core, context) {
  const { coreGrowth, archetypePaths, playerAbilities } = context || {};

  const validGrowthIds = new Set((coreGrowth || []).map((item) => item.growthStateId));
  const validPathIds = new Set((archetypePaths || []).map((item) => item.archetypePathId));
  const validAbilityIds = new Set((playerAbilities || []).map((item) => item.abilityId));

  return {
    ...core,
    defaultGrowthStateId: validGrowthIds.has(core.defaultGrowthStateId)
      ? core.defaultGrowthStateId
      : coreGrowth?.[0]?.growthStateId || "",
    defaultArchetypePathId: validPathIds.has(core.defaultArchetypePathId)
      ? core.defaultArchetypePathId
      : archetypePaths?.[0]?.archetypePathId || "",
    defaultAbilityIds: (core.defaultAbilityIds || []).filter((id) =>
      validAbilityIds.has(id)
    )
  };
}

function buildPlayerAbilities(rows) {
  return rows
    .map((row, index) => {
      const abilityId =
        clean(row.ability_id) ||
        clean(row.id) ||
        `ABL-${String(index + 1).padStart(2, "0")}`;

      const abilityName = clean(row.ability_name);
      const primaryPath = clean(row.primary_path);

      if (!abilityId || !abilityName || !primaryPath) {
        return null;
      }

      return {
        abilityId,
        abilityName,
        primaryPath,
        firstBand: clean(row.first_band),
        chemistryBasis: clean(row.chemistry_basis),
        verbs: splitMulti(row.verbs),
        combatRole: clean(row.combat_role),
        traversalRole: clean(row.traversal_role),
        worldInteraction: clean(row.world_interaction),
        shadowRisk: clean(row.shadow_risk),
        input:
          clean(row.input) ||
          clean(row.control_input) ||
          clean(row.keybind),
        effect:
          clean(row.effect) ||
          clean(row.primary_effect) ||
          clean(row.main_effect),
        chemistryRelation:
          clean(row.chemistry_relation) ||
          clean(row.chemistry_basis),
        notes: clean(row.notes),
        sourceSheet: "Player_Abilities",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildCoreGrowth(rows) {
  return rows
    .map((row, index) => {
      const growthStateId =
        clean(row.state_id) ||
        clean(row.growth_state_id) ||
        `CGS-${String(index + 1).padStart(2, "0")}`;

      const stateName = clean(row.state_name);
      const stageBand = clean(row.stage_band);

      if (!growthStateId || !stateName || !stageBand) {
        return null;
      }

      return {
        growthStateId,
        stateName,
        stageBand,
        dominantQuestion: clean(row.dominant_question),
        abilityBias: clean(row.ability_bias),
        chemistryBias: clean(row.chemistry_bias),
        behavioralShift: clean(row.behavioral_shift),
        shadowRisk: clean(row.shadow_risk),
        rivalEcho: clean(row.rival_echo),
        worldLogic: clean(row.world_logic),
        stateMeaning: clean(row.state_meaning),
        notes: clean(row.notes),
        sourceSheet: "Core_Growth_States",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildArchetypePaths(rows) {
  return rows
    .map((row, index) => {
      const pathName = clean(row.path_name);
      const rpgEcho = clean(row.rpg_echo);

      if (!pathName || !rpgEcho) {
        return null;
      }

      return {
        archetypePathId:
          clean(row.archetype_path_id) ||
          `PATH-${String(index + 1).padStart(2, "0")}`,
        pathName,
        rpgEcho,
        worldLogic: clean(row.world_logic),
        chemistryBias: clean(row.chemistry_bias),
        favoredVerbs: splitMulti(row.favored_verbs),
        shadowRisk: clean(row.shadow_risk),
        sourceSheet: "Archetype_Paths",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildBossThreats(rows) {
  return rows
    .map((row, index) => {
      const threatArchetype = clean(row.threat_archetype);
      const rpgEcho = clean(row.rpg_echo);

      if (!threatArchetype || !rpgEcho) {
        return null;
      }

      return {
        bossThreatId:
          clean(row.boss_threat_id) ||
          `BTH-${String(index + 1).padStart(2, "0")}`,
        bossOrThreat: clean(row.boss_or_threat) || threatArchetype,
        threatArchetype,
        rpgEcho,
        worldLogic: clean(row.world_logic),
        primaryUseOfWorld: clean(row.primary_use_of_world),
        threatStyle: clean(row.threat_style),
        mainActEntry: clean(row.main_act_entry),
        keyRegions: splitMulti(row.key_regions),
        shadowToPlayerPath: splitMulti(row.shadow_to_player_path),
        sensoryIdentity: clean(row.sensory_identity),
        narrativeFunction: clean(row.narrative_function),
        counterplay: clean(row.counterplay),
        chemistryPressure: clean(row.chemistry_pressure),
        worldTruthTested: clean(row.world_truth_tested),
        rewardUnlock: clean(row.reward_unlock),
        sourceSheet: "Boss_Threats",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildCoreRivalLadders(rows) {
  return rows
    .map((row, index) => {
      const rivalArchetype = clean(row.rival_archetype);
      const earlySign = clean(row.early_sign);

      if (!rivalArchetype || !earlySign) {
        return null;
      }

      return {
        coreRivalLadderId:
          clean(row.core_rival_ladder_id) ||
          `CRL-${String(index + 1).padStart(2, "0")}`,
        rivalCoreType: clean(row.rival_core_type) || rivalArchetype,
        rivalArchetype,
        earlySign,
        midStageExpression: clean(row.mid_stage_expression),
        lateEndExpression: clean(row.late_end_expression),
        worldSystemsWeaponized: clean(row.world_systems_weaponized),
        typicalRegions: splitMulti(row.typical_regions),
        playerShadowMirror: splitMulti(row.player_shadow_mirror),
        possibleResolutionOutcome: clean(row.possible_resolution_outcome),
        endingDriftTriggered: clean(row.ending_drift_triggered),
        escalationPattern:
          clean(row.escalation_pattern) ||
          clean(row.mid_stage_expression) ||
          clean(row.late_end_expression),
        worldMeaning:
          clean(row.world_meaning) ||
          clean(row.possible_resolution_outcome),
        rewardPattern:
          clean(row.reward_pattern) ||
          clean(row.possible_resolution_outcome),
        sourceSheet: "Core_Rival_Ladders",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildRivalCoreEncounters(rows) {
  return rows
    .map((row, index) => {
      const act = clean(row.act);
      const region = clean(row.region);
      const rivalCoreType = clean(row.rival_core_type);

      if (!act || !region || !rivalCoreType) {
        return null;
      }

      return {
        rivalCoreEncounterId:
          clean(row.rival_core_encounter_id) ||
          `RCE-${String(index + 1).padStart(2, "0")}`,
        act,
        region,
        regionName: region,
        rivalCoreType,
        firstSign: clean(row.first_sign),
        encounterMode: clean(row.encounter_mode),
        systemUsedAgainstPlayer: clean(row.system_used_against_player),
        escalationPattern: clean(row.escalation_pattern),
        rewardConsequence: clean(row.reward_consequence),
        carryforwardMeaning: clean(row.carryforward_meaning),
        sourceSheet: "Rival_Core_Encounters_by_Region",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildBossesByRegion(rows) {
  return rows
    .map((row, index) => {
      const regionName = clean(row.region_name);
      const act = clean(row.act);
      const bossOrThreat = clean(row.boss_or_threat);

      if (!regionName || !act || !bossOrThreat) {
        return null;
      }

      return {
        bossRegionId:
          clean(row.boss_region_id) ||
          `BRG-${String(index + 1).padStart(2, "0")}`,
        regionName,
        act,
        bossOrThreat,
        bossFamily: clean(row.boss_family),
        archetypeMirror: splitMulti(row.archetype_mirror),
        chemistryPressure: clean(row.chemistry_pressure),
        worldTruthTested: clean(row.world_truth_tested),
        rewardUnlock: clean(row.reward_unlock),
        notes: clean(row.notes),
        sourceSheet: "Bosses_by_Region",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function splitMulti(value) {
  return clean(value)
    .split(/\/|,|;|\+/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function toNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function clean(value) {
  if (value == null) return "";
  return String(value).trim();
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
