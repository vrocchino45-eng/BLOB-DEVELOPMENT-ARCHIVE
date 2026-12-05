export function renderOrbitersTab(state) {
  const s = state.get();
  const data = state.data;
  const orbiters = state.getResolvedOrbiterProfiles();
  const activeSubtab = s.workspace.activeSubtabs.orbiters;
  const activeIds = s.orbiters.activeOrbiterIds || [];
  const slotCount = Number(s.core.orbiterSlotCount ?? 0);
  const available = data.orbiters || [];

  if (activeSubtab === "bond") {
    return `
      <div class="group">
        <h3>Bond</h3>

        <div class="col">
          <label>Formation</label>
          <select id="orbiters-formationMode">
            <option value="escort" ${s.orbiters.formationMode === "escort" ? "selected" : ""}>Escort</option>
            <option value="tight" ${s.orbiters.formationMode === "tight" ? "selected" : ""}>Tight</option>
            <option value="wide" ${s.orbiters.formationMode === "wide" ? "selected" : ""}>Wide</option>
            <option value="trail" ${s.orbiters.formationMode === "trail" ? "selected" : ""}>Trail</option>
          </select>
        </div>

        <div class="col">
          <label>Support Mode</label>
          <select id="orbiters-supportMode">
            <option value="guide" ${s.orbiters.supportMode === "guide" ? "selected" : ""}>Guide</option>
            <option value="shield" ${s.orbiters.supportMode === "shield" ? "selected" : ""}>Shield</option>
            <option value="scout" ${s.orbiters.supportMode === "scout" ? "selected" : ""}>Scout</option>
          </select>
        </div>

        <div class="col">
          <label>Visible</label>
          <select id="orbiters-visibility">
            <option value="true" ${s.orbiters.visibility ? "selected" : ""}>Yes</option>
            <option value="false" ${s.orbiters.visibility ? "" : "selected"}>No</option>
          </select>
        </div>

        <div class="stack-list">
          <div class="stack-row"><span>Core Slots</span><strong>${slotCount}</strong></div>
          <div class="stack-row"><span>Configured</span><strong>${activeIds.length}</strong></div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "abilities") {
    return `
      <div class="group">
        <h3>Orbiter Abilities</h3>
        ${
          orbiters.length
            ? `
              <div class="stack-list">
                ${orbiters
                  .map((orbiter) => `
                    <div class="stack-row">
                      <span>${orbiter.name || orbiter.orbiterId}</span>
                      <strong>${orbiter.abilityCount ?? orbiter.abilityIds?.length ?? 0} abilities</strong>
                    </div>
                  `)
                  .join("")}
              </div>
            `
            : `<p class="subtle">No workbook-derived orbiters selected.</p>`
        }
      </div>
    `;
  }

  if (activeSubtab === "runtime_presence") {
    return `
      <div class="group">
        <h3>Runtime Presence</h3>
        <div class="stack-list">
          <div class="stack-row"><span>Configured Orbiters</span><strong>${activeIds.length}</strong></div>
          <div class="stack-row"><span>Visible</span><strong>${s.orbiters.visibility ? "Yes" : "No"}</strong></div>
          <div class="stack-row"><span>Formation</span><strong>${s.orbiters.formationMode}</strong></div>
          <div class="stack-row"><span>Support</span><strong>${s.orbiters.supportMode}</strong></div>
          <div class="stack-row"><span>Core Slots</span><strong>${slotCount}</strong></div>
        </div>
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Orbiter Lines</h3>

      ${
        !available.length
          ? `
            <p class="subtle">
              No workbook-derived orbiter registry loaded.
            </p>
            <p class="subtle">
              Expected file: <code>data/generated/orbiters/orbiters.registry.json</code>
            </p>
          `
          : `
            <div class="stack-list">
              ${available
                .map((orbiter) => {
                  const id = orbiter.orbiterId;
                  const checked = activeIds.includes(id);
                  const disabled = !checked && activeIds.length >= slotCount;
                  return `
                    <label class="check-row">
                      <input
                        type="checkbox"
                        data-orbiter-toggle="${id}"
                        ${checked ? "checked" : ""}
                        ${disabled ? "disabled" : ""}
                      />
                      <span>${orbiter.name || id}</span>
                      <strong>${orbiter.line || orbiter.role || "line pending"}</strong>
                    </label>
                  `;
                })
                .join("")}
            </div>
          `
      }

      <div class="group">
        <h3>Configured Selection</h3>
        ${
          orbiters.length
            ? `
              <div class="stack-list">
                ${orbiters
                  .map(
                    (orbiter) => `
                      <div class="stack-row">
                        <span>${orbiter.name || orbiter.orbiterId}</span>
                        <strong>${orbiter.line || orbiter.role || "line pending"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No active orbiters selected yet.</p>`
        }
      </div>
    </div>
  `;
}