import fs from "fs";
import path from "path";

const [, , workbookPath, outDir] = process.argv;

if (!workbookPath || !outDir) {
  console.error(
    "Usage: node tools/buildEcologyRegistry.mjs <workbook.export.json> <outDir>"
  );
  process.exit(1);
}

const workbook = JSON.parse(fs.readFileSync(workbookPath, "utf8"));
const sheets = workbook?.sheets || {};

const entitiesSheet = getSheetRows(sheets, "Entities");
const entitiesByRegionSheet = getSheetRows(sheets, "Entities_by_Region");
const entityLifeCyclesSheet = getSheetRows(sheets, "Entity_Life_Cycles");
const entityVariantsSheet = getSheetRows(sheets, "Entity_Variants");
const entityMutationPathsSheet = getSheetRows(sheets, "Entity_Mutation_Paths");
const entityFoodWebsSheet = getSheetRows(sheets, "Entity_Food_Webs");
const relicsSheet = getSheetRows(sheets, "Relics");

const worldDir = path.resolve(outDir, "..", "world");
const regionsPath = path.join(worldDir, "regions.registry.json");
const regions = fs.existsSync(regionsPath)
  ? JSON.parse(fs.readFileSync(regionsPath, "utf8"))
  : [];

const regionNameLookup = buildRegionNameLookup(regions);

ensureDir(outDir);

const entities = buildEntities(entitiesSheet);
const entityVariants = buildEntityVariants(entityVariantsSheet);
const entityLifeCycles = buildEntityLifeCycles(entityLifeCyclesSheet, entities);
const entityMutationPaths = buildEntityMutationPaths(entityMutationPathsSheet);
const entityFoodWebs = buildEntityFoodWebs(entityFoodWebsSheet);
const relics = buildRelics(relicsSheet);

const entityBehaviors = buildEntityBehaviors(
  entities,
  entityLifeCycles,
  entityVariants,
  entityMutationPaths
);

const { rows: regionEcology, unmatched } = buildRegionEcology(
  entitiesByRegionSheet,
  entities,
  entityVariants,
  relics,
  regionNameLookup
);

writeJson(path.join(outDir, "entities.registry.json"), entities);
writeJson(path.join(outDir, "entityBehaviors.registry.json"), entityBehaviors);
writeJson(path.join(outDir, "regionEcology.registry.json"), regionEcology);
writeJson(path.join(outDir, "entityLifeCycles.registry.json"), entityLifeCycles);
writeJson(path.join(outDir, "entityVariants.registry.json"), entityVariants);
writeJson(
  path.join(outDir, "entityMutationPaths.registry.json"),
  entityMutationPaths
);
writeJson(path.join(outDir, "entityFoodWebs.registry.json"), entityFoodWebs);
writeJson(path.join(outDir, "relics.registry.json"), relics);

writeJson(path.join(outDir, "ecology.validation.json"), {
  authoritativeRegionCount: regions.length,
  generatedEntityCount: entities.length,
  generatedBehaviorCount: entityBehaviors.length,
  generatedRegionEcologyRowCount: regionEcology.length,
  generatedLifeCycleCount: entityLifeCycles.length,
  generatedVariantCount: entityVariants.length,
  generatedMutationPathCount: entityMutationPaths.length,
  generatedFoodWebCount: entityFoodWebs.length,
  generatedRelicCount: relics.length,
  unmatchedRegionReferences: unmatched.regionRefs,
  unmatchedHardEntityReferences: unmatched.hardEntityRefs,
  unmatchedSoftEntityExamples: unmatched.softEntityExamples,
  unmatchedHardRelicReferences: unmatched.hardRelicRefs,
  unmatchedSoftRelicReferences: unmatched.softRelicRefs,
  truthStatus: "workbook_with_split_hard_soft_ecology_validation"
});

console.log(`Generated entities: ${entities.length}`);
console.log(`Generated entity behaviors: ${entityBehaviors.length}`);
console.log(`Generated region ecology rows: ${regionEcology.length}`);
console.log(`Generated entity life cycles: ${entityLifeCycles.length}`);
console.log(`Generated entity variants: ${entityVariants.length}`);
console.log(`Generated entity mutation paths: ${entityMutationPaths.length}`);
console.log(`Generated entity food webs: ${entityFoodWebs.length}`);
console.log(`Generated relics: ${relics.length}`);
console.log(`Unmatched ecology region references: ${unmatched.regionRefs.length}`);
console.log(`Unmatched hard entity references: ${unmatched.hardEntityRefs.length}`);
console.log(`Unmatched soft entity examples: ${unmatched.softEntityExamples.length}`);
console.log(`Unmatched hard relic references: ${unmatched.hardRelicRefs.length}`);
console.log(`Unmatched soft relic references: ${unmatched.softRelicRefs.length}`);

function getSheetRows(allSheets, sheetName) {
  const sheet = allSheets[sheetName];
  if (!sheet) return [];
  if (Array.isArray(sheet.rows)) return sheet.rows;
  if (Array.isArray(sheet.rawRows)) return sheet.rawRows;
  return [];
}

function buildEntities(rows) {
  return rows
    .map((row, index) => {
      const entityId =
        clean(row.entity_id) ||
        clean(row.id) ||
        clean(row.entityId) ||
        `ENT-${String(index + 1).padStart(3, "0")}`;

      const name =
        clean(row.entity_name) ||
        clean(row.name) ||
        clean(row.Entity) ||
        clean(row.entity);

      if (!entityId || !name) return null;

      return {
        entityId,
        name,
        entityFamily:
          clean(row.entity_family) ||
          clean(row.family) ||
          clean(row.entity_band),
        scaleBand:
          clean(row.scale_band) ||
          clean(row.scale) ||
          clean(row.scale_class),
        domain:
          clean(row.domain) ||
          clean(row.ecology_domain) ||
          clean(row.category),
        relationshipMode:
          clean(row.relationship_mode) ||
          clean(row.relationship) ||
          clean(row.alignment),
        intelligenceBand:
          clean(row.intelligence_band) ||
          clean(row.intelligence) ||
          clean(row.cognition),
        socialPattern:
          clean(row.social_pattern) ||
          clean(row.social_behavior) ||
          clean(row.group_pattern),
        movementProfile:
          clean(row.movement_profile) ||
          clean(row.movement) ||
          clean(row.motion),
        chemistryBias: splitList(
          row.chemistry_bias ||
            row.verb_bias ||
            row.resource_bias ||
            row.chemistry_profile
        ),
        role: inferRoleFromRow(row),
        sourceSheet: "Entities",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEntityLifeCycles(rows, entities) {
  const entityMatchers = buildEntityMatchers(entities);

  return rows
    .map((row, index) => {
      const lifecycleId =
        clean(row.lifecycle_id) ||
        clean(row.lifecycle_id) ||
        clean(row.life_cycle_id) ||
        `ELC-${String(index + 1).padStart(3, "0")}`;

      const entityFamily =
        clean(row.entity_family) ||
        clean(row.entity_name) ||
        clean(row.name);

      if (!entityFamily) return null;

      const matchedEntity = matchEntityName(entityFamily, entityMatchers);

      return {
        lifecycleId,
        entityId: matchedEntity?.entityId || "",
        entityFamily,
        originState: clean(row.origin_state),
        growthStages: clean(row.growth_stages),
        reproductionMode: clean(row.reproduction_mode),
        environmentalDependency: clean(row.environmental_dependency),
        roleDependency: clean(row.role_dependency),
        socialTransition: clean(row.social_transition),
        mutationTriggers: clean(row.mutation_triggers),
        declineState: clean(row.decline_state),
        orbiterRelation: clean(row.orbiter_relation),
        notes: clean(row.notes),
        sourceSheet: "Entity_Life_Cycles",
        truthStatus: matchedEntity
          ? "workbook_mapped_to_entity"
          : "workbook_family_level"
      };
    })
    .filter(Boolean);
}

function buildEntityVariants(rows) {
  return rows
    .map((row, index) => {
      const variantId =
        clean(row.variant_id) ||
        `VAR-${String(index + 1).padStart(3, "0")}`;

      const variantName = clean(row.variant_name) || clean(row.name);

      const entityFamily =
        clean(row.entity_family) ||
        clean(row.base_band);

      if (!variantName && !entityFamily) return null;

      return {
        variantId,
        entityFamily,
        baseBand: clean(row.base_band),
        variantName,
        regionBias: splitList(row.region_bias),
        physicalVariation: clean(row.physical_variation),
        behaviorVariation: clean(row.behavior_variation),
        intelligenceMode: clean(row.intelligence_mode),
        chemistryTie: splitList(row.chemistry_tie),
        threatOrSupport: clean(row.threat_or_support),
        notes: clean(row.notes),
        sourceSheet: "Entity_Variants",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEntityMutationPaths(rows) {
  return rows
    .map((row, index) => {
      const mutationPathId =
        clean(row.mutation_path_id) ||
        `MUT-${String(index + 1).padStart(3, "0")}`;

      const baseLineage = clean(row.base_lineage);
      const mutationPath = clean(row.mutation_path);

      if (!baseLineage || !mutationPath) return null;

      return {
        mutationPathId,
        baseLineage,
        mutationPath,
        triggerConditions: clean(row.trigger_conditions),
        regionBias: splitList(row.region_bias),
        resourceCatalysts: splitList(row.resource_catalysts),
        behaviorShift: clean(row.behavior_shift),
        intelligenceShift: clean(row.intelligence_shift),
        physicalShift: clean(row.physical_shift),
        benefit: clean(row.benefit),
        risk: clean(row.risk),
        shadowForm: clean(row.shadow_form),
        sourceSheet: "Entity_Mutation_Paths",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEntityFoodWebs(rows) {
  return rows
    .map((row, index) => {
      const foodWebId =
        clean(row.web_id) ||
        `WEB-${String(index + 1).padStart(3, "0")}`;

      const regionFamily = clean(row.region_family);
      if (!regionFamily) return null;

      return {
        foodWebId,
        regionFamily,
        producerEntities: splitList(row.producer_entities),
        grazerScavengerEntities: splitList(row.grazer_scavenger_entities),
        predatorEntities: splitList(row.predator_entities),
        relicDependents: splitList(row.relic_dependents),
        resourceOutputs: splitList(row.resource_outputs),
        stabilityRole: clean(row.stability_role),
        instabilityTrigger: clean(row.instability_trigger),
        notes: clean(row.notes),
        sourceSheet: "Entity_Food_Webs",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildRelics(rows) {
  return rows
    .map((row, index) => {
      const relicId =
        clean(row.relic_id) ||
        `REL-${String(index + 1).padStart(3, "0")}`;

      const relicName = clean(row.relic_name);
      if (!relicName) return null;

      return {
        relicId,
        relicName,
        family: clean(row.family),
        originMode: clean(row.origin_mode),
        surfaceFunction: clean(row.surface_function),
        interpretiveFunction: clean(row.interpretive_function),
        transformativeFunction: clean(row.transformative_function),
        firstRegions: splitList(row.first_regions),
        physicalIdentity: clean(row.physical_identity),
        riskSignature: clean(row.risk_signature),
        notes: clean(row.notes),
        sourceSheet: "Relics",
        truthStatus: "workbook"
      };
    })
    .filter(Boolean);
}

function buildEntityBehaviors(
  entities,
  entityLifeCycles,
  entityVariants,
  entityMutationPaths
) {
  const lifeCycleByEntityId = new Map();
  entityLifeCycles.forEach((item) => {
    if (item.entityId) lifeCycleByEntityId.set(item.entityId, item);
  });

  return entities.map((entity, index) => {
    const cycle = lifeCycleByEntityId.get(entity.entityId) || null;
    const relatedVariants = entityVariants.filter((item) =>
      familyMatches(item.entityFamily, entity.name, entity.entityFamily)
    );
    const relatedMutations = entityMutationPaths.filter((item) =>
      familyMatches(item.baseLineage, entity.name, entity.entityFamily)
    );

    return {
      behaviorId: `BEH-${String(index + 1).padStart(3, "0")}`,
      entityId: entity.entityId,
      movementStyle: inferMovementStyle(entity.movementProfile, entity.role),
      temperament:
        cycle?.socialTransition ||
        entity.relationshipMode ||
        "neutral",
      lifeCycle:
        cycle?.growthStages ||
        cycle?.originState ||
        "unspecified",
      triggerNotes:
        cycle?.mutationTriggers ||
        relatedMutations
          .map((item) => item.triggerConditions)
          .filter(Boolean)
          .join(" | ") ||
        "",
      variantCount: relatedVariants.length,
      mutationPathCount: relatedMutations.length,
      sourceSheets: compactUnique([
        "Entities",
        cycle ? "Entity_Life_Cycles" : "",
        relatedVariants.length ? "Entity_Variants" : "",
        relatedMutations.length ? "Entity_Mutation_Paths" : ""
      ]),
      truthStatus: "workbook"
    };
  });
}

function buildRegionEcology(
  rows,
  entities,
  entityVariants,
  relics,
  regionNameLookup
) {
  const unmatched = {
    regionRefs: [],
    hardEntityRefs: [],
    softEntityExamples: [],
    hardRelicRefs: [],
    softRelicRefs: []
  };

  const out = [];
  const entityMatchers = buildEntityMatchers(entities);
  const variantMatchers = buildVariantMatchers(entityVariants);
  const relicMatchers = buildRelicMatchers(relics);

  rows.forEach((row, index) => {
    const rawRegionName =
      clean(row.region_name) ||
      clean(row.region) ||
      clean(row.Region);

    const matchedRegion = regionNameLookup.get(normalize(rawRegionName));

    if (!matchedRegion) {
      unmatched.regionRefs.push({
        rowIndex: index + 1,
        regionName: rawRegionName,
        act: clean(row.act),
        sourceSheet: "Entities_by_Region"
      });
      return;
    }

    const examples = splitList(row.example_entities);
    const resourceLinks = splitList(row.resource_link);
    const relicLinks = splitList(row.relic_relation);

    const matchedEntities = [];
    const unresolvedExamples = [];

    examples.forEach((exampleName) => {
      const exactEntity = matchEntityName(exampleName, entityMatchers);
      if (exactEntity) {
        matchedEntities.push(exactEntity);
        return;
      }

      const variantHit = matchVariantName(exampleName, variantMatchers);
      if (variantHit?.entityFamily) {
        unresolvedExamples.push({
          kind: "variant_family",
          value: exampleName,
          family: variantHit.entityFamily
        });
        return;
      }

      unresolvedExamples.push({
        kind: "soft_example",
        value: exampleName
      });
    });

    relicLinks.forEach((relicName) => {
      if (!relicName) return;

      const relicText = clean(relicName);
      const relic = matchRelicName(relicText, relicMatchers);

      if (relic) return;

      if (isSoftRelicReference(relicText)) {
        unmatched.softRelicRefs.push({
          rowIndex: index + 1,
          regionName: matchedRegion.name,
          relicReference: relicText,
          sourceSheet: "Entities_by_Region"
        });
        return;
      }

      unmatched.hardRelicRefs.push({
        rowIndex: index + 1,
        regionName: matchedRegion.name,
        relicReference: relicText,
        sourceSheet: "Entities_by_Region"
      });
    });

    unresolvedExamples.forEach((item) => {
      unmatched.softEntityExamples.push({
        rowIndex: index + 1,
        regionName: matchedRegion.name,
        exampleEntity: item.value,
        matchKind: item.kind,
        sourceSheet: "Entities_by_Region"
      });
    });

    if (!matchedEntities.length) {
      out.push({
        ecologyId: `ECO-${String(out.length + 1).padStart(3, "0")}`,
        regionId: matchedRegion.regionId,
        actId: matchedRegion.actId,
        regionName: matchedRegion.name,
        chamberId: slug(`${matchedRegion.regionId}_chamber`),
        chamberName: `${matchedRegion.name} Chamber`,
        entityId: "",
        entityName: "",
        entityBand: clean(row.entity_band),
        spawnCount: 1,
        spawnPattern: inferSpawnPatternFromBand(row.entity_band),
        encounterRole: clean(row.ecology_role),
        socialBehavior: clean(row.social_behavior),
        threatSupportProfile: clean(row.threat_support_profile),
        resourceLink: resourceLinks,
        relicRelation: relicLinks,
        notes: clean(row.notes) || clean(row.example_entities),
        sourceSheet: "Entities_by_Region",
        truthStatus: "workbook_band_row_soft_examples_only"
      });
      return;
    }

    matchedEntities.forEach((entity) => {
      out.push({
        ecologyId: `ECO-${String(out.length + 1).padStart(3, "0")}`,
        regionId: matchedRegion.regionId,
        actId: matchedRegion.actId,
        regionName: matchedRegion.name,
        chamberId: slug(`${matchedRegion.regionId}_chamber`),
        chamberName: `${matchedRegion.name} Chamber`,
        entityId: entity.entityId,
        entityName: entity.name,
        entityBand: clean(row.entity_band),
        spawnCount: inferSpawnCount(row.entity_band, entity),
        spawnPattern: inferSpawnPattern(entity),
        encounterRole: clean(row.ecology_role),
        socialBehavior: clean(row.social_behavior),
        threatSupportProfile: clean(row.threat_support_profile),
        resourceLink: resourceLinks,
        relicRelation: relicLinks,
        notes: clean(row.notes) || clean(row.example_entities),
        sourceSheet: "Entities_by_Region",
        truthStatus: "workbook_mapped_to_authoritative_region"
      });
    });

    const explicitBand = clean(row.entity_band);
    if (explicitBand && !matchedEntities.length) {
      unmatched.hardEntityRefs.push({
        rowIndex: index + 1,
        regionName: matchedRegion.name,
        entityBand: explicitBand,
        sourceSheet: "Entities_by_Region"
      });
    }
  });

  return { rows: out, unmatched };
}

function buildEntityMatchers(entities) {
  return entities.map((entity) => ({
    entity,
    normalizedName: normalize(entity.name),
    singularName: singularize(normalize(entity.name)),
    normalizedFamily: normalize(entity.entityFamily),
    singularFamily: singularize(normalize(entity.entityFamily))
  }));
}

function buildVariantMatchers(variants) {
  return variants.map((item) => ({
    variantName: normalize(item.variantName),
    entityFamily: item.entityFamily,
    singularVariant: singularize(normalize(item.variantName))
  }));
}

function buildRelicMatchers(relics) {
  return relics.map((item) => ({
    relic: item,
    normalizedName: normalize(item.relicName),
    singularName: singularize(normalize(item.relicName))
  }));
}

function matchEntityName(exampleName, entityMatchers) {
  const ex = normalize(exampleName);
  const exSingular = singularize(ex);

  for (const matcher of entityMatchers) {
    if (
      matcher.normalizedName === ex ||
      matcher.singularName === exSingular ||
      matcher.normalizedFamily === ex ||
      matcher.singularFamily === exSingular
    ) {
      return matcher.entity;
    }
  }

  for (const matcher of entityMatchers) {
    if (
      matcher.normalizedName.includes(ex) ||
      ex.includes(matcher.normalizedName) ||
      matcher.singularName.includes(exSingular) ||
      exSingular.includes(matcher.singularName) ||
      matcher.normalizedFamily.includes(ex) ||
      ex.includes(matcher.normalizedFamily)
    ) {
      return matcher.entity;
    }
  }

  const exTokens = tokenSet(exSingular);
  let best = null;
  let bestScore = 0;

  for (const matcher of entityMatchers) {
    const score = Math.max(
      intersectionSize(exTokens, tokenSet(matcher.singularName)),
      intersectionSize(exTokens, tokenSet(matcher.singularFamily))
    );
    if (score > bestScore) {
      bestScore = score;
      best = matcher.entity;
    }
  }

  return bestScore >= 2 ? best : null;
}

function matchVariantName(exampleName, variantMatchers) {
  const ex = normalize(exampleName);
  const exSingular = singularize(ex);

  for (const matcher of variantMatchers) {
    if (
      matcher.variantName === ex ||
      matcher.singularVariant === exSingular ||
      matcher.variantName.includes(ex) ||
      ex.includes(matcher.variantName)
    ) {
      return matcher;
    }
  }

  return null;
}

function matchRelicName(relicName, relicMatchers) {
  const ex = normalize(relicName);
  const exSingular = singularize(ex);

  for (const matcher of relicMatchers) {
    if (
      matcher.normalizedName === ex ||
      matcher.singularName === exSingular
    ) {
      return matcher.relic;
    }
  }

  for (const matcher of relicMatchers) {
    if (
      ex.length >= 6 &&
      (matcher.normalizedName.includes(ex) || ex.includes(matcher.normalizedName))
    ) {
      return matcher.relic;
    }
  }

  const exTokens = tokenSet(exSingular);
  let best = null;
  let bestScore = 0;

  for (const matcher of relicMatchers) {
    const score = intersectionSize(exTokens, tokenSet(matcher.singularName));
    if (score > bestScore) {
      bestScore = score;
      best = matcher.relic;
    }
  }

  return bestScore >= 2 ? best : null;
}

function isSoftRelicReference(value) {
  const text = normalize(value);
  if (!text) return true;

  const exactSoft = new Set([
    "none",
    "no relic",
    "no relics",
    "minimal",
    "n/a",
    "na",
    "field",
    "fields",
    "relic field",
    "relic fields",
    "signal relic",
    "signal relics",
    "grave relic",
    "grave relics",
    "memory relic",
    "memory relics",
    "route relic",
    "route relics",
    "minor relic",
    "minor relics",
    "relic dependent",
    "relic dependents",
    "relic residue",
    "relic residues",
    "relic architecture",
    "relic architectures"
  ]);

  if (exactSoft.has(text)) return true;

  const softPhrases = [
    "none /",
    "/ none",
    "field /",
    "/ field",
    "relic /",
    "/ relic",
    "relics /",
    "/ relics",
    "minimal ",
    " minor ",
    " residue",
    " residues",
    "architecture",
    "architectures",
    "dependent",
    "dependents",
    "signal",
    "memory",
    "grave",
    "route"
  ];

  if (softPhrases.some((part) => text.includes(part))) return true;

  const tokenCount = tokenSet(text).size;
  if (tokenCount >= 3) return true;

  return false;
}

function familyMatches(raw, entityName, entityFamily) {
  const left = normalize(raw);
  if (!left) return false;

  return (
    left === normalize(entityName) ||
    left === normalize(entityFamily) ||
    singularize(left) === singularize(normalize(entityName)) ||
    singularize(left) === singularize(normalize(entityFamily)) ||
    normalize(entityName).includes(left) ||
    normalize(entityFamily).includes(left)
  );
}

function inferRoleFromRow(row) {
  const movement = normalize(
    row.movement_profile || row.movement || row.motion
  );
  const social = normalize(
    row.social_pattern || row.social_behavior || row.group_pattern
  );
  const relation = normalize(
    row.relationship_mode || row.relationship || row.alignment
  );

  if (movement.includes("crawl") || movement.includes("burrow")) return "mite";
  if (movement.includes("drift") || movement.includes("float") || movement.includes("hover")) return "drifter";
  if (movement.includes("scuttle") || movement.includes("run") || movement.includes("skitter")) return "skitter";
  if (social.includes("herd") || social.includes("graz")) return "grazer";
  if (relation.includes("protect")) return "watcher";
  return "drifter";
}

function inferMovementStyle(movementProfile, role) {
  const movement = normalize(movementProfile);

  if (movement.includes("hover") || movement.includes("float") || movement.includes("drift")) {
    return "hover_cluster";
  }
  if (movement.includes("crawl") || movement.includes("burrow") || movement.includes("root")) {
    return "seam_cluster";
  }
  if (movement.includes("run") || movement.includes("scuttle") || movement.includes("skitter") || role === "skitter") {
    return "edge_roamer";
  }
  return "scatter";
}

function inferSpawnPattern(entity) {
  if (entity.role === "skitter") return "edge_roamer";
  if (entity.role === "mite") return "seam_cluster";
  if (entity.role === "drifter") return "hover_cluster";
  return "scatter";
}

function inferSpawnPatternFromBand(entityBand) {
  const band = normalize(entityBand);
  if (band.includes("signal")) return "hover_cluster";
  if (band.includes("social")) return "scatter";
  if (band.includes("nursery")) return "seam_cluster";
  if (band.includes("memory")) return "hover_cluster";
  if (band.includes("worker")) return "seam_cluster";
  if (band.includes("macro")) return "scatter";
  return "scatter";
}

function inferSpawnCount(entityBand, entity) {
  const band = normalize(entityBand);
  if (band.includes("nursery")) return 4;
  if (band.includes("social")) return 3;
  if (band.includes("signal")) return 5;
  if (band.includes("worker")) return 4;
  if (entity.role === "grazer") return 2;
  return 3;
}

function splitList(value) {
  const text = clean(value);
  if (!text) return [];
  return text
    .split(/[,|;]/g)
    .map((part) => part.trim())
    .filter(Boolean);
}

function singularize(value) {
  const text = clean(value).toLowerCase();
  if (text.endsWith("ies")) return `${text.slice(0, -3)}y`;
  if (text.endsWith("ers")) return text.slice(0, -1);
  if (text.endsWith("s") && !text.endsWith("ss")) return text.slice(0, -1);
  return text;
}

function tokenSet(value) {
  return new Set(
    clean(value)
      .toLowerCase()
      .split(/[^a-z0-9]+/g)
      .filter(Boolean)
  );
}

function intersectionSize(a, b) {
  let count = 0;
  for (const item of a) {
    if (b.has(item)) count += 1;
  }
  return count;
}

function compactUnique(values) {
  return [...new Set(values.filter(Boolean))];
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

function slug(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
