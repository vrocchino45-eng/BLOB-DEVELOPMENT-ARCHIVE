import path from "node:path";
import { ensureDir, getSheetRows, readWorkbook, writeJson } from "./_registryUtils.mjs";

const workbookPath = process.argv[2];
const outDir = process.argv[3];

if (!workbookPath || !outDir) {
  console.error("Usage: node tools/buildWorkbookManifest.mjs <workbook.export.json> <outDir>");
  process.exit(1);
}

const workbook = readWorkbook(workbookPath);
const sheetOrder = workbook.sheetOrder || Object.keys(workbook.sheets || {});

const activeRegistrySheets = new Set([
  "Acts",
  "Bands_Phases",
  "Visual_Language_Packs",
  "Regions",
  "Region_Identity_Sheets",
  "Region_Risk_Matrix",
  "Region_Objectives",
  "Puzzle_Laws",
  "Region_Traversal_Modes",
  "Region_Microclimates",
  "Ambient_Encounters",
  "Threshold_Types",
  "Route_Gates_and_Requirements",
  "Route_Weather",
  "Route_Collapse_Types",
  "Route_Repair_Rites",
  "Route_Blessings",
  "Route_Curses",
  "Route_Debts_and_Tolls",
  "Route_Oaths",
  "Route_Immunities",
  "Route_Healing_Thresholds",
  "Route_Scarring_Patterns",
  "Route_Glyph_Language",
  "Route_Pilgrimages",
  "Materials",
  "Nutrients",
  "Chemistry_Verbs",
  "Chemistry_Progression",
  "Resource_Region_Map",
  "Recipes",
  "Region_Chemistry_Recipes",
  "Chemistry_Failure_States",
  "Entities",
  "Entity_Life_Cycles",
  "Entity_Variants",
  "Entity_Mutation_Paths",
  "Entities_by_Region",
  "Entity_Food_Webs",
  "Relics",
  "Orbiter_Lines",
  "Orbiter_Abilities",
  "Orbiter_Relation_Matrix",
  "Orbiter_Rites_by_Line",
  "Orbiter_Encounters",
  "Orbiter_Gifts_and_Costs",
  "Companion_Bonds",
  "Orbiter_Threshold_Encounters",
  "Archetype_Paths",
  "Player_Abilities",
  "Boss_Threats",
  "Core_Rival_Ladders",
  "Rival_Core_Encounters_by_Region",
  "Bosses_by_Region",
  "Core_Growth_States"
]);

const dossierIndexedSheets = new Set([
  "Story_Beats",
  "Cinematics_by_Region",
  "Audio_Motifs",
  "Region_Sensory_Stacks",
  "Region_Event_Chains",
  "Region_Cadence_Maps",
  "Region_Narrative_Threads",
  "Region_Memory_Packets",
  "Region_Reveal_Timing",
  "Puzzle_by_Region",
  "Encounter_Combinations",
  "Region_Failure_Recoveries",
  "Region_Choice_Pressures",
  "Host_Collapse_Indicators",
  "Resource_Sources_by_Entity",
  "Region_Resource_Placement_Detail",
  "Resource_Risks_by_Region",
  "Relic_Pairings",
  "Relic_Activation_States",
  "Faction_Region_Presence",
  "Region_Political_Conflicts",
  "Route_Weather",
  "Core_Cloud_Encounters",
  "Faction_Schisms_by_Region"
]);

function domainForSheet(sheetName) {
  if (["README", "Schema_Map"].includes(sheetName)) return "workbook";
  if (/^(Acts|Bands|Story|Cinematics|Finale|Audio|Visual|Regions|Region_|Puzzle|Threshold|Route|Outer_Cosmos|Encounter)/.test(sheetName)) return "world";
  if (/^(Materials|Nutrients|Chemistry|Resource|Recipes|Relic|Finale_Chemistry)/.test(sheetName)) return "resources_chemistry";
  if (/^(Entities|Entity_)/.test(sheetName)) return "ecology";
  if (/^(Orbiter|Companion)/.test(sheetName)) return "orbiters";
  if (/^(Archetype|Player|Boss|Core_Rival|Rival_Core|Bosses_by_Region|Core_Growth)/.test(sheetName)) return "core_progression";
  if (/^(Faction|Cultural|Confluence|Symbol|World_State|Rituals|Ending|Doctrine|Failed_Reconciliations)/.test(sheetName)) return "culture_consequence";
  if (/^Host_/.test(sheetName)) return "host";
  if (/^(Cloud|Core_Cloud)/.test(sheetName)) return "cloud";
  if (/^(Vow|Witness|Judgment|Record|Pilgrimage)/.test(sheetName)) return "witness_records";
  return "staged";
}

function targetForSheet(sheetName, domain) {
  if (sheetName === "README" || sheetName === "Schema_Map") return "data/generated/workbook";
  if (activeRegistrySheets.has(sheetName)) {
    if (sheetName.startsWith("Route_") || sheetName.startsWith("Threshold_")) return "data/generated/routes";
    if (domain === "world") return "data/generated/world";
    if (domain === "resources_chemistry") return sheetName === "Materials" ? "data/generated/materials or data/generated/chemistry" : "data/generated/chemistry";
    if (domain === "ecology") return "data/generated/ecology";
    if (domain === "orbiters") return "data/generated/orbiters";
    if (domain === "core_progression") return "data/generated/cores or data/generated/progression";
  }
  if (dossierIndexedSheets.has(sheetName) || sheetName.startsWith("Region_") || sheetName.includes("_by_Region")) {
    return "data/generated/regions/regionDossiers.registry.json";
  }
  if (domain === "host") return "data/generated/host (staged)";
  if (domain === "cloud") return "data/generated/cloud (staged)";
  if (domain === "culture_consequence") return "data/generated/factions or data/generated/narrative (staged)";
  if (domain === "witness_records") return "data/generated/witness (staged)";
  return "not promoted yet";
}

function statusForSheet(sheetName) {
  if (activeRegistrySheets.has(sheetName)) return "registry_active";
  if (dossierIndexedSheets.has(sheetName) || sheetName.startsWith("Region_") || sheetName.includes("_by_Region")) return "dossier_indexed";
  if (["README", "Schema_Map"].includes(sheetName)) return "reference_only";
  return "staged_unpromoted";
}

const sheets = sheetOrder.map((sheetName, index) => {
  const rows = getSheetRows(workbook, sheetName);
  const domain = domainForSheet(sheetName);
  return {
    order: index + 1,
    sheetName,
    rowCount: rows.length,
    domain,
    integrationStatus: statusForSheet(sheetName),
    generatedTarget: targetForSheet(sheetName, domain),
    hasRows: rows.length > 0,
    columns: rows[0] ? Object.keys(rows[0]) : []
  };
});

const totals = sheets.reduce((acc, sheet) => {
  acc.totalSheets += 1;
  acc.totalRows += sheet.rowCount;
  acc.byStatus[sheet.integrationStatus] = (acc.byStatus[sheet.integrationStatus] || 0) + 1;
  acc.byDomain[sheet.domain] = (acc.byDomain[sheet.domain] || 0) + 1;
  return acc;
}, { totalSheets: 0, totalRows: 0, byStatus: {}, byDomain: {} });

const manifest = {
  generatedAt: new Date().toISOString(),
  workbookSource: path.basename(workbookPath),
  sheetOrderVersion: "V3.1-workbook-spine",
  totals,
  sheets
};

const coverage = {
  generatedAt: manifest.generatedAt,
  totalSheets: totals.totalSheets,
  totalRows: totals.totalRows,
  activeRegistrySheetCount: totals.byStatus.registry_active || 0,
  dossierIndexedSheetCount: totals.byStatus.dossier_indexed || 0,
  stagedUnpromotedSheetCount: totals.byStatus.staged_unpromoted || 0,
  referenceOnlySheetCount: totals.byStatus.reference_only || 0,
  unpromotedSheets: sheets.filter((sheet) => sheet.integrationStatus === "staged_unpromoted"),
  emptySheets: sheets.filter((sheet) => !sheet.hasRows)
};

ensureDir(outDir);
writeJson(`${outDir}/sheetManifest.registry.json`, manifest);
writeJson(`${outDir}/sheetCoverage.validation.json`, coverage);

console.log(`Workbook manifest written: ${sheets.length} sheets, ${totals.totalRows} rows`);
