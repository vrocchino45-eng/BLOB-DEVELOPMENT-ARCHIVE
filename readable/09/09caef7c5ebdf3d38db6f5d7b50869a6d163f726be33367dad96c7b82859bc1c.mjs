import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildMaterialsRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const materialsSheet = firstSheetRows(sheets, ["Materials"]);

const worldDir = path.resolve(outDir, "..", "world");
const regionsPath = path.join(worldDir, "regions.registry.json");
const regions = fs.existsSync(regionsPath)
  ? JSON.parse(fs.readFileSync(regionsPath, "utf8"))
  : [];

const regionNameLookup = buildRegionNameLookup(regions);

ensureDir(outDir);

const { materials, unmatchedRegionReferences } = buildMaterials(
  materialsSheet,
  regionNameLookup
);

writeJson(path.join(outDir, "materials.registry.json"), materials);
writeJson(path.join(outDir, "materials.validation.json"), {
  authoritativeRegionCount: regions.length,
  materialCount: materials.length,
  unmatchedRegionReferences,
  truthStatus: "workbook_with_authoritative_region_mapping",
  sourceSheet: "Materials"
});

console.log(`Generated materials: ${materials.length}`);
console.log(
  `Unmatched material region references: ${unmatchedRegionReferences.length}`
);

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

function buildMaterials(rows, regionNameLookup) {
  const unmatchedRegionReferences = [];

  const materials = rows
    .map((row, index) => {
      const materialId =
        clean(row.material_id) ||
        clean(row.id) ||
        `MAT-${String(index + 1).padStart(3, "0")}`;

      const name =
        clean(row.material_name) ||
        clean(row.name);

      if (!name) return null;

      const firstRegionName = clean(row.first_region);
      const matchedRegion = firstRegionName
        ? regionNameLookup.get(normalize(firstRegionName))
        : null;

      if (firstRegionName && !matchedRegion) {
        unmatchedRegionReferences.push({
          rowIndex: index + 1,
          materialId,
          materialName: name,
          regionName: firstRegionName,
          sourceSheet: "Materials"
        });
      }

      return {
        materialId,
        name,

        materialClass:
          clean(row.material_class) ||
          clean(row.family) ||
          "",
        family: clean(row.family),

        tier: clean(row.tier),
        firstAct: clean(row.first_act),
        firstRegion: firstRegionName,
        firstRegionId: matchedRegion?.regionId || "",

        look: clean(row.look),
        feel: clean(row.feel),
        sound: clean(row.sound),

        behavior: clean(row.behavior),
        mainUses:
          clean(row.main_uses) ||
          clean(row.use_profile) ||
          "",
        riskSignature:
          clean(row.risk_signature) ||
          "",
        pathLean:
          clean(row.path_lean) ||
          "",

        useProfile:
          clean(row.use_profile) ||
          clean(row.main_uses) ||
          "",
        notes: clean(row.notes),

        sourceSheet: "Materials",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);

  return { materials, unmatchedRegionReferences };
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
