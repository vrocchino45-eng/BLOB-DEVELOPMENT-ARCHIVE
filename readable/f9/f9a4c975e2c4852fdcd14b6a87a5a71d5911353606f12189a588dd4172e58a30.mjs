import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const inputPath =
  args[0] || "./data/generated/workbook/workbook.export.json";
const outputDir =
  args[1] || "./data/generated/ecology";
const forceEmpty = args.includes("--force-empty");

const workbook = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const sheets = workbook?.sheets || {};

const entitiesRows = getSheetRows(sheets, [
  "Entities",
  "entities",
  "Entity_Library",
  "Entity Library"
]);

const regionEcologyRows = getSheetRows(sheets, [
  "Region_Ecology",
  "region_ecology",
  "Region Ecology"
]);

const entities = buildEntities(entitiesRows);
const entityBehaviors = buildEntityBehaviors(entitiesRows);
const regionEcology = buildRegionEcology(regionEcologyRows, entities);

fs.mkdirSync(outputDir, { recursive: true });

safeWriteJson(
  path.join(outputDir, "entities.registry.json"),
  entities,
  forceEmpty
);
safeWriteJson(
  path.join(outputDir, "entityBehaviors.registry.json"),
  entityBehaviors,
  forceEmpty
);
safeWriteJson(
  path.join(outputDir, "regionEcology.registry.json"),
  regionEcology,
  forceEmpty
);

console.log(`Generated entities: ${entities.length}`);
console.log(`Generated entity behaviors: ${entityBehaviors.length}`);
console.log(`Generated region ecology rows: ${regionEcology.length}`);
console.log(
  forceEmpty
    ? "Empty output overwrite is enabled."
    : "Empty output overwrite protection is enabled."
);

function buildEntities(rows) {
  return rows
    .map((row, index) => {
      const entityId = value(
        row.entity_id,
        row.entityId,
        `ENT-${String(index + 1).padStart(3, "0")}`
      );

      return {
        entityId,
        name: value(row.entity_name, row.name, humanize(entityId)),
        family: value(row.family, row.kind, row.type, ""),
        locomotion: splitList(value(row.locomotion, row.motion, "")),
        diet: splitList(value(row.diet, row.feeds_on, "")),
        temperament: value(row.temperament, row.disposition, ""),
        chemistryBias: splitList(value(row.chemistry_bias, row.chemistryBias, "")),
        firstAct: normalizeAct(value(row.first_act, row.firstAct, "")),
        firstRegion: value(row.first_region, row.firstRegion, ""),
        visualIdentity: value(row.visual_identity, row.look, ""),
        behaviorSummary: value(row.behavior, row.behavior_summary, ""),
        ecologicalRole: value(row.ecological_role, row.role, ""),
        risk: value(row.risk, "")
      };
    })
    .filter((item) => item.entityId && item.name);
}

function buildEntityBehaviors(rows) {
  return rows
    .map((row, index) => {
      const entityId = value(row.entity_id, row.entityId, "");
      const behaviorId = normalizeId(
        value(row.behavior_id, row.behavior_name, `${entityId}_behavior_${index + 1}`)
      );

      if (!entityId) return null;

      return {
        behaviorId,
        entityId,
        locomotion: splitList(value(row.locomotion, row.motion, "")),
        aggression: value(row.aggression, "low"),
        curiosity: value(row.curiosity, "medium"),
        sociability: value(row.sociability, "low"),
        hostilityTriggers: splitList(value(row.hostility_triggers, "")),
        chemistryResponse: splitList(value(row.chemistry_response, row.chemistry_bias, "")),
        notes: value(row.behavior, row.behavior_summary, "")
      };
    })
    .filter(Boolean);
}

function buildRegionEcology(rows, entities) {
  const entityNameToId = new Map(
    entities.map((e) => [normalizeId(e.name), e.entityId])
  );

  return rows
    .map((row, index) => {
      const regionName = value(row.region_name, row.region, "");
      const entityName = value(row.entity_name, row.entity, row.name, "");
      const entityId =
        value(row.entity_id, row.entityId, "") ||
        entityNameToId.get(normalizeId(entityName)) ||
        "";

      const ecologyId = value(
        row.ecology_id,
        row.region_ecology_id,
        `${normalizeId(regionName)}_${entityId || index + 1}`
      );

      return {
        ecologyId,
        regionName,
        act: normalizeAct(value(row.act, row.first_act, "")),
        entityId,
        entityName,
        spawnCount: Number(value(row.spawn_count, row.count, "3")) || 3,
        spawnStyle: value(row.spawn_style, "scatter"),
        chamberHint: value(row.chamber_name, row.chamber, ""),
        chemistryTendency: splitList(value(row.chemistry_tendency, row.chemistry_bias, "")),
        notes: value(row.notes, row.role, "")
      };
    })
    .filter((item) => item.regionName && (item.entityId || item.entityName));
}

function safeWriteJson(filePath, data, force) {
  const exists = fs.existsSync(filePath);
  const current = exists
    ? JSON.parse(fs.readFileSync(filePath, "utf8"))
    : [];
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
