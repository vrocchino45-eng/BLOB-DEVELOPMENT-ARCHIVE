import fs from "node:fs";
import path from "node:path";

const inputPath =
  process.argv[2] || "./data/generated/workbook/workbook.export.json";
const outputDir =
  process.argv[3] || "./data/generated/orbiters";

const workbook = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const sheets = workbook?.sheets || {};

const orbiterLinesRows = getSheetRows(sheets, [
  "Orbiter_Lines",
  "orbiter_lines",
  "Orbiter Lines"
]);

const orbiterAbilitiesRows = getSheetRows(sheets, [
  "Orbiter_Abilities",
  "orbiter_abilities",
  "Orbiter Abilities"
]);

const orbiterLines = buildOrbiterLines(orbiterLinesRows);
const orbiterAbilities = buildOrbiterAbilities(orbiterAbilitiesRows, orbiterLines);
const orbiters = buildOrbiters(orbiterLines, orbiterAbilities);

fs.mkdirSync(outputDir, { recursive: true });

writeJson(path.join(outputDir, "orbiterLines.registry.json"), orbiterLines);
writeJson(path.join(outputDir, "orbiterAbilities.registry.json"), orbiterAbilities);
writeJson(path.join(outputDir, "orbiters.registry.json"), orbiters);

console.log(`Generated orbiter lines: ${orbiterLines.length}`);
console.log(`Generated orbiter abilities: ${orbiterAbilities.length}`);
console.log(`Generated orbiters: ${orbiters.length}`);

function buildOrbiterLines(rows) {
  return rows
    .map((row) => {
      const orbiterId = value(row.orbiter_id, row.orbiterId, "");
      const lineName = value(row.line_name, row.line, row.name, "");
      if (!orbiterId && !lineName) return null;

      const orbiterLineId = normalizeId(lineName || orbiterId);

      return {
        orbiterId: orbiterId || humanize(orbiterLineId),
        orbiterLineId,
        name: lineName || humanize(orbiterLineId),
        line: lineName || humanize(orbiterLineId),
        coreEcho: value(row.core_echo, ""),
        knowledgeDomain: value(row.knowledge_domain, ""),
        abilityDomain: value(row.ability_domain, ""),
        temperament: value(row.temperament, ""),
        firstRegions: splitList(value(row.first_regions, row.first_region, "")),
        playerRole: value(row.player_role, ""),
        biasRisk: value(row.bias_risk, ""),
        physicalIdentity: value(row.physical_identity, ""),
        soundIdentity: value(row.sound_identity, ""),
        notes: value(row.notes, "")
      };
    })
    .filter(Boolean);
}

function buildOrbiterAbilities(rows, orbiterLines) {
  const lineMap = new Map(
    orbiterLines.map((line) => [line.line.toLowerCase(), line.orbiterLineId])
  );

  return rows
    .map((row, index) => {
      const lineName = value(row["Orbiter Line"], row.orbiter_line, row.line, "");
      const orbiterLineId =
        lineMap.get(lineName.toLowerCase()) || normalizeId(lineName);

      const abilityFamily = value(row.ability_family, row["Ability Family"], "");
      const primaryEffect = value(row.primary_effect, row["Primary Effect"], "");
      const worldSystemLink = value(row.world_system_link, row["World System Link"], "");
      const chemistryVerbLinks = splitList(
        value(row.chemistry_verb_links, row["Chemistry Verb Links"], "")
      );

      const orbiterAbilityId =
        normalizeId(abilityFamily) || `orbiter_ability_${index + 1}`;

      return {
        orbiterAbilityId,
        orbiterLineId,
        abilityFamily,
        primaryEffect,
        worldSystemLink,
        chemistryVerbLinks,
        playerInteraction: value(row.player_interaction, row["Player Interaction"], ""),
        regionExpression: splitList(
          value(row.region_expression, row["Region Expression"], "")
        ),
        biasShadowRisk: value(row.bias_shadow_risk, row["Bias / Shadow Risk"], ""),
        sensoryIdentity: value(row.sensory_identity, row["Sensory Identity"], "")
      };
    })
    .filter((item) => item.orbiterLineId);
}

function buildOrbiters(lines, abilities) {
  const abilitiesByLine = new Map();

  abilities.forEach((ability) => {
    if (!abilitiesByLine.has(ability.orbiterLineId)) {
      abilitiesByLine.set(ability.orbiterLineId, []);
    }
    abilitiesByLine.get(ability.orbiterLineId).push(ability);
  });

  return lines.map((line) => {
    const abilityList = abilitiesByLine.get(line.orbiterLineId) || [];
    return {
      orbiterId: line.orbiterId,
      orbiterLineId: line.orbiterLineId,
      name: line.name,
      line: line.line,
      role: line.playerRole || line.abilityDomain || "Support",
      orbiterSlotCost: 1,
      supportModes: deriveSupportModes(line, abilityList),
      chemistryBias: unique(
        abilityList.flatMap((a) => a.chemistryVerbLinks || []).map(normalizeId)
      ),
      abilityIds: abilityList.map((a) => a.orbiterAbilityId),
      abilityCount: abilityList.length,
      firstRegions: line.firstRegions || [],
      temperament: line.temperament || "",
      biasRisk: line.biasRisk || ""
    };
  });
}

function deriveSupportModes(line, abilityList) {
  const raw = JSON.stringify({ line, abilityList }).toLowerCase();
  const out = new Set(["guide"]);

  if (raw.includes("shield")) out.add("shield");
  if (raw.includes("scout")) out.add("scout");
  if (raw.includes("watch")) out.add("scout");
  if (raw.includes("threshold")) out.add("shield");
  if (raw.includes("pulse")) out.add("scout");

  return [...out];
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

function humanize(v) {
  return String(v || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function unique(arr) {
  return [...new Set(arr.filter(Boolean))];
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