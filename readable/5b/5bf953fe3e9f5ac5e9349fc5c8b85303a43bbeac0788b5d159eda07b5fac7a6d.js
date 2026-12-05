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

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

export function renderChamberTab(state) {
  const chamber = state.getActiveChamber?.() || null;
  const region = state.getActiveRegion?.() || null;
  const act = state.getActiveAct?.() || null;
  const tab = state.get().workspace?.activeSubtabs?.chamber || "selection";

  const regionEcology = state.data?.regionEcology || [];
  const entitiesById = state.data?.index?.entitiesRegistryById || {};
  const chemistry = state.getRegionChemistryBreakdown?.() || {
    nutrients: [],
    recipes: [],
    effects: [],
    regionChemistry: []
  };

  const chamberRows = regionEcology.filter((row) => {
    const chamberId = normalize(chamber?.chamberId);
    const chamberName = normalize(chamber?.name);

    return (
      normalize(row.chamberId) === chamberId ||
      normalize(row.chamberName) === chamberName
    );
  });

  const identityRows = filterWorldRows(
    state.data?.regionIdentitySheets || [],
    region,
    act,
    { includeActFallback: false }
  );

  const traversalRows = filterWorldRows(
    state.data?.regionTraversalModes || [],
    region,
    act,
    { includeActFallback: false }
  );

  const microclimateRows = filterWorldRows(
    state.data?.regionMicroclimates || [],
    region,
    act,
    { includeActFallback: false }
  );

  const visualRows = getVisualLanguageRows(state.data, region, act, {
    identityRows,
    traversalRows,
    microclimateRows
  });

  if (tab === "ecology") {
    return `
      <div class="group">
        <h3>Chamber Ecology</h3>

        ${rows(
          [
            { name: "Chamber", value: chamber?.name || "—" },
            { name: "Region", value: region?.name || "—" },
            { name: "Ecology Rows", value: chamberRows.length }
          ],
          "name",
          "value"
        )}

        ${section(
          "Spawn Presence",
          chamberRows.length
            ? rows(
                chamberRows.map((row) => ({
                  name:
                    entitiesById[row.entityId]?.name ||
                    row.entityName ||
                    row.entityId ||
                    row.entityBand ||
                    "Entity",
                  value: `${row.spawnCount ?? 0} • ${row.spawnPattern || "scatter"}`
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No chamber ecology rows loaded.</p>'
        )}

        ${section(
          "Encounter Role",
          chamberRows.length
            ? rows(
                chamberRows.map((row) => ({
                  name:
                    entitiesById[row.entityId]?.name ||
                    row.entityName ||
                    row.entityBand ||
                    "Entity",
                  value:
                    row.encounterRole ||
                    row.socialBehavior ||
                    row.threatSupportProfile ||
                    "role"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No chamber role data loaded.</p>'
        )}
      </div>
    `;
  }

  if (tab === "chemistry") {
    return `
      <div class="group">
        <h3>Chamber Tendencies</h3>

        ${rows(
          [
            { name: "Chamber", value: chamber?.name || "—" },
            { name: "Region", value: region?.name || "—" },
            { name: "Scoped Nutrients", value: chemistry.nutrients?.length || 0 },
            { name: "Scoped Recipes", value: chemistry.recipes?.length || 0 },
            { name: "Scoped Effects", value: chemistry.effects?.length || 0 }
          ],
          "name",
          "value"
        )}

        ${section(
          "Entity Chemistry Bias",
          chamberRows.length
            ? rows(
                chamberRows.map((row) => ({
                  name:
                    entitiesById[row.entityId]?.name ||
                    row.entityName ||
                    row.entityBand ||
                    "Entity",
                  value:
                    Array.isArray(entitiesById[row.entityId]?.chemistryBias)
                      ? entitiesById[row.entityId].chemistryBias.join(", ")
                      : entitiesById[row.entityId]?.chemistryBias || "—"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No chamber chemistry rows loaded.</p>'
        )}

        ${section(
          "Region Nutrients Affecting Chamber",
          chemistry.nutrients?.length
            ? rows(
                chemistry.nutrients.map((item) => ({
                  name: item.nutrientName || item.name || "Nutrient",
                  value:
                    item.gameplayFunction ||
                    item.ecologyRelation ||
                    item.role ||
                    item.riskSignature ||
                    "nutrient"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No nutrients resolved for this chamber region.</p>'
        )}

        ${section(
          "Region Recipes Affecting Chamber",
          chemistry.recipes?.length
            ? rows(
                chemistry.recipes.map((item) => ({
                  name: item.name || "Recipe",
                  value:
                    item.outputsOrEffects ||
                    item.target ||
                    item.recipeType ||
                    "recipe"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No recipes resolved for this chamber region.</p>'
        )}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Chamber Selection</h3>

      ${rows(
        [
          { name: "Chamber", value: chamber?.name || "—" },
          { name: "Chamber ID", value: chamber?.chamberId || "—" },
          { name: "Region", value: region?.name || chamber?.regionId || "—" },
          { name: "Region Type", value: region?.regionType || "—" },
          { name: "Chamber Ecology Rows", value: chamberRows.length },
          { name: "Microclimate Rows", value: microclimateRows.length },
          { name: "Visual Language Packs", value: visualRows.length }
        ],
        "name",
        "value"
      )}

      ${section(
        "Traversal Modes Around Chamber",
        traversalRows.length
          ? rows(
              traversalRows.map((item) => ({
                name: item.traversalMode || "Traversal",
                value:
                  item.movementFeel ||
                  item.mainTest ||
                  item.helpfulChemistry ||
                  "traversal"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No traversal rows resolved for this chamber region.</p>'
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
    </div>
  `;
}


