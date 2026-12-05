import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildChemistryRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const nutrientsSheet = firstSheetRows(sheets, ["Nutrients"]);
const verbsSheet = firstSheetRows(sheets, ["Chemistry_Verbs"]);
const recipesSheet = firstSheetRows(sheets, ["Recipes"]);
const regionChemistryRecipesSheet = firstSheetRows(sheets, [
  "Region_Chemistry_Recipes"
]);
const resourceRisksByRegionSheet = firstSheetRows(sheets, [
  "Resource_Risks_by_Region"
]);
const chemistryProgressionSheet = firstSheetRows(sheets, [
  "Chemistry_Progression",
  "Chemistry_Progression_Ladder"
]);
const chemistryFailureStatesSheet = firstSheetRows(sheets, [
  "Chemistry_Failure_States"
]);
const resourceRegionMapSheet = firstSheetRows(sheets, ["Resource_Region_Map"]);

const worldDir = path.resolve(outDir, "..", "world");
const regionsPath = path.join(worldDir, "regions.registry.json");
const regions = fs.existsSync(regionsPath)
  ? JSON.parse(fs.readFileSync(regionsPath, "utf8"))
  : [];

const regionNameLookup = buildRegionNameLookup(regions);

ensureDir(outDir);

const nutrients = buildNutrients(nutrientsSheet);
const verbs = buildVerbs(verbsSheet);
const recipes = buildRecipes(recipesSheet);
const effects = buildEffects(
  recipesSheet,
  resourceRisksByRegionSheet,
  chemistryProgressionSheet
);
const chemistryProgression = buildChemistryProgression(chemistryProgressionSheet);
const chemistryFailureStates = buildChemistryFailureStates(
  chemistryFailureStatesSheet
);
const { rows: regionChemistry, unmatched } = buildRegionChemistry(
  regionChemistryRecipesSheet,
  regionNameLookup
);
const resourceRegionMap = buildResourceRegionMap(
  resourceRegionMapSheet,
  regionNameLookup
);

writeJson(path.join(outDir, "nutrients.registry.json"), nutrients);
writeJson(path.join(outDir, "verbs.registry.json"), verbs);
writeJson(path.join(outDir, "recipes.registry.json"), recipes);
writeJson(path.join(outDir, "effects.registry.json"), effects);
writeJson(
  path.join(outDir, "chemistryProgression.registry.json"),
  chemistryProgression
);
writeJson(
  path.join(outDir, "chemistryFailureStates.registry.json"),
  chemistryFailureStates
);
writeJson(path.join(outDir, "regionChemistry.registry.json"), regionChemistry);
writeJson(
  path.join(outDir, "resourceRegionMap.registry.json"),
  resourceRegionMap
);
writeJson(path.join(outDir, "chemistry.validation.json"), {
  authoritativeRegionCount: regions.length,
  nutrientCount: nutrients.length,
  verbCount: verbs.length,
  recipeCount: recipes.length,
  effectCount: effects.length,
  chemistryProgressionCount: chemistryProgression.length,
  chemistryFailureStateCount: chemistryFailureStates.length,
  regionChemistryRowCount: regionChemistry.length,
  resourceRegionMapRowCount: resourceRegionMap.length,
  unmatchedRegionReferences: unmatched,
  truthStatus: "workbook_with_authoritative_region_mapping",
  notes: {
    effects: "derived_from_recipes_risks_and_progression",
    chemistryProgression: "direct_from_progression_sheet",
    chemistryFailureStates: "direct_from_failure_states_sheet"
  }
});

console.log(`Generated nutrients: ${nutrients.length}`);
console.log(`Generated verbs: ${verbs.length}`);
console.log(`Generated recipes: ${recipes.length}`);
console.log(`Generated effects: ${effects.length}`);
console.log(`Generated chemistry progression: ${chemistryProgression.length}`);
console.log(
  `Generated chemistry failure states: ${chemistryFailureStates.length}`
);
console.log(`Generated region chemistry rows: ${regionChemistry.length}`);
console.log(`Generated resource-region rows: ${resourceRegionMap.length}`);
console.log(`Unmatched chemistry region references: ${unmatched.length}`);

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

function buildNutrients(rows) {
  return rows
    .map((row, index) => {
      const nutrientId =
        clean(row.nutrient_id) ||
        clean(row.id) ||
        `NUT-${String(index + 1).padStart(3, "0")}`;

      const nutrientName =
        clean(row.nutrient_name) ||
        clean(row.resource_name) ||
        clean(row.name);

      if (!nutrientName) return null;

      return {
        nutrientId,
        nutrientName,
        name: nutrientName,

        family:
          clean(row.family) ||
          clean(row.nutrient_class) ||
          clean(row.resource_type) ||
          clean(row.class),

        typicalForm:
          clean(row.typical_form) ||
          clean(row.source_form) ||
          clean(row.source),

        firstAct:
          clean(row.first_act) ||
          clean(row.firstAct) ||
          clean(row.act),

        firstRegion:
          clean(row.first_region) ||
          clean(row.firstRegion) ||
          clean(row.region_name) ||
          clean(row.region),

        look: clean(row.look),
        feel: clean(row.feel),
        sound: clean(row.sound),

        gameplayFunction:
          clean(row.gameplay_function) ||
          clean(row.use_profile) ||
          clean(row.primary_use),

        ecologyRelation:
          clean(row.ecology_relation) ||
          clean(row.ecology_role),

        role:
          clean(row.role) ||
          clean(row.path_lean) ||
          clean(row.path_bias),

        riskSignature:
          clean(row.risk_signature) ||
          clean(row.main_risk) ||
          clean(row.risk),

        notes: clean(row.notes),

        nutrientClass:
          clean(row.nutrient_class) ||
          clean(row.resource_type) ||
          clean(row.class),

        sourceForm:
          clean(row.source_form) ||
          clean(row.source),

        useProfile:
          clean(row.use_profile) ||
          clean(row.primary_use),

        pathLean:
          clean(row.path_lean) ||
          clean(row.path_bias),

        sourceSheet: "Nutrients",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildVerbs(rows) {
  return rows
    .map((row, index) => {
      const name =
        clean(row.verb) ||
        clean(row.verb_name) ||
        clean(row.name);

      if (!name) return null;

      const verbId =
        clean(row.verb_id) ||
        clean(row.id) ||
        `VRB-${String(index + 1).padStart(3, "0")}`;

      return {
        verbId,
        name,
        definition: clean(row.definition),
        mainUses: clean(row.main_uses) || clean(row.uses),
        pathBias: clean(row.path_bias) || clean(row.path_lean),
        mainRisk:
          clean(row.main_risk) ||
          clean(row.risk_signature) ||
          clean(row.risk),
        sourceSheet: "Chemistry_Verbs",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildRecipes(rows) {
  return rows
    .map((row, index) => {
      const recipeId =
        clean(row.recipe_id) ||
        clean(row.id) ||
        `RCP-${String(index + 1).padStart(3, "0")}`;

      const name = clean(row.recipe_name) || clean(row.name);
      if (!name) return null;

      return {
        recipeId,
        name,
        bandId: clean(row.band_id),
        firstAct: clean(row.first_act),
        firstRegion: clean(row.first_region),
        recipeType: clean(row.recipe_type),
        inputs: splitRecipeInputs(row.inputs),
        verbs: splitRecipeInputs(row.verbs),
        outputsOrEffects: clean(row.outputs_or_effects),
        target: clean(row.target),
        pathLean: clean(row.path_lean),
        riskSignature: clean(row.risk_signature),
        notes: clean(row.notes),
        sourceSheet: "Recipes",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEffects(recipeRows, riskRows, progressionRows) {
  const out = [];

  recipeRows.forEach((row, index) => {
    const recipeName = clean(row.recipe_name);
    const outputs = clean(row.outputs_or_effects);
    const risk = clean(row.risk_signature);

    if (outputs) {
      out.push({
        effectId: `EFF-RCP-${String(index + 1).padStart(3, "0")}`,
        name: `${recipeName || "Recipe"} Effect`,
        mood: "recipe",
        effectType: "recipe_output",
        trigger: recipeName,
        outcome: outputs,
        notes: clean(row.notes),
        sourceSheet: "Recipes",
        truthStatus: "derived_from_recipe_fields"
      });
    }

    if (risk) {
      out.push({
        effectId: `EFF-RISK-${String(index + 1).padStart(3, "0")}`,
        name: `${recipeName || "Recipe"} Risk`,
        mood: "risk",
        effectType: "recipe_risk",
        trigger: recipeName,
        outcome: risk,
        notes: clean(row.notes),
        sourceSheet: "Recipes",
        truthStatus: "derived_from_recipe_fields"
      });
    }
  });

  riskRows.forEach((row, index) => {
    const risk = clean(row.risk_signature) || clean(row.risk);
    if (!risk) return;

    out.push({
      effectId: `EFF-RGN-${String(index + 1).padStart(3, "0")}`,
      name: risk,
      mood: "regional_risk",
      effectType: "regional_chemistry_pressure",
      trigger: clean(row.region_name) || clean(row.resource_name),
      outcome: clean(row.failure_state) || clean(row.notes),
      notes: clean(row.notes),
      sourceSheet: "Resource_Risks_by_Region",
      truthStatus: "derived_from_risk_sheet"
    });
  });

  progressionRows.forEach((row, index) => {
    const meaning = clean(row.player_meaning);
    if (!meaning) return;

    out.push({
      effectId: `EFF-PRG-${String(index + 1).padStart(3, "0")}`,
      name: clean(row.band_name) || `Band ${index + 1} Meaning`,
      mood: "progression",
      effectType: "chemistry_progression_state",
      trigger: clean(row.verb_expansion),
      outcome: meaning,
      notes: clean(row.new_resource_focus),
      sourceSheet: "Chemistry_Progression",
      truthStatus: "derived_from_progression_sheet"
    });
  });

  return out;
}

function buildChemistryProgression(rows) {
  return rows
    .map((row, index) => {
      const band = clean(row.band);
      const bandName = clean(row.band_name);

      if (!band && !bandName) return null;

      return {
        progressionId:
          clean(row.progression_id) ||
          clean(row.id) ||
          `CPR-${String(index + 1).padStart(3, "0")}`,
        actId: clean(row.act_id) || clean(row.act),
        band,
        bandName,
        newResourceFocus: splitRecipeInputs(row.new_resource_focus),
        verbExpansion: splitRecipeInputs(row.verb_expansion),
        playerMeaning: clean(row.player_meaning),
        sourceSheet: "Chemistry_Progression",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildChemistryFailureStates(rows) {
  return rows
    .map((row, index) => {
      const failureState =
        clean(row.failure_state) ||
        clean(row.name);

      if (!failureState) return null;

      return {
        failureStateId:
          clean(row.failure_state_id) ||
          clean(row.id) ||
          `CFS-${String(index + 1).padStart(3, "0")}`,
        failureState,
        primaryCause: clean(row.primary_cause),
        worldLayerAffected: clean(row.world_layer_affected),
        immediateEffect: clean(row.immediate_effect),
        longerConsequence: clean(row.longer_consequence),
        commonMaterialsInvolved: splitRecipeInputs(row.common_materials_involved),
        typicalActs: clean(row.typical_acts),
        sensoryIdentity: clean(row.sensory_identity),
        playerLesson: clean(row.player_lesson),
        recoveryMethod: clean(row.recovery_method),
        sourceSheet: "Chemistry_Failure_States",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildRegionChemistry(rows, regionNameLookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const rawRegionName =
      clean(row.region_name) ||
      clean(row.region);

    const matchedRegion = regionNameLookup.get(normalize(rawRegionName));

    if (!matchedRegion) {
      unmatched.push({
        rowIndex: index + 1,
        regionName: rawRegionName,
        act: clean(row.act),
        recipeName: clean(row.recipe_name),
        sourceSheet: "Region_Chemistry_Recipes"
      });
      return;
    }

    out.push({
      regionChemistryId: `RCM-${String(out.length + 1).padStart(3, "0")}`,
      regionId: matchedRegion.regionId,
      actId: matchedRegion.actId,
      regionName: matchedRegion.name,
      bandId: clean(row.band_id),
      recipeName: clean(row.recipe_name),
      recipeType: clean(row.recipe_type),
      coreInputs: splitRecipeInputs(row.core_inputs),
      verbFocus: splitRecipeInputs(row.verb_focus),
      localEffect: clean(row.local_effect),
      playerEffect: clean(row.player_effect),
      pathLean: clean(row.path_lean),
      riskSignature: clean(row.risk_signature),
      sourceSheet: "Region_Chemistry_Recipes",
      truthStatus: "workbook_mapped_to_authoritative_region"
    });
  });

  return { rows: out, unmatched };
}

function buildResourceRegionMap(rows, regionNameLookup) {
  return rows
    .map((row, index) => {
      const rawRegionName = clean(row.region_name);
      const matchedRegion = regionNameLookup.get(normalize(rawRegionName));
      if (!matchedRegion) return null;

      return {
        resourceRegionId: `RRM-${String(index + 1).padStart(3, "0")}`,
        regionId: matchedRegion.regionId,
        actId: matchedRegion.actId,
        regionName: matchedRegion.name,
        resourceName: clean(row.resource_name),
        whatItTeaches:
          clean(row.what_it_teaches) ||
          clean(row.what_it_teachs),
        sourceSheet: "Resource_Region_Map",
        truthStatus: "workbook_mapped_to_authoritative_region"
      };
    })
    .filter(Boolean);
}

function splitRecipeInputs(value) {
  const text = clean(value);
  if (!text) return [];
  return text
    .split(/\+|,|\/|;|\|/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function clean(value) {
  if (value == null) return "";
  return String(value).trim();
}

function buildRegionNameLookup(regions) {
  const lookup = new Map();
  regions.forEach((region) => {
    [region.name, region.regionName, region.label].filter(Boolean).forEach((name) => {
      lookup.set(normalize(name), region);
    });
  });

  const aliases = {
    "graveyard chamber": "graveyard",
    "mirrored aperture": "octave spine"
  };

  Object.entries(aliases).forEach(([alias, canonical]) => {
    const target = lookup.get(normalize(canonical));
    if (target) lookup.set(normalize(alias), target);
  });

  return lookup;
}

function normalize(value) {
  return clean(value).toLowerCase();
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
