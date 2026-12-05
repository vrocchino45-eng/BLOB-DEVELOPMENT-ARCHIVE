import fs from "node:fs";
import path from "node:path";

const inputPath =
  process.argv[2] || "./data/generated/workbook/workbook.export.json";
const outputDir =
  process.argv[3] || "./data/generated/chemistry";

const workbook = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const sheets = workbook?.sheets || {};

const nutrientsRows = getSheetRows(sheets, [
  "Nutrients",
  "nutrients"
]);

const verbsRows = getSheetRows(sheets, [
  "Chemistry_Verbs",
  "chemistry_verbs",
  "Verbs"
]);

const recipesRows = getSheetRows(sheets, [
  "Recipes",
  "recipes"
]);

const regionChemRows = getSheetRows(sheets, [
  "Region_Chemistry_Recipes",
  "region_chemistry_recipes",
  "Region Chemistry Recipes"
]);

const nutrients = buildNutrients(nutrientsRows);
const verbs = buildVerbs(verbsRows);
const recipes = buildRecipes(recipesRows);
const regionChemistry = buildRegionChemistry(regionChemRows, recipes);
const effects = buildEffects(recipes);
const affinities = buildAffinities(nutrients, verbs, recipes, regionChemistry);

fs.mkdirSync(outputDir, { recursive: true });

writeJson(path.join(outputDir, "nutrients.registry.json"), nutrients);
writeJson(path.join(outputDir, "verbs.registry.json"), verbs);
writeJson(path.join(outputDir, "recipes.registry.json"), recipes);
writeJson(path.join(outputDir, "effects.registry.json"), effects);
writeJson(path.join(outputDir, "affinities.registry.json"), affinities);
writeJson(
  path.join(outputDir, "regionChemistry.registry.json"),
  regionChemistry
);

console.log(`Generated nutrients: ${nutrients.length}`);
console.log(`Generated verbs: ${verbs.length}`);
console.log(`Generated recipes: ${recipes.length}`);
console.log(`Generated effects: ${effects.length}`);
console.log(`Generated affinities: ${affinities.length}`);
console.log(`Generated regionChemistry: ${regionChemistry.length}`);

function buildNutrients(rows) {
  return rows
    .map((row, index) => {
      const nutrientId = value(
        row.nutrient_id,
        row.nutrientId,
        `NUT-${String(index + 1).padStart(2, "0")}`
      );

      return {
        nutrientId,
        name: value(row.nutrient_name, row.name, humanize(nutrientId)),
        family: value(row.family, ""),
        typicalForm: value(row.typical_form, row.form, ""),
        firstAct: normalizeAct(value(row.first_act, row.firstAct, "")),
        firstRegion: value(row.first_region, row.firstRegion, ""),
        look: value(row.look, ""),
        feel: value(row.feel, ""),
        sound: value(row.sound, ""),
        gameplayFunction: value(row.gameplay_function, row.gameplayFunction, ""),
        ecologyRelation: value(row.ecology_relation, row.ecologyRelation, ""),
        risk: value(row.risk, "")
      };
    })
    .filter((item) => item.nutrientId && item.name);
}

function buildVerbs(rows) {
  return rows
    .map((row) => {
      const verbId = normalizeId(value(row.verb, row.verbId, row.name, ""));
      if (!verbId) return null;

      return {
        verbId,
        name: value(row.verb, row.name, humanize(verbId)),
        definition: value(row.definition, ""),
        mainUses: value(row.main_uses, row.mainUses, ""),
        pathBias: value(row.path_bias, row.pathBias, ""),
        mainRisk: value(row.main_risk, row.mainRisk, "")
      };
    })
    .filter(Boolean);
}

function buildRecipes(rows) {
  return rows
    .map((row, index) => {
      const recipeId = value(
        row.recipe_id,
        row.recipeId,
        `REC-${String(index + 1).padStart(3, "0")}`
      );

      const verbs = splitList(value(row.verbs, row.verb_focus, ""));
      const inputs = splitList(value(row.inputs, row.core_inputs, ""));
      const outputsOrEffects = value(
        row.outputs_or_effects,
        row.output,
        row.result,
        row.local_effect,
        ""
      );

      return {
        recipeId,
        name: value(row.recipe_name, row.name, humanize(recipeId)),
        bandId: value(row.band_id, row.bandId, ""),
        firstAct: normalizeAct(value(row.first_act, row.firstAct, "")),
        firstRegion: value(row.first_region, row.firstRegion, ""),
        recipeType: value(row.recipe_type, row.recipeType, ""),
        inputs,
        verbs,
        outputsOrEffects,
        target: value(row.target, row.player_effect, ""),
        pathLean: value(row.path_lean, row.pathLean, ""),
        riskSignature: value(row.risk_signature, row.riskSignature, "")
      };
    })
    .filter((item) => item.recipeId && item.name);
}

function buildRegionChemistry(rows, recipes) {
  const recipeNameToId = new Map(
    recipes.map((recipe) => [recipe.name.toLowerCase(), recipe.recipeId])
  );

  return rows
    .map((row) => {
      const recipeName = value(row.recipe_name, row.recipeName, "");
      return {
        regionName: value(row.region_name, row.regionName, ""),
        act: normalizeAct(value(row.act, row.first_act, "")),
        bandId: value(row.band_id, row.bandId, ""),
        recipeId: recipeNameToId.get(recipeName.toLowerCase()) || "",
        recipeName,
        recipeType: value(row.recipe_type, row.recipeType, ""),
        coreInputs: splitList(value(row.core_inputs, row.inputs, "")),
        verbFocus: splitList(value(row.verb_focus, row.verbs, "")),
        localEffect: value(row.local_effect, row.outputs_or_effects, ""),
        playerEffect: value(row.player_effect, row.target, ""),
        pathLean: value(row.path_lean, row.pathLean, ""),
        riskSignature: value(row.risk_signature, row.riskSignature, "")
      };
    })
    .filter((item) => item.regionName || item.recipeName);
}

function buildEffects(recipes) {
  return recipes.map((recipe) => ({
    effectId: normalizeId(`${recipe.name}_effect`),
    name: `${recipe.name} Effect`,
    sourceRecipeId: recipe.recipeId,
    effectMood: inferMood(recipe),
    firstAct: recipe.firstAct || "",
    firstRegion: recipe.firstRegion || "",
    regionName: recipe.firstRegion || "",
    worldEffect: recipe.outputsOrEffects || "",
    playerEffect: recipe.target || ""
  }));
}

function buildAffinities(nutrients, verbs, recipes, regionChemistry) {
  const nutrientNameToId = new Map(
    nutrients.map((n) => [normalizeId(n.name), n.nutrientId])
  );
  const verbNameToId = new Map(
    verbs.map((v) => [normalizeId(v.name), v.verbId])
  );

  const out = [];

  recipes.forEach((recipe) => {
    const recipeRegion = recipe.firstRegion || "";
    const recipeAct = recipe.firstAct || "";

    recipe.verbs.forEach((verbName) => {
      const verbId = verbNameToId.get(normalizeId(verbName)) || normalizeId(verbName);
      out.push({
        affinityId: normalizeId(`${verbId}_${recipe.recipeId}`),
        affinityType: "verb_to_recipe",
        sourceId: verbId,
        targetId: recipe.recipeId,
        strength: "high",
        firstAct: recipeAct,
        firstRegion: recipeRegion,
        notes: `${verbName} is used by ${recipe.name}`
      });
    });

    recipe.inputs.forEach((inputName) => {
      const nutrientId =
        nutrientNameToId.get(normalizeId(inputName)) || normalizeId(inputName);
      out.push({
        affinityId: normalizeId(`${nutrientId}_${recipe.recipeId}`),
        affinityType: "nutrient_to_recipe",
        sourceId: nutrientId,
        targetId: recipe.recipeId,
        strength: "high",
        firstAct: recipeAct,
        firstRegion: recipeRegion,
        notes: `${inputName} feeds ${recipe.name}`
      });
    });

    recipe.verbs.forEach((verbName) => {
      recipe.inputs.forEach((inputName) => {
        const verbId =
          verbNameToId.get(normalizeId(verbName)) || normalizeId(verbName);
        const nutrientId =
          nutrientNameToId.get(normalizeId(inputName)) || normalizeId(inputName);

        out.push({
          affinityId: normalizeId(`${verbId}_${nutrientId}`),
          affinityType: "verb_to_nutrient",
          sourceId: verbId,
          targetId: nutrientId,
          strength: "medium",
          firstAct: recipeAct,
          firstRegion: recipeRegion,
          notes: `${verbName} interacts with ${inputName}`
        });
      });
    });
  });

  regionChemistry.forEach((row) => {
    row.verbFocus.forEach((verbName) => {
      const verbId = verbNameToId.get(normalizeId(verbName)) || normalizeId(verbName);
      out.push({
        affinityId: normalizeId(`${verbId}_${row.regionName}`),
        affinityType: "verb_to_region",
        sourceId: verbId,
        targetId: normalizeId(row.regionName),
        strength: "medium",
        firstAct: row.act || "",
        firstRegion: row.regionName || "",
        notes: `${verbName} is emphasized in ${row.regionName}`
      });
    });
  });

  return uniqueById(out);
}

function inferMood(recipe) {
  const raw = JSON.stringify(recipe).toLowerCase();
  if (raw.includes("pulse") || raw.includes("charge") || raw.includes("burst")) {
    return "energized";
  }
  if (raw.includes("rigid") || raw.includes("salt") || raw.includes("dense")) {
    return "heavy";
  }
  if (raw.includes("bloom") || raw.includes("flare") || raw.includes("react")) {
    return "volatile";
  }
  return "neutral";
}

function getSheetRows(sheets, names) {
  for (const name of names) {
    if (Array.isArray(sheets[name])) return sheets[name];
  }
  return [];
}

function splitList(v) {
  return String(v || "")
    .split(/[,;/|]/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeId(v) {
  return String(v || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeAct(v) {
  const raw = String(v || "").trim();
  if (!raw) return "";
  if (/^ACT-\d+/i.test(raw)) return raw.toUpperCase();
  const digits = raw.match(/\d+/)?.[0];
  if (digits) return `ACT-${digits.padStart(2, "0")}`;
  return raw;
}

function humanize(v) {
  return String(v || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function uniqueById(arr) {
  const seen = new Map();
  arr.forEach((item) => {
    if (item?.affinityId && !seen.has(item.affinityId)) {
      seen.set(item.affinityId, item);
    }
  });
  return [...seen.values()];
}

function value(...vals) {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      return String(v).trim();
    }
  }
  return "";
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
