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

export function renderEcologyTab(state, world) {
  const s = state.get();
  const activeSubtab = s.workspace?.activeSubtabs?.ecology || "entities";

  const entities = state.data?.entitiesRegistry || [];
  const entityBehaviors = state.data?.entityBehaviors || [];
  const regionEcology = state.data?.regionEcology || [];
  const entityLifeCycles = state.data?.entityLifeCycles || [];
  const entityVariants = state.data?.entityVariants || [];
  const entityMutationPaths = state.data?.entityMutationPaths || [];
  const entityFoodWebs = state.data?.entityFoodWebs || [];
  const relics = state.data?.relics || [];

  const activeRegion = state.getActiveRegion?.() || null;
  const activeChamber = state.getActiveChamber?.() || null;
  const activeBosses = state.getActiveRegionBosses?.() || [];
  const activeRivals = state.getActiveRivalEncounters?.() || [];

  const scopedRegionEcology = regionEcology.filter(
    (item) =>
      item.regionId === activeRegion?.regionId ||
      item.regionName === activeRegion?.name ||
      item.chamberId === activeChamber?.chamberId
  );

  if (activeSubtab === "behaviors") {
    return `
      <div class="group">
        <h3>Entity Behaviors</h3>

        ${
          entityBehaviors.length
            ? rows(
                entityBehaviors.map((item) => ({
                  name: item.behaviorName || item.entityBehaviorId || "Behavior",
                  value:
                    item.motionType ||
                    item.groupLogic ||
                    item.reactionPattern ||
                    item.behaviorType ||
                    "behavior"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No entity behaviors loaded.</p>'
        }

        ${section(
          "Entity Life Cycles",
          entityLifeCycles.length
            ? rows(
                entityLifeCycles.map((item) => ({
                  name: item.entityName || item.entityId || "Life Cycle",
                  value:
                    item.lifeStage ||
                    item.stageName ||
                    item.transitionTrigger ||
                    "life cycle"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No entity life cycle rows loaded.</p>'
        )}
      </div>
    `;
  }

  if (activeSubtab === "region_ecology") {
    return `
      <div class="group">
        <h3>Region Ecology</h3>

        ${
          scopedRegionEcology.length
            ? rows(
                scopedRegionEcology.map((item) => ({
                  name: item.entityName || item.entityBand || "Ecology Row",
                  value:
                    item.encounterRole ||
                    item.socialBehavior ||
                    item.threatSupportProfile ||
                    item.regionName ||
                    "ecology"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No region ecology rows resolved for the active scope.</p>'
        }

        ${detailCard("Active Ecology Context", [
          { label: "Active Region", value: activeRegion?.name || "—" },
          { label: "Active Chamber", value: activeChamber?.name || "—" },
          { label: "Scoped Ecology Rows", value: scopedRegionEcology.length },
          { label: "Boss Rows", value: activeBosses.length },
          { label: "Rival Rows", value: activeRivals.length }
        ])}
      </div>
    `;
  }

  if (activeSubtab === "runtime_presence") {
    return `
      <div class="group">
        <h3>Ecology Runtime</h3>

        ${rows(
          [
            { name: "Live Entity Instances", value: world?.getEntityCount?.() ?? 0 },
            { name: "Active Region", value: activeRegion?.name || "—" },
            { name: "Active Chamber", value: activeChamber?.name || "—" },
            { name: "Scoped Ecology Rows", value: scopedRegionEcology.length },
            { name: "Boss Pressure", value: activeBosses.length },
            { name: "Rival Pressure", value: activeRivals.length }
          ],
          "name",
          "value"
        )}

        ${section(
          "Entity Mutation Paths",
          entityMutationPaths.length
            ? rows(
                entityMutationPaths.map((item) => ({
                  name: item.entityName || item.entityId || "Mutation Path",
                  value:
                    item.mutationPathName ||
                    item.trigger ||
                    item.outcome ||
                    "mutation"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No entity mutation path rows loaded.</p>'
        )}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Entities</h3>

      ${
        entities.length
          ? rows(
              entities.map((item) => ({
                name: item.entityName || item.entityId || "Entity",
                value:
                  item.entityBand ||
                  item.encounterRole ||
                  item.compatibilityTag ||
                  item.mobility ||
                  "entity"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No entities loaded.</p>'
      }

      ${section(
        "Active Region Ecology",
        scopedRegionEcology.length
          ? rows(
              scopedRegionEcology.map((item) => ({
                name: item.entityName || item.entityBand || "Ecology Row",
                value:
                  item.spawnCount ||
                  item.encounterRole ||
                  item.socialBehavior ||
                  "ecology"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No active region ecology rows resolved.</p>'
      )}

      ${section(
        "Entity Variants",
        entityVariants.length
          ? rows(
              entityVariants.map((item) => ({
                name: item.variantName || item.entityName || "Variant",
                value:
                  item.variantRole ||
                  item.difference ||
                  item.regionUse ||
                  "variant"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No entity variant rows loaded.</p>'
      )}

      ${section(
        "Entity Food Webs",
        entityFoodWebs.length
          ? rows(
              entityFoodWebs.map((item) => ({
                name: item.entityName || item.predator || "Food Web",
                value:
                  item.prey ||
                  item.foodSource ||
                  item.foodRole ||
                  "food web"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No entity food web rows loaded.</p>'
      )}

      ${section(
        "Relics",
        relics.length
          ? rows(
              relics.map((item) => ({
                name: item.relicName || item.relicId || "Relic",
                value:
                  item.relicFamily ||
                  item.worldMeaning ||
                  item.rewardPattern ||
                  "relic"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No relic rows loaded.</p>'
      )}
    </div>
  `;
}
