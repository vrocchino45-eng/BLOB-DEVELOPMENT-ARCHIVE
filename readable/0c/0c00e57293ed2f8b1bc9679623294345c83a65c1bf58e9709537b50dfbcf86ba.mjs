import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildWorldRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const actsSheet = firstSheetRows(sheets, ["Acts"]);
const regionsSheet = firstSheetRows(sheets, ["Regions"]);
const regionObjectivesSheet = firstSheetRows(sheets, ["Region_Objectives"]);
const regionIdentitySheet = firstSheetRows(sheets, ["Region_Identity_Sheets"]);
const regionRiskMatrixSheet = firstSheetRows(sheets, ["Region_Risk_Matrix"]);
const regionTraversalModesSheet = firstSheetRows(sheets, ["Region_Traversal_Modes"]);
const regionMicroclimatesSheet = firstSheetRows(sheets, ["Region_Microclimates"]);
const visualLanguagePacksSheet = firstSheetRows(sheets, ["Visual_Language_Packs"]);
const bandsPhasesSheet = firstSheetRows(sheets, ["Bands_Phases"]);
const puzzleLawsSheet = firstSheetRows(sheets, ["Puzzle_Laws"]);
const ambientEncountersSheet = firstSheetRows(sheets, ["Ambient_Encounters"]);

ensureDir(outDir);

const acts = buildActs(actsSheet);
const regions = buildRegions(regionsSheet, acts);
const chambers = buildChambersFromRegions(regions);

const regionObjectives = buildRegionObjectives(regionObjectivesSheet, regions);
const regionIdentitySheets = buildRegionIdentitySheets(regionIdentitySheet, regions);
const regionRiskMatrix = buildRegionRiskMatrix(regionRiskMatrixSheet, regions, acts);
const regionTraversalModes = buildRegionTraversalModes(regionTraversalModesSheet, regions);
const regionMicroclimates = buildRegionMicroclimates(regionMicroclimatesSheet, regions);
const visualLanguagePacks = buildVisualLanguagePacks(visualLanguagePacksSheet);
const bandsPhases = buildBandsPhases(bandsPhasesSheet, acts, regions);
const puzzleLaws = buildPuzzleLaws(puzzleLawsSheet);
const ambientEncounters = buildAmbientEncounters(ambientEncountersSheet, regions);

writeJson(path.join(outDir, "acts.registry.json"), acts);
writeJson(path.join(outDir, "world.registry.json"), buildWorldSummary(acts, regions));
writeJson(path.join(outDir, "regions.registry.json"), regions);
writeJson(path.join(outDir, "chambers.registry.json"), chambers);

writeJson(path.join(outDir, "regionObjectives.registry.json"), regionObjectives);
writeJson(path.join(outDir, "regionIdentitySheets.registry.json"), regionIdentitySheets);
writeJson(path.join(outDir, "regionRiskMatrix.registry.json"), regionRiskMatrix);
writeJson(path.join(outDir, "regionTraversalModes.registry.json"), regionTraversalModes);
writeJson(path.join(outDir, "regionMicroclimates.registry.json"), regionMicroclimates);
writeJson(path.join(outDir, "visualLanguagePacks.registry.json"), visualLanguagePacks);
writeJson(path.join(outDir, "bandsPhases.registry.json"), bandsPhases);
writeJson(path.join(outDir, "puzzleLaws.registry.json"), puzzleLaws);
writeJson(path.join(outDir, "ambientEncounters.registry.json"), ambientEncounters);

console.log(`Generated acts: ${acts.length}`);
console.log(`Generated regions: ${regions.length}`);
console.log(`Generated chambers: ${chambers.length}`);
console.log(`Generated region objectives: ${regionObjectives.length}`);
console.log(`Generated region identity sheets: ${regionIdentitySheets.length}`);
console.log(`Generated region risk matrix rows: ${regionRiskMatrix.length}`);
console.log(`Generated region traversal modes: ${regionTraversalModes.length}`);
console.log(`Generated region microclimates: ${regionMicroclimates.length}`);
console.log(`Generated visual language packs: ${visualLanguagePacks.length}`);
console.log(`Generated bands/phases rows: ${bandsPhases.length}`);
console.log(`Generated puzzle laws: ${puzzleLaws.length}`);
console.log(`Generated ambient encounters: ${ambientEncounters.length}`);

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

function buildActs(rows) {
  return rows
    .map((row, index) => {
      const actId =
        clean(row.act_id) ||
        clean(row.actId) ||
        `ACT-${String(index + 1).padStart(2, "0")}`;

      const name =
        clean(row.act_name) ||
        clean(row.name) ||
        actId;

      return {
        actId,
        name,
        purpose: clean(row.purpose),
        chemistryIdentity: clean(row.chemistry_identity),
        playerLearning: clean(row.player_learning),
        regionSpan: clean(row.region_span),
        sourceSheet: "Acts",
        truthStatus: "workbook"
      };
    })
    .filter((row) => row.actId && row.name);
}

function buildRegions(rows, acts) {
  const validActIds = new Set(acts.map((a) => normalize(a.actId)));

  return rows
    .map((row, index) => {
      const regionId =
        clean(row.region_id) ||
        clean(row.regionId) ||
        `RGN-${String(index + 1).padStart(3, "0")}`;

      const actId = clean(row.act_id) || clean(row.actId);
      const name =
        clean(row.region_name) ||
        clean(row.region) ||
        clean(row.name);

      return {
        regionId,
        actId,
        name,
        regionType: clean(row.region_type),
        oneSentenceRole: clean(row.one_sentence_role),
        sourceSheet: "Regions",
        truthStatus: "workbook"
      };
    })
    .filter(
      (row) => row.regionId && row.name && validActIds.has(normalize(row.actId))
    );
}

function buildChambersFromRegions(regions) {
  return regions.map((region) => ({
    chamberId: slug(`${region.regionId}_chamber`),
    regionId: region.regionId,
    actId: region.actId,
    name: `${region.name} Chamber`,
    runtimeLayoutStyle: "open",
    provisionalSource: "region_derived_chamber",
    truthStatus: "derived_from_workbook_region"
  }));
}

function buildRegionObjectives(rows, regions) {
  const regionLookup = new Map(
    regions.map((r) => [normalize(r.name), r])
  );

  return rows
    .map((row, index) => {
      const regionName =
        clean(row.region_name) ||
        clean(row.region);

      const matchedRegion = regionLookup.get(normalize(regionName));
      if (!matchedRegion) return null;

      const objectiveId =
        clean(row.objective_id) ||
        `OBJ-${String(index + 1).padStart(3, "0")}`;

      return {
        objectiveId,
        regionId: matchedRegion.regionId,
        actId: matchedRegion.actId,
        regionName: matchedRegion.name,
        act: clean(row.act),
        band: clean(row.band),
        objectiveFamily:
          clean(row.objective_family) ||
          clean(row.objective),
        primaryPlayerGoal: clean(row.primary_player_goal) || clean(row.player_goal),
        systemFocus: clean(row.system_focus),
        chemistryFocus: clean(row.chemistry_focus),
        successState: clean(row.success_state),
        failurePressure: clean(row.failure_pressure),
        carryforwardTruth: clean(row.carryforward_truth),
        notes: clean(row.notes),
        sourceSheet: "Region_Objectives",
        truthStatus: "workbook_mapped_to_authoritative_region"
      };
    })
    .filter(Boolean);
}

function buildRegionIdentitySheets(rows, regions) {
  const regionLookup = new Map(
    regions.map((r) => [normalize(r.name), r])
  );

  return rows
    .map((row, index) => {
      const regionName =
        clean(row.region) ||
        clean(row.region_name);

      const matchedRegion = regionLookup.get(normalize(regionName));
      if (!matchedRegion) return null;

      return {
        identitySheetId: `RID-${String(index + 1).padStart(3, "0")}`,
        regionId: matchedRegion.regionId,
        actId: matchedRegion.actId,
        regionName: matchedRegion.name,
        act: clean(row.act),
        identity: clean(row.identity),
        purpose: clean(row.purpose),
        dominantDomains: clean(row.dominant_domains),
        visualLanguage: clean(row.visual_language),
        matterStateIdentity: clean(row.matter_state_identity),
        playerExperience: clean(row.player_experience),
        chemistryFocus: clean(row.chemistry_focus),
        revealFunction: clean(row.reveal_function),
        sourceSheet: "Region_Identity_Sheets",
        truthStatus: "workbook_mapped_to_authoritative_region"
      };
    })
    .filter(Boolean);
}

function buildRegionRiskMatrix(rows, regions, acts) {
  const regionLookup = new Map(
    regions.map((r) => [normalize(r.name), r])
  );
  const actLookup = new Set(acts.map((a) => normalize(a.actId)));

  return rows
    .map((row, index) => {
      const regionName =
        clean(row.region_name) ||
        clean(row.region);

      const matchedRegion = regionLookup.get(normalize(regionName));
      const actId = clean(row.act);

      if (!matchedRegion && !actLookup.has(normalize(actId))) return null;

      return {
        riskMatrixId: `RSK-${String(index + 1).padStart(3, "0")}`,
        regionId: matchedRegion?.regionId || "",
        actId: matchedRegion?.actId || actId,
        regionName: matchedRegion?.name || regionName,
        bandPhase: clean(row.band_phase),
        primaryRiskType: clean(row.primary_risk_type),
        riskSignature: clean(row.risk_signature),
        chemistryPressure: clean(row.chemistry_pressure),
        entityPressure: clean(row.entity_pressure),
        rivalCorePressure: clean(row.rival_core_pressure),
        orbiterPressure: clean(row.orbiter_pressure),
        playerTest: clean(row.player_test),
        failureEscalation: clean(row.failure_escalation),
        recoveryPath: clean(row.recovery_path),
        sourceSheet: "Region_Risk_Matrix",
        truthStatus: matchedRegion
          ? "workbook_mapped_to_authoritative_region"
          : "workbook"
      };
    })
    .filter(Boolean);
}

function buildRegionTraversalModes(rows, regions) {
  const normalizedRegions = regions.map((region) => ({
    regionId: region.regionId,
    actId: region.actId,
    name: region.name,
    normName: normalize(region.name)
  }));

  return rows
    .map((row, index) => {
      const regionFamily =
        clean(row.region_family) ||
        clean(row.region__family) ||
        clean(row.region_family_) ||
        clean(row.region) ||
        clean(row.region_name) ||
        clean(row.family);

      const traversalMode =
        clean(row.traversal_mode) ||
        clean(row.mode);

      if (!regionFamily && !traversalMode) return null;

      const normFamily = normalize(regionFamily);

      const matchedRegion =
        normalizedRegions.find((region) => region.normName === normFamily) ||
        normalizedRegions.find((region) => normFamily.includes(region.normName)) ||
        normalizedRegions.find((region) => region.normName.includes(normFamily)) ||
        null;

      return {
        traversalModeId: `TRV-${String(index + 1).padStart(3, "0")}`,
        regionId: matchedRegion?.regionId || "",
        actId: matchedRegion?.actId || "",
        regionName: matchedRegion?.name || regionFamily,
        regionFamily,
        traversalMode,
        movementFeel: clean(row.movement_feel),
        mainTest: clean(row.main_test),
        helpfulChemistry: clean(row.helpful_chemistry),
        helpfulPathLean: clean(row.helpful_path_lean),
        failurePattern: clean(row.failure_pattern),
        readabilityCue: clean(row.readability_cue),
        notes: clean(row.notes),
        sourceSheet: "Region_Traversal_Modes",
        truthStatus: matchedRegion
          ? "workbook_mapped_to_authoritative_region"
          : "workbook_family_level"
      };
    })
    .filter(Boolean);
}

function buildRegionMicroclimates(rows, regions) {
  const normalizedRegions = regions.map((region) => ({
    regionId: region.regionId,
    actId: region.actId,
    name: region.name,
    normName: normalize(region.name)
  }));

  return rows
    .map((row, index) => {
      const regionFamily =
        clean(row.region_family) ||
        clean(row.region__family) ||
        clean(row.region_family_) ||
        clean(row.region) ||
        clean(row.region_name) ||
        clean(row.family);

      const microclimateName =
        clean(row.microclimate_name) ||
        clean(row.microclimate_note) ||
        `Microclimate ${index + 1}`;

      if (!regionFamily && !microclimateName) return null;

      const normFamily = normalize(regionFamily);

      const matchedRegion =
        normalizedRegions.find((region) => region.normName === normFamily) ||
        normalizedRegions.find((region) => normFamily.includes(region.normName)) ||
        normalizedRegions.find((region) => region.normName.includes(normFamily)) ||
        null;

      return {
        microclimateId:
          clean(row.microclimate_id) ||
          `MIC-${String(index + 1).padStart(3, "0")}`,
        regionId: matchedRegion?.regionId || "",
        actId: matchedRegion?.actId || "",
        regionName: matchedRegion?.name || regionFamily,
        regionFamily,
        microclimateName,
        conditions: clean(row.conditions),
        dominantResources: clean(row.dominant_resources),
        entityEffect: clean(row.entity_effect),
        playerEffect: clean(row.player_effect),
        visualCue: clean(row.visual_cue),
        audioCue: clean(row.audio_cue),
        sourceSheet: "Region_Microclimates",
        truthStatus: matchedRegion
          ? "workbook_mapped_to_authoritative_region"
          : "workbook_family_level"
      };
    })
    .filter(Boolean);
}

function buildVisualLanguagePacks(rows) {
  return rows
    .map((row, index) => ({
      visualLanguagePackId: `VLP-${String(index + 1).padStart(3, "0")}`,
      pack: clean(row.pack) || `Pack ${index + 1}`,
      primaryShapes: clean(row.primary_shapes),
      surfaceLogic: clean(row.surface_logic),
      motionLogic: clean(row.motion_logic),
      lightColorBehavior: clean(row.light_color_behavior),
      materialFeel: clean(row.material_feel),
      bestUsedFor: clean(row.best_used_for),
      humanEcho: clean(row.human_echo),
      notes: clean(row.notes),
      sourceSheet: "Visual_Language_Packs",
      truthStatus: "workbook"
    }))
    .filter((row) => row.pack);
}

function buildBandsPhases(rows, acts, regions) {
  const actLookup = new Set(acts.map((a) => normalize(a.actId)));
  const regionLookup = new Map(
    regions.map((r) => [normalize(r.name), r])
  );

  return rows
    .map((row, index) => {
      const actId = clean(row.act_id);
      const regionName = clean(row.region_anchor);
      const matchedRegion = regionLookup.get(normalize(regionName));

      if (!actLookup.has(normalize(actId)) && !matchedRegion) return null;

      return {
        bandPhaseId:
          clean(row.band_id) ||
          `BND-${String(index + 1).padStart(3, "0")}`,
        actId: matchedRegion?.actId || actId,
        regionId: matchedRegion?.regionId || "",
        regionName: matchedRegion?.name || regionName,
        bandName: clean(row.band_name),
        phaseRole: clean(row.phase_role),
        chemistryFocus: clean(row.chemistry_focus),
        reveal: clean(row.reveal),
        playerState: clean(row.player_state),
        notes: clean(row.notes),
        sourceSheet: "Bands_Phases",
        truthStatus: matchedRegion
          ? "workbook_mapped_to_authoritative_region"
          : "workbook"
      };
    })
    .filter(Boolean);
}

function buildPuzzleLaws(rows) {
  return rows
    .map((row, index) => ({
      puzzleLawId: `PZL-${String(index + 1).padStart(3, "0")}`,
      family: clean(row.family) || `Family ${index + 1}`,
      primaryActBand: clean(row.primary_act_band),
      coreLaw: clean(row.core_law),
      playerVerbFocus: clean(row.player_verb_focus),
      typicalMaterialsSystems: clean(row.typical_materials_systems),
      regionExamples: clean(row.region_examples),
      failureMeaning: clean(row.failure_meaning),
      humanEcho: clean(row.human_echo),
      sourceSheet: "Puzzle_Laws",
      truthStatus: "workbook"
    }))
    .filter((row) => row.family);
}

function buildAmbientEncounters(rows, regions) {
  const regionNames = regions.map((r) => normalize(r.name));

  return rows
    .map((row, index) => {
      const bestRegions = clean(row.best_regions);
      const matched = regionNames.some((name) =>
        normalize(bestRegions).includes(name)
      );

      return {
        ambientEncounterId:
          clean(row.encounter_id) ||
          `AMB-${String(index + 1).padStart(3, "0")}`,
        encounterName: clean(row.encounter_name) || `Encounter ${index + 1}`,
        category: clean(row.category),
        bestRegions,
        triggerCondition: clean(row.trigger_condition),
        playerExperience: clean(row.player_experience),
        systemsTouched: clean(row.systems_touched),
        threatOrGift:
          clean(row.threat_or_gift) ||
          clean(row.threat_gift),
        sensorySignature: clean(row.sensory_signature),
        sourceSheet: "Ambient_Encounters",
        truthStatus: matched ? "workbook_region_phrase_match" : "workbook"
      };
    })
    .filter((row) => row.encounterName);
}

function buildWorldSummary(acts, regions) {
  return [
    {
      worldId: "blob_world",
      name: "BLOB World",
      actCount: acts.length,
      regionCount: regions.length,
      authoritativeRegionSource: "Regions",
      sourceSheets: [
        "Acts",
        "Regions",
        "Region_Objectives",
        "Region_Identity_Sheets",
        "Region_Risk_Matrix",
        "Region_Traversal_Modes",
        "Region_Microclimates",
        "Visual_Language_Packs",
        "Bands_Phases",
        "Puzzle_Laws",
        "Ambient_Encounters"
      ],
      truthStatus: "workbook"
    }
  ];
}

function clean(value) {
  if (value == null) return "";
  return String(value).trim();
}

function normalize(value) {
  return clean(value).toLowerCase();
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
