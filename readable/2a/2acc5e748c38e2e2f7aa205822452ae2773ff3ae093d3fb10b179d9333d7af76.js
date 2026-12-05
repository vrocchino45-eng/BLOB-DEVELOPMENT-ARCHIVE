function rows(items, leftKey, rightKey) {
  if (!items?.length) return '<p class="subtle">No data loaded.</p>';

  return `
    <div class="stack-list">
      ${items
        .map((item) => {
          const left = item?.[leftKey] ?? "—";
          const right = Array.isArray(item?.[rightKey])
            ? item[rightKey].join(", ")
            : (item?.[rightKey] ?? "—");

          return `
            <div class="stack-row">
              <span>${left}</span>
              <strong>${right}</strong>
            </div>
          `;
        })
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

function matchRegionScopedRow(row, region, act) {
  const regionId = normalize(region?.regionId);
  const regionName = normalize(region?.name);
  const actId = normalize(act?.actId);
  const actName = normalize(act?.name);

  const values = [
    row?.regionId,
    row?.region_id,
    row?.regionName,
    row?.region_name,
    row?.firstRegion,
    row?.first_region,
    row?.region,
    row?.actId,
    row?.act_id,
    row?.act,
    row?.firstAct,
    row?.first_act,
    row?.actName,
    row?.act_name
  ]
    .filter(Boolean)
    .map(normalize);

  return (
    values.includes(regionId) ||
    values.includes(regionName) ||
    values.includes(actId) ||
    values.includes(actName)
  );
}

export function renderChemistryTab(state) {
  const s = state.get();
  const activeSubtab =
    s.workspace?.activeSubtabs?.chemistry || "nutrients";

  const chemistry = state.data?.chemistry || {};
  const activeRegion = state.getActiveRegion?.();
  const activeAct = state.getActiveAct?.();
  const activeRegionName = activeRegion?.name || "";

  const verbs = chemistry.verbs || [];
  const regionChemistry = chemistry.regionChemistry || [];
  const resourceRegionMap = chemistry.resourceRegionMap || [];
  const chemistryProgression = chemistry.chemistryProgression || [];
  const chemistryFailureStates = chemistry.chemistryFailureStates || [];

  const breakdown = state.getRegionChemistryBreakdown?.() || {
    nutrients: [],
    verbs: [],
    recipes: [],
    effects: [],
    regionChemistry: []
  };

  const activeRegionRows = regionChemistry.filter((row) =>
    matchRegionScopedRow(row, activeRegion, activeAct)
  );

  const activeResourceRows = resourceRegionMap.filter((row) =>
    matchRegionScopedRow(row, activeRegion, activeAct)
  );

  switch (activeSubtab) {
    case "nutrients":
      return `
        <div class="group">
          <h3>Nutrients</h3>
          ${
            breakdown.nutrients.length
              ? rows(
                  breakdown.nutrients.map((item) => ({
                    left: item.nutrientName || item.name,
                    right:
                      item.family ||
                      item.nutrientClass ||
                      item.typicalForm ||
                      item.sourceForm ||
                      "nutrient"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No nutrients resolved for the active region.</p>'
          }

          ${section(
            "Nutrient Presence In Active Region",
            breakdown.nutrients.length
              ? rows(
                  breakdown.nutrients.map((item) => ({
                    left: item.nutrientName || item.name,
                    right: [
                      item.firstAct || "—",
                      item.firstRegion || "—"
                    ].join(" • ")
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No nutrient placement data resolved.</p>'
          )}
        </div>
      `;

    case "verbs":
      return `
        <div class="group">
          <h3>Chemistry Verbs</h3>
          ${
            verbs.length
              ? rows(
                  verbs.map((item) => ({
                    left: item.name,
                    right: item.pathBias || item.mainRisk || "verb"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No chemistry verbs loaded from registry.</p>'
          }

          ${section(
            "Verb Function",
            verbs.length
              ? rows(
                  verbs.map((item) => ({
                    left: item.name,
                    right: item.mainUses || item.definition || "—"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No verb function data loaded.</p>'
          )}
        </div>
      `;

    case "recipes":
      return `
        <div class="group">
          <h3>Recipes</h3>
          ${
            breakdown.recipes.length
              ? rows(
                  breakdown.recipes.map((item) => ({
                    left: item.name,
                    right: item.recipeType || item.bandId || "recipe"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No recipes resolved for the active region.</p>'
          }

          ${section(
            "Recipe Inputs / Verbs",
            breakdown.recipes.length
              ? rows(
                  breakdown.recipes.map((item) => ({
                    left: item.name,
                    right: [
                      (item.inputs || []).join(", ") || "no inputs",
                      (item.verbs || []).join(", ") || "no verbs"
                    ].join(" • ")
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No recipe input data resolved.</p>'
          )}

          ${section(
            "Recipe Outcomes",
            breakdown.recipes.length
              ? rows(
                  breakdown.recipes.map((item) => ({
                    left: item.name,
                    right:
                      item.outputsOrEffects ||
                      item.target ||
                      item.riskSignature ||
                      "—"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No recipe outcome data resolved.</p>'
          )}
        </div>
      `;

    case "effects":
      return `
        <div class="group">
          <h3>Effects</h3>
          ${
            breakdown.effects.length
              ? rows(
                  breakdown.effects.map((item) => ({
                    left: item.name,
                    right: item.effectType || item.mood || "effect"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No effects resolved for the active region.</p>'
          }

          ${section(
            "Effect Outcomes",
            breakdown.effects.length
              ? rows(
                  breakdown.effects.map((item) => ({
                    left: item.name,
                    right: item.outcome || item.trigger || "—"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No effect outcome data resolved.</p>'
          )}
        </div>
      `;

    case "progression":
      return `
        <div class="group">
          <h3>Chemistry Progression</h3>
          ${
            chemistryProgression.length
              ? rows(
                  chemistryProgression.map((item) => ({
                    left: item.bandName || item.band || "band",
                    right: item.playerMeaning || item.newResourceFocus || "progression"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No chemistry progression rows loaded.</p>'
          }

          ${section(
            "Verb Expansion",
            chemistryProgression.length
              ? rows(
                  chemistryProgression.map((item) => ({
                    left: item.bandName || item.band || "band",
                    right: (item.verbExpansion || []).join(", ") || "—"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No progression verb expansion data loaded.</p>'
          )}
        </div>
      `;

    case "failure_states":
      return `
        <div class="group">
          <h3>Chemistry Failure States</h3>
          ${
            chemistryFailureStates.length
              ? rows(
                  chemistryFailureStates.map((item) => ({
                    left: item.failureState || item.name || "failure",
                    right: item.playerLesson || item.recoveryMethod || "failure state"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No chemistry failure states loaded.</p>'
          }

          ${section(
            "Recovery",
            chemistryFailureStates.length
              ? rows(
                  chemistryFailureStates.map((item) => ({
                    left: item.failureState || item.name || "failure",
                    right: item.recoveryMethod || item.longerConsequence || "—"
                  })),
                  "left",
                  "right"
                )
              : '<p class="subtle">No chemistry recovery data loaded.</p>'
          )}
        </div>
      `;

    default:
      return `
        <div class="group">
          <h3>Region Chemistry</h3>
          ${
            activeRegionName
              ? `
                ${rows(
                  [
                    { left: "Active Region", right: activeRegionName },
                    { left: "Region Chemistry Rows", right: activeRegionRows.length },
                    { left: "Region Resource Rows", right: activeResourceRows.length },
                    { left: "Scoped Nutrients", right: breakdown.nutrients.length },
                    { left: "Scoped Recipes", right: breakdown.recipes.length },
                    { left: "Scoped Effects", right: breakdown.effects.length }
                  ],
                  "left",
                  "right"
                )}

                ${section(
                  "Region Chemistry Recipes",
                  activeRegionRows.length
                    ? rows(
                        activeRegionRows.map((item) => ({
                          left: item.recipeName || "Unnamed recipe",
                          right:
                            item.localEffect ||
                            item.playerEffect ||
                            item.recipeType ||
                            "region chemistry"
                        })),
                        "left",
                        "right"
                      )
                    : `<p class="subtle">No region chemistry rows mapped to this region.</p>`
                )}

                ${section(
                  "Resource Region Map",
                  activeResourceRows.length
                    ? rows(
                        activeResourceRows.map((item) => ({
                          left: item.resourceName || "Unnamed resource",
                          right: item.whatItTeaches || "resource teaching"
                        })),
                        "left",
                        "right"
                      )
                    : `<p class="subtle">No resource-region rows mapped to this region.</p>`
                )}
              `
              : `<p class="subtle">No active region selected.</p>`
          }
        </div>
      `;
  }
}