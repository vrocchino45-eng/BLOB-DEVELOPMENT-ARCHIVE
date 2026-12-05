export function renderWorldTab(state) {
  const s = state.get();

  const acts = state.data?.acts || [];
  const regions = state.data?.regions || [];
  const selectedRegionId = s.scene?.selectedRegionId || "";
  const allChambers = state.data?.chambers || [];
  const chambers = allChambers.filter(
    (chamber) => chamber.regionId === selectedRegionId
  );

  return `
    <div class="group">
      <h3>World Setup</h3>

      <div class="field">
        <label>Act</label>
        <select id="world-act-select">
          ${acts
            .map(
              (act) => `
                <option value="${act.actId}" ${
                  s.scene?.selectedActId === act.actId ? "selected" : ""
                }>
                  ${act.name || act.actId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="field">
        <label>Region</label>
        <select id="world-region-select">
          ${regions
            .map(
              (region) => `
                <option value="${region.regionId}" ${
                  s.scene?.selectedRegionId === region.regionId ? "selected" : ""
                }>
                  ${region.name || region.regionId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="field">
        <label>Chamber</label>
        <select id="world-chamber-select">
          ${chambers
            .map(
              (chamber) => `
                <option value="${chamber.chamberId}" ${
                  s.scene?.selectedChamberId === chamber.chamberId ? "selected" : ""
                }>
                  ${chamber.name || chamber.chamberId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>
    </div>
  `;
}
