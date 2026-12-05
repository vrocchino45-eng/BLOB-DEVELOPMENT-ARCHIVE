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

function options(list, valueKey, labelKey, activeValue) {
  return (list || [])
    .map(
      (item) => `
        <option value="${item[valueKey]}" ${
          item[valueKey] === activeValue ? "selected" : ""
        }>
          ${item[labelKey] || item[valueKey]}
        </option>
      `
    )
    .join("");
}

function toggleRows(items, activeIds, idKey, leftKey, rightKey) {
  return `
    <div class="stack-list">
      ${(items || [])
        .map((item) => {
          const active = (activeIds || []).includes(item[idKey]);
          return `
            <button
              class="stack-row"
              type="button"
              data-toggle-ability-id="${item[idKey]}"
              style="text-align:left; cursor:pointer; ${
                active ? "outline:1px solid rgba(120,215,255,0.55);" : ""
              }"
            >
              <span>${item[leftKey] ?? "—"}</span>
              <strong>${active ? "Equipped" : item[rightKey] ?? "—"}</strong>
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function detailCard(title, fields) {
  return `
    <div class="group" style="margin-top:16px;">
      <h3>${title}</h3>
      <div class="stack-list">
        ${fields
          .map(
            (field) => `
              <div class="stack-row">
                <span>${field.label}</span>
                <strong>${
                  Array.isArray(field.value)
                    ? field.value.join(", ")
                    : (field.value ?? "—")
                }</strong>
              </div>
            `
          )
          .join("")}
      </div>
    </div>
  `;
}

function formatNumber(value, digits = 2) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(digits) : "—";
}

function requirementRow(label, current, required) {
  const req = Number(required || 0);
  const cur = Number(current || 0);

  if (!req) {
    return { label, value: "Not required" };
  }

  return {
    label,
    value: `${formatNumber(cur)} / ${formatNumber(req)}`
  };
}

export function renderCoreTab(state) {
  const s = state.get();
  const core = state.getResolvedCoreProfile?.() || null;
  const growthStates = state.data.coreGrowth || [];
  const archetypePaths = state.data.archetypePaths || [];
  const playerAbilities = state.data.playerAbilities || [];
  const bossThreats = state.data.bossThreats || [];
  const coreRivalLadders = state.data.coreRivalLadders || [];
  const rivalCoreEncounters = state.data.rivalCoreEncounters || [];
  const bossesByRegion = state.data.bossesByRegion || [];

  const activeGrowth = state.getResolvedGrowthState?.() || null;
  const activePath = state.getResolvedArchetypePath?.() || null;
  const equippedAbilities = state.getResolvedPlayerAbilities?.() || [];

  const progressionState = state.getProgressionState?.() || {};
  const progressionCurrencies = progressionState.currencies || {};
  const progressionTotals = progressionState.totals || {};
  const currentGrowthMatrix = state.getResolvedGrowthMatrix?.() || null;
  const nextGrowthMatrix = state.getResolvedNextGrowthMatrix?.() || null;
  const currentScaleModel = state.getResolvedCoreScaleModel?.() || null;
  const nextScaleModel = state.getResolvedNextCoreScaleModel?.() || null;
  const activeBranchRule = state.getResolvedBranchRule?.() || null;
  const activeArchetypeEvolutionPath =
    state.getResolvedArchetypeEvolutionPath?.() || null;
  const activeCoreChemistryGrowth =
    state.getResolvedCoreChemistryGrowthMatrix?.() || null;
  const activeAbilityEvolutionRows =
    state.getResolvedAbilityEvolutionRows?.() || [];
  const activeOrbiterBondRows =
    state.getResolvedOrbiterBondProgressionRows?.() || [];

  const activeSubtab = s.workspace?.activeSubtabs?.core || "profile";

  if (activeSubtab === "abilities") {
    return `
      <div class="group">
        <h3>Player Abilities</h3>

        ${toggleRows(
          playerAbilities,
          s.core?.equippedAbilityIds || [],
          "abilityId",
          "abilityName",
          "primaryPath"
        )}

        ${section(
          "Equipped Ability Detail",
          equippedAbilities.length
            ? rows(
                equippedAbilities.map((item) => ({
                  name: item.abilityName || item.abilityId || "Ability",
                  value:
                    item.primaryPath ||
                    item.input ||
                    item.effect ||
                    item.chemistryRelation ||
                    "ability"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No equipped abilities resolved.</p>'
        )}

        ${section(
          "Ability Evolution",
          activeAbilityEvolutionRows.length
            ? rows(
                activeAbilityEvolutionRows.map((item) => ({
                  name: item.abilityName || item.abilityId || "Ability Evolution",
                  value:
                    item.successfulUsesRequired ||
                    item.evolutionTier ||
                    item.visualShift ||
                    "evolution"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No active ability evolution rows resolved.</p>'
        )}

        ${section(
          "All Ability Detail",
          playerAbilities.length
            ? rows(
                playerAbilities.map((item) => ({
                  name: item.abilityName || item.abilityId || "Ability",
                  value:
                    item.primaryPath ||
                    item.input ||
                    item.effect ||
                    item.chemistryRelation ||
                    "ability"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No player abilities loaded.</p>'
        )}
      </div>
    `;
  }

  if (activeSubtab === "growth") {
    return `
      <div class="group">
        <h3>Core Growth State</h3>

        <label for="core-growth-select">Growth State</label>
        <select id="core-growth-select">
          ${options(
            growthStates,
            "growthStateId",
            "stateName",
            s.core?.activeGrowthStateId
          )}
        </select>

        <h3 style="margin-top:16px;">Archetype Path</h3>
        <label for="core-path-select">Archetype Path</label>
        <select id="core-path-select">
          ${options(
            archetypePaths,
            "archetypePathId",
            "pathName",
            s.core?.activeArchetypePathId
          )}
        </select>

        ${detailCard("Current Growth Selection", [
          {
            label: "Growth State",
            value: activeGrowth?.stateName || "—"
          },
          {
            label: "Stage Band",
            value: activeGrowth?.stageBand || "—"
          },
          {
            label: "Archetype Path",
            value: activePath?.pathName || "—"
          },
          {
            label: "RPG Echo",
            value: activePath?.rpgEcho || "—"
          }
        ])}

        ${detailCard("Progression Snapshot", [
          {
            label: "Current Growth Matrix",
            value:
              currentGrowthMatrix?.growthStateName ||
              currentGrowthMatrix?.growthStateId ||
              activeGrowth?.stateName ||
              "—"
          },
          {
            label: "Next Growth Matrix",
            value:
              nextGrowthMatrix?.growthStateName ||
              nextGrowthMatrix?.growthStateId ||
              "—"
          },
          {
            label: "Current Scale Model",
            value:
              currentScaleModel?.scaleLabel ||
              currentScaleModel?.growthStateName ||
              "—"
          },
          {
            label: "Next Scale Model",
            value:
              nextScaleModel?.scaleLabel ||
              nextScaleModel?.growthStateName ||
              "—"
          },
          {
            label: "Growth Progress Ratio",
            value: formatNumber(progressionState.growthProgressRatio ?? 0)
          },
          {
            label: "Branch Rule",
            value: activeBranchRule?.branchName || "—"
          },
          {
            label: "Archetype Evolution Path",
            value:
              activeArchetypeEvolutionPath?.pathName ||
              activePath?.pathName ||
              "—"
          },
          {
            label: "Chemistry Use Pattern",
            value: activeCoreChemistryGrowth?.chemistryUsePattern || "—"
          }
        ])}

        ${detailCard("Progression Currencies", [
          { label: "Mass", value: formatNumber(progressionCurrencies.mass ?? 0) },
          { label: "Structure", value: formatNumber(progressionCurrencies.structure ?? 0) },
          { label: "Resonance", value: formatNumber(progressionCurrencies.resonance ?? 0) },
          { label: "Memory", value: formatNumber(progressionCurrencies.memory ?? 0) },
          { label: "Pressure", value: formatNumber(progressionCurrencies.pressure ?? 0) },
          { label: "Bloom", value: formatNumber(progressionCurrencies.bloom ?? 0) }
        ])}

        ${detailCard("Progression Totals", [
          {
            label: "Physical Growth",
            value: formatNumber(progressionTotals.physicalGrowth ?? 0)
          },
          {
            label: "Ability Growth",
            value: formatNumber(progressionTotals.abilityGrowth ?? 0)
          },
          {
            label: "Orbiter Growth",
            value: formatNumber(progressionTotals.orbiterGrowth ?? 0)
          },
          {
            label: "Absorbed Entities",
            value: formatNumber(progressionTotals.absorbedEntities ?? 0, 0)
          },
          {
            label: "Absorbed Relics",
            value: formatNumber(progressionTotals.absorbedRelics ?? 0, 0)
          },
          {
            label: "Absorbed Nutrients",
            value: formatNumber(progressionTotals.absorbedNutrients ?? 0, 0)
          },
          {
            label: "Recipes Completed",
            value: formatNumber(progressionTotals.recipesCompleted ?? 0, 0)
          },
          {
            label: "Boss Defeats",
            value: formatNumber(progressionTotals.bossDefeats ?? 0, 0)
          },
          {
            label: "Rival Survivals",
            value: formatNumber(progressionTotals.rivalSurvivals ?? 0, 0)
          },
          {
            label: "Ability Successes",
            value: formatNumber(progressionTotals.abilitySuccesses ?? 0, 0)
          }
        ])}

        ${
          nextGrowthMatrix
            ? detailCard("Next Growth Requirements", [
                requirementRow(
                  "Mass",
                  progressionCurrencies.mass,
                  nextGrowthMatrix.requiredMass
                ),
                requirementRow(
                  "Structure",
                  progressionCurrencies.structure,
                  nextGrowthMatrix.requiredStructure
                ),
                requirementRow(
                  "Resonance",
                  progressionCurrencies.resonance,
                  nextGrowthMatrix.requiredResonance
                ),
                requirementRow(
                  "Memory",
                  progressionCurrencies.memory,
                  nextGrowthMatrix.requiredMemory
                ),
                requirementRow(
                  "Pressure",
                  progressionCurrencies.pressure,
                  nextGrowthMatrix.requiredPressure
                ),
                requirementRow(
                  "Bloom",
                  progressionCurrencies.bloom,
                  nextGrowthMatrix.requiredBloom
                ),
                requirementRow(
                  "Ability Successes",
                  progressionTotals.abilitySuccesses,
                  nextGrowthMatrix.requiredAbilitySuccesses
                ),
                requirementRow(
                  "Absorptions",
                  (Number(progressionTotals.absorbedEntities || 0) +
                    Number(progressionTotals.absorbedNutrients || 0)),
                  nextGrowthMatrix.requiredAbsorptions
                ),
                requirementRow(
                  "Recipes Completed",
                  progressionTotals.recipesCompleted,
                  nextGrowthMatrix.requiredRecipesCompleted
                ),
                requirementRow(
                  "Rival Survivals",
                  progressionTotals.rivalSurvivals,
                  nextGrowthMatrix.requiredRivalSurvivals
                ),
                requirementRow(
                  "Boss Defeats",
                  progressionTotals.bossDefeats,
                  nextGrowthMatrix.requiredBossDefeats
                ),
                {
                  label: "Body Change",
                  value: nextGrowthMatrix.bodyChange || "—"
                },
                {
                  label: "Ability Slot Unlock",
                  value: nextGrowthMatrix.abilitySlotUnlock ?? "—"
                },
                {
                  label: "Orbiter Slot Unlock",
                  value: nextGrowthMatrix.orbiterSlotUnlock ?? "—"
                }
              ])
            : '<div class="group" style="margin-top:16px;"><h3>Next Growth Requirements</h3><p class="subtle">No next growth matrix resolved.</p></div>'
        }

        ${section(
          "Growth States",
          growthStates.length
            ? rows(
                growthStates.map((item) => ({
                  name: item.stateName || item.growthStateId || "Growth",
                  value:
                    item.stageBand ||
                    item.worldLogic ||
                    item.stateMeaning ||
                    "growth"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No growth states loaded.</p>'
        )}

        ${section(
          "Archetype Paths",
          archetypePaths.length
            ? rows(
                archetypePaths.map((item) => ({
                  name: item.pathName || item.archetypePathId || "Path",
                  value:
                    item.rpgEcho ||
                    item.worldLogic ||
                    item.chemistryBias ||
                    "path"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No archetype paths loaded.</p>'
        )}
      </div>
    `;
  }

  if (activeSubtab === "runtime") {
    const activeRegionBosses = state.getActiveRegionBosses?.() || [];
    const activeRivalEncounters = state.getActiveRivalEncounters?.() || [];

    return `
      <div class="group">
        <h3>Core Runtime</h3>

        ${rows(
          [
            {
              name: "Core",
              value: core?.coreName || core?.name || core?.coreId || "Seed Core"
            },
            {
              name: "Active Growth State",
              value: activeGrowth?.stateName || "—"
            },
            {
              name: "Active Archetype Path",
              value: activePath?.pathName || "—"
            },
            {
              name: "Equipped Abilities",
              value: equippedAbilities.map((item) => item.abilityName)
            },
            {
              name: "Pulse Profile",
              value: s.core?.pulseProfile || "standard_pulse"
            },
            {
              name: "Runtime Speed",
              value: s.core?.runtimeSpeed ?? 1
            },
            {
              name: "Boss Rows In Region",
              value: activeRegionBosses.length
            },
            {
              name: "Rival Rows In Region",
              value: activeRivalEncounters.length
            }
          ],
          "name",
          "value"
        )}

        ${detailCard("Core Runtime Context", [
          {
            label: "Movement Profile",
            value: core?.movementProfile || s.core?.movementProfile || "glide"
          },
          {
            label: "Orbiter Slots",
            value: core?.orbiterSlots ?? 2
          },
          {
            label: "Pulse State",
            value: s.runtime?.pulseState || "idle"
          },
          {
            label: "Chemistry Field",
            value: s.runtime?.activeChemistryFields?.[0] || "neutral"
          },
          {
            label: "Derived Mood",
            value: s.runtime?.derivedCoreMood || "neutral"
          },
          {
            label: "Traversal Bias",
            value: s.runtime?.derivedTraversalBias || "balanced"
          },
          {
            label: "Pressure Bias",
            value: s.runtime?.derivedPressureBias || "stable"
          }
        ])}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Core Profile</h3>

      ${rows(
        [
          {
            name: "Core",
            value: core?.coreName || core?.name || core?.coreId || "Seed Core"
          },
          {
            name: "Movement Profile",
            value: core?.movementProfile || s.core?.movementProfile || "glide"
          },
          {
            name: "Orbiter Slots",
            value: core?.orbiterSlots ?? 2
          },
          {
            name: "Active Growth State",
            value: activeGrowth?.stateName || "—"
          },
          {
            name: "Active Archetype Path",
            value: activePath?.pathName || "—"
          },
          {
            name: "Equipped Ability Count",
            value: equippedAbilities.length
          }
        ],
        "name",
        "value"
      )}

      ${detailCard("Profile Progression Context", [
        {
          label: "Current Growth Matrix",
          value:
            currentGrowthMatrix?.growthStateName ||
            currentGrowthMatrix?.growthStateId ||
            "—"
        },
        {
          label: "Next Growth Matrix",
          value:
            nextGrowthMatrix?.growthStateName ||
            nextGrowthMatrix?.growthStateId ||
            "—"
        },
        {
          label: "Scale Label",
          value:
            currentScaleModel?.scaleLabel ||
            currentScaleModel?.growthStateName ||
            "—"
        },
        {
          label: "Growth Progress Ratio",
          value: formatNumber(progressionState.growthProgressRatio ?? 0)
        }
      ])}

      ${section(
        "Boss Threat Registry",
        bossThreats.length
          ? rows(
              bossThreats.map((item) => ({
                name:
                  item.bossOrThreat ||
                  item.threatArchetype ||
                  item.bossThreatId ||
                  "Boss Threat",
                value:
                  item.chemistryPressure ||
                  item.worldTruthTested ||
                  item.rewardUnlock ||
                  item.narrativeFunction ||
                  "threat"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No boss threat rows loaded.</p>'
      )}

      ${section(
        "Core Rival Ladders",
        coreRivalLadders.length
          ? rows(
              coreRivalLadders.map((item) => ({
                name:
                  item.rivalArchetype ||
                  item.rivalCoreType ||
                  item.coreRivalLadderId ||
                  "Rival Ladder",
                value:
                  item.midStageExpression ||
                  item.lateEndExpression ||
                  item.possibleResolutionOutcome ||
                  "rival ladder"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No core rival ladder rows loaded.</p>'
      )}

      ${section(
        "Rival Core Encounters",
        rivalCoreEncounters.length
          ? rows(
              rivalCoreEncounters.map((item) => ({
                name:
                  item.rivalCoreType ||
                  item.rivalCoreEncounterId ||
                  "Rival Encounter",
                value:
                  item.encounterMode ||
                  item.systemUsedAgainstPlayer ||
                  item.carryforwardMeaning ||
                  "rival encounter"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No rival core encounter rows loaded.</p>'
      )}

      ${section(
        "Bosses By Region",
        bossesByRegion.length
          ? rows(
              bossesByRegion.map((item) => ({
                name: item.bossOrThreat || item.bossRegionId || "Boss Region",
                value:
                  item.regionName ||
                  item.bossFamily ||
                  item.worldTruthTested ||
                  "boss region"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No bosses-by-region rows loaded.</p>'
      )}

      ${section(
        "Active Orbiter Bond Progression",
        activeOrbiterBondRows.length
          ? rows(
              activeOrbiterBondRows.map((item) => ({
                name:
                  item.orbiterLine ||
                  item.orbiterId ||
                  item.orbiterBondProgressionId ||
                  "Orbiter Bond",
                value:
                  item.bondStage ||
                  item.unlockName ||
                  item.supportBonus ||
                  "bond"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No active orbiter bond progression rows resolved.</p>'
      )}
    </div>
  `;
}
