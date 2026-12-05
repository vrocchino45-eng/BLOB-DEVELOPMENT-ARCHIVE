import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildOrbiterRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const orbiterLinesSheet = firstSheetRows(sheets, ["Orbiter_Lines"]);
const orbiterAbilitiesSheet = firstSheetRows(sheets, ["Orbiter_Abilities"]);
const orbiterRelationMatrixSheet = firstSheetRows(sheets, ["Orbiter_Relation_Matrix"]);
const orbiterRitesSheet = firstSheetRows(sheets, ["Orbiter_Rites_by_Line"]);
const orbiterEncountersSheet = firstSheetRows(sheets, ["Orbiter_Encounters"]);
const orbiterThresholdEncountersSheet = firstSheetRows(sheets, ["Orbiter_Threshold_Encounters"]);
const orbiterGiftsCostsSheet = firstSheetRows(sheets, ["Orbiter_Gifts_and_Costs"]);
const companionBondsSheet = firstSheetRows(sheets, ["Companion_Bonds"]);

ensureDir(outDir);

const orbiterLineLookup = new Map();

const orbiters = buildOrbiters(orbiterLinesSheet, orbiterLineLookup);
const { rows: orbiterAbilities, unmatched: unmatchedAbilities } =
  buildOrbiterAbilities(orbiterAbilitiesSheet, orbiterLineLookup);
const { rows: orbiterRelations, unmatched: unmatchedRelations } =
  buildOrbiterRelations(orbiterRelationMatrixSheet, orbiterLineLookup);
const { rows: orbiterRites, unmatched: unmatchedRites } =
  buildOrbiterRites(orbiterRitesSheet, orbiterLineLookup);
const { rows: orbiterEncounters, unmatched: unmatchedEncounters } =
  buildOrbiterEncounters(orbiterEncountersSheet, orbiterLineLookup);
const { rows: orbiterThresholdEncounters, unmatched: unmatchedThresholdEncounters } =
  buildOrbiterThresholdEncounters(orbiterThresholdEncountersSheet, orbiterLineLookup);
const { rows: orbiterGiftsCosts, unmatched: unmatchedGiftsCosts } =
  buildOrbiterGiftsCosts(orbiterGiftsCostsSheet, orbiterLineLookup);
const { rows: companionBonds, unmatched: unmatchedCompanionBonds } =
  buildCompanionBonds(companionBondsSheet, orbiterLineLookup);

const validation = {
  orbiterCount: orbiters.length,
  orbiterAbilityCount: orbiterAbilities.length,
  orbiterRelationCount: orbiterRelations.length,
  orbiterRiteCount: orbiterRites.length,
  orbiterEncounterCount: orbiterEncounters.length,
  orbiterThresholdEncounterCount: orbiterThresholdEncounters.length,
  orbiterGiftsCostsCount: orbiterGiftsCosts.length,
  companionBondCount: companionBonds.length,
  unmatchedOrbiterReferences: {
    abilities: unmatchedAbilities,
    relations: unmatchedRelations,
    rites: unmatchedRites,
    encounters: unmatchedEncounters,
    thresholdEncounters: unmatchedThresholdEncounters,
    giftsCosts: unmatchedGiftsCosts,
    companionBonds: unmatchedCompanionBonds
  },
  truthStatus: "workbook_with_authoritative_orbiter_lines"
};

writeJson(path.join(outDir, "orbiters.registry.json"), orbiters);
writeJson(path.join(outDir, "orbiterAbilities.registry.json"), orbiterAbilities);
writeJson(path.join(outDir, "orbiterRelations.registry.json"), orbiterRelations);
writeJson(path.join(outDir, "orbiterRites.registry.json"), orbiterRites);
writeJson(path.join(outDir, "orbiterEncounters.registry.json"), orbiterEncounters);
writeJson(
  path.join(outDir, "orbiterThresholdEncounters.registry.json"),
  orbiterThresholdEncounters
);
writeJson(path.join(outDir, "orbiterGiftsCosts.registry.json"), orbiterGiftsCosts);
writeJson(path.join(outDir, "companionBonds.registry.json"), companionBonds);
writeJson(path.join(outDir, "orbiters.validation.json"), validation);

console.log(`Generated orbiter lines: ${orbiters.length}`);
console.log(`Generated orbiter abilities: ${orbiterAbilities.length}`);
console.log(`Generated orbiter relations: ${orbiterRelations.length}`);
console.log(`Generated orbiter rites: ${orbiterRites.length}`);
console.log(`Generated orbiter encounters: ${orbiterEncounters.length}`);
console.log(`Generated orbiter threshold encounters: ${orbiterThresholdEncounters.length}`);
console.log(`Generated orbiter gifts/costs: ${orbiterGiftsCosts.length}`);
console.log(`Generated companion bonds: ${companionBonds.length}`);
console.log(
  `Unmatched orbiter refs: ${
    unmatchedAbilities.length +
    unmatchedRelations.length +
    unmatchedRites.length +
    unmatchedEncounters.length +
    unmatchedThresholdEncounters.length +
    unmatchedGiftsCosts.length +
    unmatchedCompanionBonds.length
  }`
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

function buildOrbiters(rows, lookup) {
  return rows
    .map((row, index) => {
      const orbiterId =
        clean(row.orbiter_id) ||
        clean(row.orbiterId) ||
        clean(row.id) ||
        `ORB-${String(index + 1).padStart(3, "0")}`;

      const lineName =
        clean(row.line_name) ||
        clean(row.orbiter_line) ||
        clean(row.orbiterLine) ||
        clean(row.name);

      const coreEcho = clean(row.core_echo);

      if (!lineName || !coreEcho) {
        return null;
      }

      const record = {
        orbiterId,
        lineName,
        coreEcho,
        knowledgeDomain: clean(row.knowledge_domain),
        abilityDomain: clean(row.ability_domain),
        temperament: clean(row.temperament),
        firstRegions: splitMulti(row.first_regions),
        playerRole: clean(row.player_role),
        biasRisk: clean(row.bias_risk),
        physicalIdentity: clean(row.physical_identity),
        soundIdentity: clean(row.sound_identity),
        notes: clean(row.notes),
        sourceSheet: "Orbiter_Lines",
        truthStatus: "workbook"
      };

      registerOrbiterAliases(lookup, record);

      return record;
    })
    .filter(Boolean);
}

function buildOrbiterAbilities(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const lineName = clean(row.orbiter_line);
    const abilityFamily = clean(row.ability_family);
    const primaryEffect = clean(row.primary_effect);

    if (!lineName || !abilityFamily || !primaryEffect) {
      return;
    }

    const matched = matchOrbiter(lineName, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Abilities", index, lineName));
      return;
    }

    out.push({
      orbiterAbilityId:
        clean(row.orbiter_ability_id) ||
        `ORA-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      abilityFamily,
      primaryEffect,
      worldSystemLink: clean(row.world_system_link),
      chemistryVerbLink: splitMulti(row.chemistry_verb_link),
      playerInteraction: clean(row.player_interaction),
      regionExpression: clean(row.region_expression),
      biasShadowRisk: clean(row.bias_shadow_risk),
      sensoryIdentity: clean(row.sensory_identity),
      sourceSheet: "Orbiter_Abilities",
      truthStatus: "workbook_mapped_to_authoritative_orbiter"
    });
  });

  return { rows: out, unmatched };
}

function buildOrbiterRelations(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const lineName = clean(row.orbiter_line);
    const seedRelation = clean(row.seed_relation);
    const coreRelation = clean(row.core_relation);

    if (!lineName || (!seedRelation && !coreRelation)) {
      return;
    }

    const matched = matchOrbiter(lineName, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Relation_Matrix", index, lineName));
      return;
    }

    out.push({
      orbiterRelationId:
        clean(row.orbiter_relation_id) ||
        `ORM-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      seedRelation,
      coreRelation,
      entityRelation: clean(row.entity_relation),
      relicRelation: clean(row.relic_relation),
      hostRelation: clean(row.host_relation),
      rivalCoreRelation: clean(row.rival_core_relation),
      playerDefaultStance: clean(row.player_default_stance),
      supportMode: clean(row.support_mode),
      dangerMode: clean(row.danger_mode),
      trustGain: clean(row.trust_gain),
      trustLoss: clean(row.trust_loss),
      notes: clean(row.notes),
      sourceSheet: "Orbiter_Relation_Matrix",
      truthStatus: "workbook_mapped_to_authoritative_orbiter"
    });
  });

  return { rows: out, unmatched };
}

function buildOrbiterRites(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const lineName = clean(row.orbiter_line);
    const riteName = clean(row.rite_name);

    if (!lineName || !riteName) {
      return;
    }

    const matched = matchOrbiter(lineName, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Rites_by_Line", index, lineName));
      return;
    }

    out.push({
      orbiterRiteId:
        clean(row.rite_id) ||
        `ORT-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      riteName,
      bestRegions: splitMulti(row.best_regions),
      performedWith: splitMulti(row.performed_with),
      function: clean(row.function),
      playerEffect: clean(row.player_effect),
      biasRisk: clean(row.bias_risk),
      sensoryIdentity: clean(row.sensory_identity),
      sourceSheet: "Orbiter_Rites_by_Line",
      truthStatus: "workbook_mapped_to_authoritative_orbiter"
    });
  });

  return { rows: out, unmatched };
}

function buildOrbiterEncounters(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const rawOrbiterLine = clean(row.orbiter_line);
    const act = clean(row.act);
    const region = clean(row.region);

    if (!rawOrbiterLine || !act || !region) {
      return;
    }

    const matched = matchOrbiter(rawOrbiterLine, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Encounters", index, rawOrbiterLine));
      return;
    }

    out.push({
      orbiterEncounterId:
        clean(row.orbiter_encounter_id) ||
        `ORE-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      rawOrbiterLine,
      act,
      region,
      encounterType: clean(row.encounter_type),
      firstImpression: clean(row.first_impression),
      knowledgeAidOffered: clean(row.knowledge_aid_offered),
      costDemand: clean(row.cost_demand),
      playerReadBeingTested: clean(row.player_read_being_tested),
      lastingMark: clean(row.lasting_mark),
      sourceSheet: "Orbiter_Encounters",
      truthStatus: "workbook_single_row_single_encounter"
    });
  });

  return { rows: out, unmatched };
}

function buildOrbiterThresholdEncounters(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const lineName = clean(row.orbiter_line);
    const thresholdType = clean(row.threshold_type);

    if (!lineName || !thresholdType) {
      return;
    }

    const matched = matchOrbiter(lineName, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Threshold_Encounters", index, lineName));
      return;
    }

    out.push({
      orbiterThresholdEncounterId:
        clean(row.threshold_encounter_id) ||
        `OTE-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      thresholdType,
      likelyRegions: splitMulti(row.likely_regions),
      firstEncounterMode: clean(row.first_encounter_mode),
      whatTheyTest: clean(row.what_they_test),
      aidOffered: clean(row.aid_offered),
      priceOrDemand: clean(row.price_or_demand),
      lastingMark: clean(row.lasting_mark),
      biasRisk: clean(row.bias_risk),
      sourceSheet: "Orbiter_Threshold_Encounters",
      truthStatus: "workbook_mapped_to_authoritative_orbiter"
    });
  });

  return { rows: out, unmatched };
}

function buildOrbiterGiftsCosts(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row, index) => {
    const lineName = clean(row.orbiter_line);
    const giftBoon = clean(row.gift_boon);
    const immediateBenefit = clean(row.immediate_benefit);

    if (!lineName || !giftBoon || !immediateBenefit) {
      return;
    }

    const matched = matchOrbiter(lineName, lookup);

    if (!matched) {
      unmatched.push(unmatchedRef("Orbiter_Gifts_and_Costs", index, lineName));
      return;
    }

    out.push({
      orbiterGiftCostId:
        clean(row.orbiter_gift_cost_id) ||
        `OGC-${String(out.length + 1).padStart(3, "0")}`,
      orbiterId: matched.orbiterId,
      orbiterLine: matched.lineName,
      giftBoon,
      immediateBenefit,
      embeddedCost: clean(row.embedded_cost),
      longTermDriftRisk: clean(row.long_term_drift_risk),
      bestPlayerLean: clean(row.best_player_lean),
      refusalCost: clean(row.refusal_cost),
      sensorySignature: clean(row.sensory_signature),
      sourceSheet: "Orbiter_Gifts_and_Costs",
      truthStatus: "workbook_mapped_to_authoritative_orbiter"
    });
  });

  return { rows: out, unmatched };
}

function buildCompanionBonds(rows, lookup) {
  const unmatched = [];
  const out = [];

  rows.forEach((row) => {
    const bondId = clean(row.bond_id);
    const bondType = clean(row.bond_type);
    const primaryParties = clean(row.primary_parties);

    if (!bondId || !bondType || !primaryParties) {
      return;
    }

    const orbiterSearchText = [
      clean(row.primary_parties),
      clean(row.region_bias),
      clean(row.chemistry_link),
      clean(row.notes)
    ]
      .filter(Boolean)
      .join(" | ");

    const relatedOrbiters = extractCompanionOrbiterLines(
      orbiterSearchText,
      lookup
    );

    out.push({
      companionBondId: bondId,
      bondType,
      primaryParties,
      formationMethod: clean(row.formation_method),
      bondBenefit: clean(row.bond_benefit),
      bondCost: clean(row.bond_cost),
      chemistryLink: clean(row.chemistry_link),
      regionBias: clean(row.region_bias),
      breakCondition: clean(row.break_condition),
      longTermMark: clean(row.long_term_mark),
      notes: clean(row.notes),

      orbiterId: relatedOrbiters[0]?.orbiterId || "",
      orbiterLine: relatedOrbiters[0]?.lineName || "",
      orbiterLinks: relatedOrbiters.map((item) => ({
        orbiterId: item.orbiterId,
        orbiterLine: item.lineName
      })),

      sourceSheet: "Companion_Bonds",
      truthStatus: relatedOrbiters.length
        ? "workbook_with_optional_orbiter_mapping"
        : "workbook_no_orbiter_mapping_required"
    });
  });

  return { rows: out, unmatched };
}

function registerOrbiterAliases(lookup, record) {
  const aliases = new Set();
  aliases.add(normalize(record.lineName));

  splitAliasParts(record.lineName).forEach((part) => aliases.add(normalize(part)));

  for (const alias of aliases) {
    if (alias) lookup.set(alias, record);
  }
}

function splitAliasParts(value) {
  return clean(value)
    .split(/\//g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function matchOrbiter(value, lookup) {
  const normalized = normalize(value);
  if (!normalized) return null;

  if (lookup.has(normalized)) {
    return lookup.get(normalized);
  }

  for (const [alias, record] of lookup.entries()) {
    if (normalized.includes(alias) || alias.includes(normalized)) {
      return record;
    }
  }

  return null;
}

function extractCompanionOrbiterLines(text, lookup) {
  const raw = clean(text);
  if (!raw) return [];

  const normalizedText = normalize(raw);
  const matches = [];

  for (const [lineKey, record] of lookup.entries()) {
    if (normalizedText.includes(lineKey)) {
      matches.push(record);
    }
  }

  return dedupeBy(matches, (item) => item.orbiterId);
}

function splitMulti(value) {
  return clean(value)
    .split(/\/|,|;|\+/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function unmatchedRef(sourceSheet, index, refValue) {
  return {
    rowIndex: index + 1,
    sourceSheet,
    refValue: refValue || ""
  };
}

function dedupeBy(list, keyFn) {
  const seen = new Set();
  const out = [];

  for (const item of list) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }

  return out;
}

function clean(value) {
  if (value == null) return "";
  return String(value).trim();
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