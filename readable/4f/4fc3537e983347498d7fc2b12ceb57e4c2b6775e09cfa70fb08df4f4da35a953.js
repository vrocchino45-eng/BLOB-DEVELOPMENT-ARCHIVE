export function renderValidationTab(state) {
  const s = state.get();
  return `
    <div class="group">
      <h3>Validation</h3>
      <div class="stack-list">
        <div class="stack-row"><span>Diagnostics</span><strong>${s.runtime.diagnostics.length}</strong></div>
        <div class="stack-row"><span>Core Selected</span><strong>${s.core.coreId || "missing"}</strong></div>
        <div class="stack-row"><span>Region Selected</span><strong>${s.scene.selectedRegionId || "missing"}</strong></div>
        <div class="stack-row"><span>Chamber Selected</span><strong>${s.scene.selectedChamberId || "missing"}</strong></div>
      </div>
    </div>
  `;
}
