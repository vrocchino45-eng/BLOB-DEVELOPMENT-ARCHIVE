import { ensureDir, getSheetRows, readWorkbook, slug, writeJson } from "./_registryUtils.mjs";

const workbookPath = process.argv[2];
const outDir = process.argv[3];

if (!workbookPath || !outDir) {
  console.error("Usage: node tools/buildRegionDossiers.mjs <workbook.export.json> <outDir>");
  process.exit(1);
}

const workbook = readWorkbook(workbookPath);
const regions = getSheetRows(workbook, "Regions");
const acts = getSheetRows(workbook, "Acts");

const dossierSheetGroups = {
  identity: ["Region_Identity_Sheets", "Region_Objectives", "Region_Narrative_Threads", "Region_Memory_Packets", "Region_Reveal_Timing"],
  atmosphere: ["Visual_Language_Packs", "Region_Microclimates", "Region_Sensory_Stacks", "Region_Cadence_Maps", "Audio_Motifs"],
  pressure: ["Region_Risk_Matrix", "Region_Failure_Recoveries", "Region_Choice_Pressures", "Host_Collapse_Indicators"],
  traversal: ["Region_Traversal_Modes", "Puzzle_by_Region", "Puzzle_Laws", "Threshold_Types", "Route_Gates_and_Requirements", "Route_Weather"],
  encounters: ["Ambient_Encounters", "Encounter_Combinations", "Bosses_by_Region", "Rival_Core_Encounters_by_Region", "Core_Cloud_Encounters"],
  resources: ["Resource_Region_Map", "Region_Resource_Placement_Detail", "Resource_Risks_by_Region", "Region_Chemistry_Recipes", "Resource_Sources_by_Entity"],
  ecology: ["Entities_by_Region", "Entity_Food_Webs", "Entity_Life_Cycles", "Entity_Variants", "Entity_Mutation_Paths"],
  orbitersRelics: ["Orbiter_Encounters", "Orbiter_Threshold_Encounters", "Relics", "Relic_Pairings", "Relic_Activation_States"],
  factionsCulture: ["Faction_Region_Presence", "Region_Political_Conflicts", "Faction_Schisms_by_Region", "Schism_Event_Chains"]
};

const allDossierSheets = Object.values(dossierSheetGroups).flat();

function norm(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeAct(value) {
  const raw = norm(value);
  if (!raw) return "";
  const m = raw.match(/act[-_\s]*(\d+)/i);
  if (m) return `act-${String(m[1]).padStart(2, "0")}`;
  return raw;
}

function regionNames(region) {
  return new Set([
    region.region_id,
    region.regionId,
    region.region_name,
    region.regionName,
    region.region,
    region.name,
    region.label
  ].filter(Boolean).map(norm));
}

function actNames(region) {
  return new Set([
    region.act_id,
    region.actId,
    region.act,
    region.act_name,
    region.actName,
    region.name
  ].filter(Boolean).map(normalizeAct));
}

function valuesFor(row, keys) {
  return keys.flatMap((key) => {
    const value = row?.[key];
    if (Array.isArray(value)) return value;
    return value == null ? [] : [value];
  }).filter((value) => String(value).trim() !== "");
}

const regionKeys = [
  "region_id",
  "regionId",
  "region_name",
  "regionName",
  "region",
  "region_label",
  "first_region",
  "firstRegion",
  "first_region_name",
  "firstRegionName",
  "source_region",
  "target_region"
];

const actKeys = ["act_id", "actId", "act", "act_name", "actName", "first_act", "firstAct"];

function rowMatchesRegion(row, region) {
  const targets = regionNames(region);
  const rowValues = valuesFor(row, regionKeys).map(norm);
  return rowValues.some((value) => targets.has(value));
}

function rowMatchesActOnly(row, region) {
  if (valuesFor(row, regionKeys).length) return false;
  const targets = actNames(region);
  const rowValues = valuesFor(row, actKeys).map(normalizeAct);
  return rowValues.some((value) => targets.has(value));
}

function compactRow(row) {
  const out = {};
  for (const [key, value] of Object.entries(row || {})) {
    if (value == null) continue;
    if (typeof value === "string" && !value.trim()) continue;
    out[key] = value;
  }
  return out;
}

function makeRegionId(region, index) {
  return region.region_id || region.regionId || `RGN-${String(index + 1).padStart(3, "0")}`;
}

function makeRegionName(region) {
  return region.region_name || region.regionName || region.name || region.region || "Unnamed Region";
}

function findAct(region) {
  const id = region.act_id || region.actId || region.act || "";
  const normalized = normalizeAct(id);
  return acts.find((act) => normalizeAct(act.act_id || act.actId || act.act || act.act_name) === normalized) || null;
}

const dossiers = regions.map((region, index) => {
  const regionId = makeRegionId(region, index);
  const regionName = makeRegionName(region);
  const act = findAct(region);
  const groups = {};
  const sheetCounts = {};
  const actContext = {};

  for (const [groupName, sheetNames] of Object.entries(dossierSheetGroups)) {
    groups[groupName] = {};
    for (const sheetName of sheetNames) {
      const rows = getSheetRows(workbook, sheetName);
      const matchedRows = rows.filter((row) => rowMatchesRegion(row, region)).map(compactRow);
      const actOnlyRows = rows.filter((row) => rowMatchesActOnly(row, region)).map(compactRow);
      groups[groupName][sheetName] = matchedRows;
      if (actOnlyRows.length) {
        actContext[sheetName] = actOnlyRows;
      }
      sheetCounts[sheetName] = matchedRows.length;
    }
  }

  const totalRows = Object.values(sheetCounts).reduce((sum, count) => sum + count, 0);

  return {
    dossierId: `${slug(regionId || regionName)}_dossier`,
    regionId,
    regionName,
    actId: region.act_id || region.actId || act?.act_id || act?.actId || "",
    actName: act?.act_name || act?.actName || act?.name || region.act || "",
    sourceRegion: compactRow(region),
    totalRegionScopedRows: totalRows,
    sheetCounts,
    groups,
    actContext
  };
});

const validation = {
  generatedAt: new Date().toISOString(),
  regionCount: regions.length,
  dossierCount: dossiers.length,
  indexedSheetCount: allDossierSheets.length,
  indexedSheets: allDossierSheets,
  dossiersWithoutScopedRows: dossiers.filter((dossier) => dossier.totalRegionScopedRows === 0).map((dossier) => ({
    regionId: dossier.regionId,
    regionName: dossier.regionName
  })),
  sheetCoverage: allDossierSheets.map((sheetName) => ({
    sheetName,
    sourceRowCount: getSheetRows(workbook, sheetName).length,
    matchedRowCount: dossiers.reduce((sum, dossier) => sum + (dossier.sheetCounts[sheetName] || 0), 0)
  }))
};

ensureDir(outDir);
writeJson(`${outDir}/regionDossiers.registry.json`, dossiers);
writeJson(`${outDir}/regionDossiers.validation.json`, validation);

console.log(`Region dossiers written: ${dossiers.length} dossiers from ${allDossierSheets.length} indexed sheets`);
