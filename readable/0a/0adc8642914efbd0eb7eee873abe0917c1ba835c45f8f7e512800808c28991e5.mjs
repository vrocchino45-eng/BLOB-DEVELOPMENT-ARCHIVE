import { ensureDir, getSheetRows, readWorkbook, slug, writeJson } from "./_registryUtils.mjs";

const workbookPath = process.argv[2];
const outDir = process.argv[3];

if (!workbookPath || !outDir) {
  console.error("Usage: node tools/buildRouteRegistry.mjs <workbook.export.json> <outDir>");
  process.exit(1);
}

const workbook = readWorkbook(workbookPath);

const thresholdRows = getSheetRows(workbook, "Threshold_Types");
const gateRows = getSheetRows(workbook, "Route_Gates_and_Requirements");
const routeWeatherRows = getSheetRows(workbook, "Route_Weather");
const collapseRows = getSheetRows(workbook, "Route_Collapse_Types");
const repairRows = getSheetRows(workbook, "Route_Repair_Rites");
const blessingRows = getSheetRows(workbook, "Route_Blessings");
const curseRows = getSheetRows(workbook, "Route_Curses");
const debtRows = getSheetRows(workbook, "Route_Debts_and_Tolls");
const oathRows = getSheetRows(workbook, "Route_Oaths");
const immunityRows = getSheetRows(workbook, "Route_Immunities");
const healingRows = getSheetRows(workbook, "Route_Healing_Thresholds");
const scarRows = getSheetRows(workbook, "Route_Scarring_Patterns");
const glyphRows = getSheetRows(workbook, "Route_Glyph_Language");
const pilgrimageRows = getSheetRows(workbook, "Route_Pilgrimages");

function field(row, keys) {
  for (const key of keys) {
    const value = row?.[key];
    if (value != null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
}

function listField(row, keys) {
  const value = field(row, keys);
  return value
    .split(/[;,|/]+/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function mapThreshold(row, index) {
  const name = field(row, ["threshold_type", "thresholdType", "name"]);
  return {
    thresholdTypeId: `threshold_${slug(name || index + 1)}`,
    thresholdType: name,
    primaryFunction: field(row, ["primary_function", "primaryFunction"]),
    commonRegions: listField(row, ["common_regions", "commonRegions"]),
    requiredRead: field(row, ["required_read", "requiredRead"]),
    commonChemistryVerb: field(row, ["common_chemistry_verb", "commonChemistryVerb"]),
    mainRisk: field(row, ["main_risk", "mainRisk"]),
    sensorySignature: field(row, ["sensory_signature", "sensorySignature"]),
    narrativeRole: field(row, ["narrative_role", "narrativeRole"]),
    sourceSheet: "Threshold_Types"
  };
}

function inferRequiredNutrientCount(row) {
  const text = [
    field(row, ["primary_requirement", "primaryRequirement"]),
    field(row, ["supporting_requirement", "supportingRequirement"]),
    field(row, ["readable_signs", "readableSigns"]),
    field(row, ["type"])
  ].join(" ").toLowerCase();

  if (text.includes("basic") || text.includes("early")) return 3;
  if (text.includes("relic") || text.includes("memory")) return 4;
  if (text.includes("signal") || text.includes("tune")) return 4;
  if (text.includes("synthesis") || text.includes("confluence")) return 6;
  return 3;
}

function mapGate(row, index) {
  const name = field(row, ["gate_requirement", "gateRequirement", "name"]);
  const regionExample = field(row, ["region_example", "regionExample", "region"]);
  const type = field(row, ["type"]);

  const regionExamples = listField(row, ["region_example", "regionExample", "region"]);
  if (slug(name) === "seam_gate" && !regionExamples.includes("Surface Wake")) {
    regionExamples.unshift("Surface Wake");
  }

  return {
    routeGateId: `route_gate_${slug(name || index + 1)}`,
    gateRequirement: name,
    type,
    whatItBlocks: field(row, ["what_it_blocks", "whatItBlocks"]),
    readableSigns: field(row, ["readable_signs", "readableSigns"]),
    primaryRequirement: field(row, ["primary_requirement", "primaryRequirement"]),
    supportingRequirement: field(row, ["supporting_requirement", "supportingRequirement"]),
    failureOutcome: field(row, ["failure_outcome", "failureOutcome"]),
    narrativeFunction: field(row, ["narrative_function", "narrativeFunction"]),
    regionExample,
    regionExamples,
    requiredNutrients: inferRequiredNutrientCount(row),
    requiredAbsorptions: inferRequiredNutrientCount(row),
    requiredInteraction: true,
    activationRadius: 4.5,
    sourceSheet: "Route_Gates_and_Requirements",
    truthStatus: "workbook_route_gate_runtime_active"
  };
}

function mapGeneric(rows, sheetName, idPrefix, nameKeys) {
  return rows.map((row, index) => {
    const label = field(row, nameKeys) || `${sheetName} ${index + 1}`;
    return {
      [`${idPrefix}Id`]: `${idPrefix}_${slug(label || index + 1)}`,
      label,
      ...row,
      sourceSheet: sheetName,
      truthStatus: "workbook_route_support_indexed"
    };
  });
}

const thresholdTypes = thresholdRows.map(mapThreshold);
const routeGates = gateRows.map(mapGate);

const validation = {
  generatedAt: new Date().toISOString(),
  thresholdTypeCount: thresholdTypes.length,
  routeGateCount: routeGates.length,
  supportRowCounts: {
    routeWeather: routeWeatherRows.length,
    routeCollapseTypes: collapseRows.length,
    routeRepairRites: repairRows.length,
    routeBlessings: blessingRows.length,
    routeCurses: curseRows.length,
    routeDebtsTolls: debtRows.length,
    routeOaths: oathRows.length,
    routeImmunities: immunityRows.length,
    routeHealingThresholds: healingRows.length,
    routeScarringPatterns: scarRows.length,
    routeGlyphLanguage: glyphRows.length,
    routePilgrimages: pilgrimageRows.length
  },
  unmatchedGateRegions: []
};

ensureDir(outDir);
writeJson(`${outDir}/thresholdTypes.registry.json`, thresholdTypes);
writeJson(`${outDir}/routeGates.registry.json`, routeGates);
writeJson(`${outDir}/routeWeather.registry.json`, mapGeneric(routeWeatherRows, "Route_Weather", "routeWeather", ["route_weather", "weather", "label"]));
writeJson(`${outDir}/routeCollapseTypes.registry.json`, mapGeneric(collapseRows, "Route_Collapse_Types", "routeCollapseType", ["route_collapse_type", "collapse_type", "label"]));
writeJson(`${outDir}/routeRepairRites.registry.json`, mapGeneric(repairRows, "Route_Repair_Rites", "routeRepairRite", ["route_repair_rite", "rite", "label"]));
writeJson(`${outDir}/routeBlessings.registry.json`, mapGeneric(blessingRows, "Route_Blessings", "routeBlessing", ["route_blessing", "blessing", "label"]));
writeJson(`${outDir}/routeCurses.registry.json`, mapGeneric(curseRows, "Route_Curses", "routeCurse", ["route_curse", "curse", "label"]));
writeJson(`${outDir}/routeDebtsTolls.registry.json`, mapGeneric(debtRows, "Route_Debts_and_Tolls", "routeDebtToll", ["route_debt", "toll", "label"]));
writeJson(`${outDir}/routeOaths.registry.json`, mapGeneric(oathRows, "Route_Oaths", "routeOath", ["route_oath", "oath", "label"]));
writeJson(`${outDir}/routeImmunities.registry.json`, mapGeneric(immunityRows, "Route_Immunities", "routeImmunity", ["route_immunity", "immunity", "label"]));
writeJson(`${outDir}/routeHealingThresholds.registry.json`, mapGeneric(healingRows, "Route_Healing_Thresholds", "routeHealingThreshold", ["route_healing_threshold", "threshold", "label"]));
writeJson(`${outDir}/routeScarringPatterns.registry.json`, mapGeneric(scarRows, "Route_Scarring_Patterns", "routeScarringPattern", ["route_scarring_pattern", "scarring_pattern", "label"]));
writeJson(`${outDir}/routeGlyphLanguage.registry.json`, mapGeneric(glyphRows, "Route_Glyph_Language", "routeGlyph", ["route_glyph", "glyph", "label"]));
writeJson(`${outDir}/routePilgrimages.registry.json`, mapGeneric(pilgrimageRows, "Route_Pilgrimages", "routePilgrimage", ["route_pilgrimage", "pilgrimage", "label"]));
writeJson(`${outDir}/routes.validation.json`, validation);

console.log(`Route registry written: ${thresholdTypes.length} threshold types, ${routeGates.length} route gates`);
