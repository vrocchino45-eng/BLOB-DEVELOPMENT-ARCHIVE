export function renderEcologyTab(state, world) {
  const s = state.get();
  const activeSubtab = s.workspace.activeSubtabs.ecology || "entities";

  const entities = state.data.entitiesRegistry || [];
  const behaviors = state.data.entityBehaviors || [];
  const regionEcology = state.data.regionEcology || [];

  const region = state.getActiveRegion();
  const act = state.getActiveAct();

  const relevantRegionEcology = regionEcology.filter(
    (row) =>
      row.regionName === region?.name ||
      row.act === act?.actId ||
      row.act === act?.name
  );

  if (activeSubtab === "behaviors") {
    return `
      <div class="group">
        <h3>Entity Behaviors</h3>
        ${
          behaviors.length
            ? `
              <div class="stack-list">
                ${behaviors
                  .slice(0, 24)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.entityId || item.behaviorId}</span>
                        <strong>${(item.locomotion || []).join(", ") || "behavior"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No entity behaviors available.</p>`
        }
      </div>

      <div class="group">
        <h3>Response Summary</h3>
        ${
          behaviors.length
            ? `
              <div class="stack-list">
                ${behaviors
                  .slice(0, 12)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.entityId}</span>
                        <strong>${(item.chemistryResponse || []).join(", ") || "none"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No chemistry response data available.</p>`
        }
      </div>
    `;
  }

  if (activeSubtab === "region_ecology") {
    return `
      <div class="group">
        <h3>Region Ecology</h3>
        ${
          relevantRegionEcology.length
            ? `
              <div class="stack-list">
                ${relevantRegionEcology
                  .slice(0, 24)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.entityName || item.entityId || "entity"}</span>
                        <strong>${item.spawnCount || 0} · ${item.spawnStyle || "scatter"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No region ecology rows available for this selection.</p>`
        }
      </div>

      <div class="group">
        <h3>Chemistry Tendencies</h3>
        ${
          relevantRegionEcology.length
            ? `
              <div class="stack-list">
                ${relevantRegionEcology
                  .slice(0, 12)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.entityName || item.entityId}</span>
                        <strong>${(item.chemistryTendency || []).join(", ") || "none"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No region chemistry tendencies yet.</p>`
        }
      </div>
    `;
  }

  if (activeSubtab === "runtime_presence") {
    return `
      <div class="group">
        <h3>Runtime Presence</h3>
        <div class="stack-list">
          <div class="stack-row"><span>Entity Registry</span><strong>${entities.length}</strong></div>
          <div class="stack-row"><span>Behavior Registry</span><strong>${behaviors.length}</strong></div>
          <div class="stack-row"><span>Region Ecology Rows</span><strong>${relevantRegionEcology.length}</strong></div>
          <div class="stack-row"><span>Live Instances</span><strong>${world?.getEntityCount?.() ?? 0}</strong></div>
          <div class="stack-row"><span>Active Chemistry Field</span><strong>${s.runtime.activeChemistryFields?.[0] || "neutral"}</strong></div>
          <div class="stack-row"><span>Pulse State</span><strong>${s.runtime.pulseState || "idle"}</strong></div>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Entities</h3>
      ${
        entities.length
          ? `
            <div class="stack-list">
              ${entities
                .slice(0, 24)
                .map(
                  (item) => `
                    <div class="stack-row">
                      <span>${item.name || item.entityId || "entity"}</span>
                      <strong>${item.family || "family"}</strong>
                    </div>
                  `
                )
                .join("")}
            </div>
          `
          : `<p class="subtle">No entities available.</p>`
      }
    </div>

    <div class="group">
      <h3>Entity Details</h3>
      ${
        entities.length
          ? `
            <div class="stack-list">
              ${entities
                .slice(0, 12)
                .map(
                  (item) => `
                    <div class="stack-row">
                      <span>${item.name}</span>
                      <strong>${(item.chemistryBias || []).join(", ") || item.temperament || "none"}</strong>
                    </div>
                  `
                )
                .join("")}
            </div>
          `
          : `<p class="subtle">No entity detail data available.</p>`
      }
    </div>
  `;
}