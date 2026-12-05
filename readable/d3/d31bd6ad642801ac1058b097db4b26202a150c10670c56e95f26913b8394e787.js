export function renderChamberTab(state) {
  const s = state.get();
  const activeSubtab = s.workspace.activeSubtabs.chamber || "selection";

  const chamber = state.getActiveChamber();
  const region = state.getActiveRegion();
  const act = state.getActiveAct();

  const regionEcology = state.data.regionEcology || [];
  const chamberRows = regionEcology.filter((row) => {
    const regionMatch =
      row.regionName === region?.name ||
      row.act === act?.actId ||
      row.act === act?.name;

    const chamberMatch =
      !row.chamberHint ||
      normalizeText(row.chamberHint) === normalizeText(chamber?.name);

    return regionMatch && chamberMatch;
  });

  const totalSpawnCount = chamberRows.reduce(
    (sum, row) => sum + Number(row.spawnCount || 0),
    0
  );

  if (activeSubtab === "selection") {
    return `
      <div class="group">
        <h3>Chamber Selection</h3>

        <div class="stack-list">
          <div class="stack-row"><span>Region</span><strong>${region?.name || "none"}</strong></div>
          <div class="stack-row"><span>Chamber</span><strong>${chamber?.name || "none"}</strong></div>
          <div class="stack-row"><span>Act</span><strong>${act?.name || act?.actId || "none"}</strong></div>
          <div class="stack-row"><span>Ecology Rows</span><strong>${chamberRows.length}</strong></div>
          <div class="stack-row"><span>Total Spawn Count</span><strong>${totalSpawnCount}</strong></div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "ecology") {
    return `
      <div class="group">
        <h3>Chamber Ecology</h3>
        ${
          chamberRows.length
            ? `
              <div class="stack-list">
                ${chamberRows
                  .slice(0, 24)
                  .map(
                    (row) => `
                      <div class="stack-row">
                        <span>${row.entityName || row.entityId || "entity"}</span>
                        <strong>${row.spawnCount || 0} · ${row.spawnStyle || "scatter"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No ecology rows mapped to this chamber.</p>`
        }
      </div>

      <div class="group">
        <h3>Ecology Summary</h3>
        <div class="stack-list">
          <div class="stack-row"><span>Rows</span><strong>${chamberRows.length}</strong></div>
          <div class="stack-row"><span>Total Spawn Count</span><strong>${totalSpawnCount}</strong></div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "chemistry") {
    return `
      <div class="group">
        <h3>Chamber Tendencies</h3>
        ${
          chamberRows.length
            ? `
              <div class="stack-list">
                ${chamberRows
                  .slice(0, 24)
                  .map(
                    (row) => `
                      <div class="stack-row">
                        <span>${row.entityName || row.entityId || "entity"}</span>
                        <strong>${(row.chemistryTendency || []).join(", ") || "none"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No chamber chemistry tendencies available.</p>`
        }
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Chamber Runtime</h3>
      <div class="stack-list">
        <div class="stack-row"><span>Selected Chamber</span><strong>${chamber?.name || "none"}</strong></div>
        <div class="stack-row"><span>Ecology Rows</span><strong>${chamberRows.length}</strong></div>
        <div class="stack-row"><span>Spawn Count</span><strong>${totalSpawnCount}</strong></div>
      </div>
    </div>
  `;
}

function normalizeText(v) {
  return String(v || "").trim().toLowerCase();
}
