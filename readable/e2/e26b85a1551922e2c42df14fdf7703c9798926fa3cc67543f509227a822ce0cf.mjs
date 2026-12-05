import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const inputPath =
  args[0] || "./data/generated/workbook/workbook.export.json";
const outputDir =
  args[1] || "./data/generated/world";
const forceEmpty = args.includes("--force-empty");

const workbook = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const sheets = workbook?.sheets || {};

const actsRows = getSheetRows(sheets, ["Acts", "acts"]);
const regionsRows = getSheetRows(sheets, [
  "Regions",
  "regions",
  "Region_Specs",
  "Region Specs"
]);
const chambersRows = getSheetRows(sheets, [
  "Chambers",
  "chambers",
  "Chamber_Specs",
  "Chamber Specs"
]);
const worldRows = getSheetRows(sheets, [
  "World",
  "world",
  "World_Setup",
  "World Setup"
]);

const world = buildWorld(worldRows);
const acts = buildActs(actsRows);
const regions = buildRegions(regionsRows, acts);
const chambers = buildChambers(chambersRows, regions);

fs.mkdirSync(outputDir, { recursive: true });

safeWriteJson(path.join(outputDir, "world.registry.json"), world, forceEmpty);
safeWriteJson(path.join(outputDir, "regions.registry.json"), regions, forceEmpty);
safeWriteJson(path.join(outputDir, "chambers.registry.json"), chambers, forceEmpty);

console.log(`Generated world rows: ${world.length}`);
console.log(`Generated regions: ${regions.length}`);
console.log(`Generated chambers: ${chambers.length}`);
console.log(
  forceEmpty
    ? "Empty output overwrite is enabled."
    : "Empty output overwrite protection is enabled."
);

function buildWorld(rows) {
  if (!rows.length) {
    return [
      {
        worldId: "blob_world",
        name: "BLOB World",
        summary: "Structured sandbox runtime world",
        provisionalSource: "fallback_seed"
      }
    ];
  }

  return rows.map((row, index) => ({
    worldId: value(row.world_id, row.worldId, `world_${index + 1}`),
    name: value(row.world_name, row.name, "BLOB World"),
    summary: value(row.summary, row.description, ""),
    firstAct: normalizeAct(value(row.first_act, row.firstAct, "")),
    provisionalSource: "workbook_derived"
  }));
}

function buildActs(rows) {
  return rows
    .map((row, index) => ({
      actId: normalizeAct(
        value(row.act_id, row.actId, row.act, `ACT-${String(index + 1).padStart(2, "0")}`)
      ),
      name: value(row.act_name, row.name, row.act, `Act ${index + 1}`),
      summary: value(row.summary, row.description, ""),
      provisionalSource: "workbook_derived"
    }))
    .filter((item) => item.actId && item.name);
}

function buildRegions(rows, acts) {
  return rows
    .map((row, index) => {
      const regionId = normalizeId(
        value(row.region_id, row.regionId, row.region_name, row.name, `region_${index + 1}`)
      );

      return {
        regionId,
        actId: normalizeAct(
          value(row.act_id, row.actId, row.act, acts[0]?.actId || "ACT-01")
        ),
        name: value(row.region_name, row.name, humanize(regionId)),
        summary: value(row.summary, row.description, ""),
        visualProfile: value(row.visual_profile, row.visualProfile, ""),
        chemistryLean: splitList(value(row.chemistry_lean, row.chemistryLean, "")),
        ecologyLean: splitList(value(row.ecology_lean, row.ecologyLean, "")),
        provisionalSource: "workbook_derived"
      };
    })
    .filter((item) => item.regionId && item.name);
}

function buildChambers(rows, regions) {
  const regionNameToId = new Map(
    regions.map((r) => [normalizeId(r.name), r.regionId])
  );

  if (!rows.length) {
    return [
      {
        chamberId: "surface_wake_chamber",
        regionId: "surface_wake",
        name: "Surface Wake Chamber",
        type: "nursery_surface",
        summary: "Default seeded chamber while workbook chamber mapping is incomplete.",
        provisionalSource: "fallback_seed"
      }
    ];
  }

  return rows
    .map((row, index) => {
      const regionName = value(row.region_name, row.region, "");
      const regionId =
        value(row.region_id, row.regionId, "") ||
        regionNameToId.get(normalizeId(regionName)) ||
        "";

      const chamberId = normalizeId(
        value(row.chamber_id, row.chamberId, row.chamber_name, row.name, `chamber_${index + 1}`)
      );

      return {
        chamberId,
        regionId,
        name: value(row.chamber_name, row.name, humanize(chamberId)),
        type: value(row.type, row.chamber_type, "generic_chamber"),
        summary: value(row.summary, row.description, ""),
        visualProfile: value(row.visual_profile, row.visualProfile, ""),
        provisionalSource: "workbook_derived"
      };
    })
    .filter((item) => item.chamberId && item.regionId && item.name);
}

function safeWriteJson(filePath, data, force) {
  const exists = fs.existsSync(filePath);
  const current = exists ? JSON.parse(fs.readFileSync(filePath, "utf8")) : [];
  const currentLength = Array.isArray(current) ? current.length : 0;
  const nextLength = Array.isArray(data) ? data.length : 0;

  if (!force && nextLength === 0 && currentLength > 0) {
    console.log(
      `Skipped overwrite for ${path.basename(filePath)} because generated output was empty and existing file has ${currentLength} rows.`
    );
    return;
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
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

function normalizeAct(v) {
  const raw = String(v || "").trim();
  if (!raw) return "";
  if (/^ACT-\d+/i.test(raw)) return raw.toUpperCase();
  const digits = raw.match(/\d+/)?.[0];
  if (digits) return `ACT-${digits.padStart(2, "0")}`;
  return raw;
}

function normalizeId(v) {
  return String(v || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function humanize(v) {
  return String(v || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function value(...vals) {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      return String(v).trim();
    }
  }
  return "";
}