import { filterWorldRows, getVisualLanguageRows } from "./worldMatching.js";

function rows(items, leftKey, rightKey) {
  if (!items?.length) return '<p class="subtle">No data loaded.</p>';

  return `
    <div class="stack-list">
      ${items
        .map(
          (item) => `
            <div class="stack-row">
              <span>${item[leftKey] ?? "—"}</span>
              <strong>${
                Array.isArray(item[rightKey])
                  ? item[rightKey].join(", ")
                  : (item[rightKey] ?? "—")
              }</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function section(title, body) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      ${body}
    </div>
  `;
}

function unique(values) {
  return Array.from(new Set((values || []).filter(Boolean)));
}


function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function dossierGroupRows(dossier) {
  const groups = dossier?.groups || {};
  const rows = [];

  for (const [groupName, sheets] of Object.entries(groups)) {
    const count = Object.values(sheets || {}).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
      0
    );
    rows.push({ name: groupName, value: count });
  }

  return rows.length ? rows : [{ name: "Dossier", value: "No grouped rows" }];
}

function dossierSheetSections(dossier) {
  const groups = dossier?.groups || {};
  const sections = [];

  for (const [groupName, sheets] of Object.entries(groups)) {
    const activeSheets = Object.entries(sheets || {}).filter(
      ([, list]) => Array.isArray(list) && list.length
    );
    if (!activeSheets.length) continue;

    sections.push(section(
      `Dossier · ${groupName}`,
      activeSheets
        .map(([sheetName, list]) => `
          <div class="stack-list" style="margin-bottom:10px;">
            <div class="stack-row">
              <span>${escapeHtml(sheetName)}</span>
              <strong>${list.length} rows</strong>
            </div>
            ${list.slice(0, 4).map((item) => {
              const entries = Object.entries(item || {}).slice(0, 4);
              const label = entries[0]?.[1] || entries[0]?.[0] || "row";
              const value = entries.slice(1).map(([key, val]) => `${key}: ${val}`).join(" · ");
              return `
                <div class="stack-row">
                  <span>${escapeHtml(label)}</span>
                  <strong>${escapeHtml(value || "linked")}</strong>
                </div>
              `;
            }).join("")}
          </div>
        `)
        .join("")
    ));
  }

  return sections.join("") || '<p class="subtle">No region-scoped dossier rows resolved for this region.</p>';
}

export function renderRegionTab(state) {
  const data = state.data || {};
  const act = state.getActiveAct?.() || null;
  const region = state.getActiveRegion?.() || null;
  const chemistry = state.getRegionChemistryBreakdown?.() || {
    nutrients: [],
    recipes: [],
    effects: [],
    chemistryProgression: [],
    chemistryFailureStates: [],
    regionChemistry: [],
    resourceRegionMap: []
  };

  const activeSubtab =
    state.get().workspace?.activeSubtabs?.region || "selection";

  const activeDossier = state.getActiveRegionDossier?.() || null;

  const identityRows = filterWorldRows(
    data.regionIdentitySheets || [],
    region,
    act,
    { includeActFallback: false }
  );

  const objectiveRows = filterWorldRows(
    data.regionObjectives || [],
    region,
    act,
    { includeActFallback: false }
  );

  const riskRows = filterWorldRows(
    data.regionRiskMatrix || [],
    region,
    act,
    { includeActFallback: false }
  );

  const traversalRows = filterWorldRows(
    data.regionTraversalModes || [],
    region,
    act,
    { includeActFallback: false }
  );

  const microclimateRows = filterWorldRows(
    data.regionMicroclimates || [],
    region,
    act,
    { includeActFallback: false }
  );

  const visualRows = getVisualLanguageRows(data, region, act, {
    identityRows,
    objectiveRows,
    riskRows,
    traversalRows,
    microclimateRows
  });

  const bandPhaseRows = filterWorldRows(
    data.bandsPhases || [],
    region,
    act,
    { includeActFallback: true }
  );

  const puzzleLawRows = filterWorldRows(
    data.puzzleLaws || [],
    region,
    act,
    { includeActFallback: true }
  );

  const ambientRows = filterWorldRows(
    data.ambientEncounters || [],
    region,
    act,
    { includeActFallback: false }
  );

  const regionEcology = (data.regionEcology || []).filter((item) => {
    const itemRegionId = String(item.regionId || "").trim().toLowerCase();
    const itemRegionName = String(item.regionName || "").trim().toLowerCase();
    const activeRegionId = String(region?.regionId || "").trim().toLowerCase();
    const activeRegionName = String(region?.name || "").trim().toLowerCase();

    return (
      (itemRegionId && itemRegionId === activeRegionId) ||
      (itemRegionName && itemRegionName === activeRegionName)
    );
  });

  const regionBosses = state.getActiveRegionBosses?.() || [];
  const rivalRows = state.getActiveRivalEncounters?.() || [];

  const ecologyBands = unique(regionEcology.map((item) => item.entityBand));
  const ecologyRoles = unique(regionEcology.map((item) => item.encounterRole));
  const socialBehaviors = unique(
    regionEcology.map((item) => item.socialBehavior)
  );
  const threatProfiles = unique(
    regionEcology.map((item) => item.threatSupportProfile)
  );

  if (activeSubtab === "dossier") {
    if (!activeDossier) {
      return `
        <div class="group">
          <h3>Region Dossier</h3>
          <p class="subtle">No dossier has been generated for the active region.</p>
        </div>
      `;
    }

    return `
      <div class="group">
        <h3>Region Dossier</h3>
        <p class="subtle">A generated connector object that pulls region-linked rows from world, resource, ecology, route, encounter, faction, orbiter, and relic workbook sheets.</p>

        ${rows(
          [
            { name: "Dossier", value: activeDossier.dossierId || "—" },
            { name: "Region", value: activeDossier.regionName || region?.name || "—" },
            { name: "Act", value: activeDossier.actId || act?.actId || "—" },
            { name: "Region Scoped Rows", value: activeDossier.totalRegionScopedRows || 0 },
            {
              name: "Act Context Sheets",
              value: Object.keys(activeDossier.actContext || {}).length
            }
          ],
          "name",
          "value"
        )}

        ${section("Dossier Group Counts", rows(dossierGroupRows(activeDossier), "name", "value"))}
        ${dossierSheetSections(activeDossier)}
      </div>
    `;
  }

  if (activeSubtab === "chemistry") {
    return `
      <div class="group">
        <h3>Region Chemistry</h3>

        ${rows(
          [
            { name: "Region", value: region?.name || "—" },
            { name: "Nutrients", value: chemistry.nutrients?.length || 0 },
            { name: "Recipes", value: chemistry.recipes?.length || 0 },
            { name: "Effects", value: chemistry.effects?.length || 0 },
            {
              name: "Region Chemistry Rows",
              value: chemistry.regionChemistry?.length || 0
            },
            {
              name: "Chemistry Progression Rows",
              value: chemistry.chemistryProgression?.length || 0
            },
            {
              name: "Failure State Rows",
              value: chemistry.chemistryFailureStates?.length || 0
            }
          ],
          "name",
          "value"
        )}

        ${section(
          "Scoped Nutrients",
          chemistry.nutrients?.length
            ? rows(
                chemistry.nutrients.map((item) => ({
                  name: item.nutrientName || item.name || "Nutrient",
                  value:
                    item.gameplayFunction ||
                    item.ecologyRelation ||
                    item.role ||
                    item.riskSignature ||
                    item.nutrientClass ||
                    "nutrient"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No nutrients resolved for this region.</p>'
        )}

        ${section(
          "Scoped Recipes",
          chemistry.recipes?.length
            ? rows(
                chemistry.recipes.map((item) => ({
                  name: item.name || "Recipe",
                  value:
                    item.outputsOrEffects ||
                    item.target ||
                    item.recipeType ||
                    item.pathLean ||
                    "recipe"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No recipes resolved for this region.</p>'
        )}

        ${section(
          "Region Chemistry Rows",
          chemistry.regionChemistry?.length
            ? rows(
                chemistry.regionChemistry.map((item) => ({
                  name: item.recipeName || item.regionChemistryId || "Chemistry",
                  value:
                    item.localEffect ||
                    item.playerEffect ||
                    item.recipeType ||
                    item.pathLean ||
                    "region chemistry"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No region chemistry rows resolved.</p>'
        )}

        ${section(
          "Chemistry Progression",
          chemistry.chemistryProgression?.length
            ? rows(
                chemistry.chemistryProgression.map((item) => ({
                  name: item.stageName || item.progressionId || "Progression",
                  value:
                    item.transitionRule ||
                    item.unlockCondition ||
                    item.reveal ||
                    item.notes ||
                    "progression"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No chemistry progression rows resolved.</p>'
        )}
      </div>
    `;
  }

  if (activeSubtab === "ecology") {
    return `
      <div class="group">
        <h3>Region Ecology</h3>

        ${rows(
          [
            { name: "Region", value: region?.name || "—" },
            { name: "Ecology Rows", value: regionEcology.length },
            { name: "Entity Bands", value: ecologyBands.length },
            { name: "Encounter Roles", value: ecologyRoles.length },
            { name: "Boss / Threat Rows", value: regionBosses.length },
            { name: "Rival Encounter Rows", value: rivalRows.length }
          ],
          "name",
          "value"
        )}

        ${section(
          "Ecology Identity",
          rows(
            [
              { name: "Entity Bands", value: ecologyBands },
              { name: "Encounter Roles", value: ecologyRoles },
              { name: "Social Behaviors", value: socialBehaviors },
              { name: "Threat / Support", value: threatProfiles }
            ],
            "name",
            "value"
          )
        )}

        ${section(
          "Region Ecology Rows",
          regionEcology.length
            ? rows(
                regionEcology.map((item) => ({
                  name:
                    item.entityName ||
                    item.entityBand ||
                    item.entityId ||
                    "Entity",
                  value:
                    item.encounterRole ||
                    item.socialBehavior ||
                    item.threatSupportProfile ||
                    item.spawnPattern ||
                    "ecology"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No region ecology rows loaded.</p>'
        )}

        ${section(
          "Boss / Threat Pressure",
          regionBosses.length
            ? rows(
                regionBosses.map((item) => ({
                  name: item.bossOrThreat || item.bossFamily || "Threat",
                  value:
                    item.worldTruthTested ||
                    item.chemistryPressure ||
                    item.rewardUnlock ||
                    "boss pressure"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No boss/threat rows matched this region.</p>'
        )}

        ${section(
          "Rival Pressure",
          rivalRows.length
            ? rows(
                rivalRows.map((item) => ({
                  name: item.rivalCoreType || "Rival",
                  value:
                    item.encounterMode ||
                    item.systemUsedAgainstPlayer ||
                    item.escalationPattern ||
                    "rival"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No rival encounter rows matched this region.</p>'
        )}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Region Selection</h3>

      ${rows(
        [
          { name: "Act", value: act?.name || act?.actId || "—" },
          { name: "Region", value: region?.name || "—" },
          { name: "Region ID", value: region?.regionId || "—" },
          { name: "Region Type", value: region?.regionType || "—" },
          {
            name: "One-Sentence Role",
            value: region?.oneSentenceRole || "—"
          },
          {
            name: "Chambers In Region",
            value: state.getChambersForActiveRegion?.().length || 0
          }
        ],
        "name",
        "value"
      )}

      ${section(
        "Region Identity",
        identityRows.length
          ? rows(
              identityRows.map((item) => ({
                name: item.identity || item.regionName || "Identity",
                value:
                  item.purpose ||
                  item.playerExperience ||
                  item.chemistryFocus ||
                  "identity"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No region identity rows resolved.</p>'
      )}

      ${section(
        "Region Objectives",
        objectiveRows.length
          ? rows(
              objectiveRows.map((item) => ({
                name: item.objectiveFamily || item.regionName || "Objective",
                value:
                  item.primaryPlayerGoal ||
                  item.systemFocus ||
                  item.chemistryFocus ||
                  "objective"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No region objective rows resolved.</p>'
      )}

      ${section(
        "Region Risk Matrix",
        riskRows.length
          ? rows(
              riskRows.map((item) => ({
                name: item.primaryRiskType || item.regionName || "Risk",
                value:
                  item.riskSignature ||
                  item.chemistryPressure ||
                  item.failureEscalation ||
                  "risk"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No region risk matrix rows resolved.</p>'
      )}

      ${section(
        "Traversal Modes",
        traversalRows.length
          ? rows(
              traversalRows.map((item) => ({
                name: item.traversalMode || item.regionName || "Traversal",
                value:
                  item.movementFeel ||
                  item.mainTest ||
                  item.helpfulChemistry ||
                  "traversal"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No traversal rows resolved.</p>'
      )}

      ${section(
        "Microclimates",
        microclimateRows.length
          ? rows(
              microclimateRows.map((item) => ({
                name: item.microclimateName || "Microclimate",
                value:
                  item.conditions ||
                  item.playerEffect ||
                  item.visualCue ||
                  "microclimate"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No microclimate rows resolved.</p>'
      )}

      ${section(
        "Visual Language Packs",
        visualRows.length
          ? rows(
              visualRows.map((item) => ({
                name: item.pack || "Visual Pack",
                value:
                  item.primaryShapes ||
                  item.motionLogic ||
                  item.bestUsedFor ||
                  "visual language"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No visual language rows resolved.</p>'
      )}

      ${section(
        "Bands / Phases",
        bandPhaseRows.length
          ? rows(
              bandPhaseRows.map((item) => ({
                name: item.bandName || item.bandPhaseId || "Band",
                value:
                  item.phaseRole ||
                  item.chemistryFocus ||
                  item.playerState ||
                  "phase"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No band/phase rows resolved.</p>'
      )}

      ${section(
        "Puzzle Laws",
        puzzleLawRows.length
          ? rows(
              puzzleLawRows.map((item) => ({
                name: item.family || "Puzzle Law",
                value:
                  item.coreLaw ||
                  item.playerVerbFocus ||
                  item.regionExamples ||
                  "puzzle"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No puzzle law rows resolved.</p>'
      )}

      ${section(
        "Ambient Encounters",
        ambientRows.length
          ? rows(
              ambientRows.map((item) => ({
                name: item.encounterName || "Encounter",
                value:
                  item.category ||
                  item.playerExperience ||
                  item.threatOrGift ||
                  "ambient"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No ambient encounter rows resolved.</p>'
      )}
    </div>
  `;
}
