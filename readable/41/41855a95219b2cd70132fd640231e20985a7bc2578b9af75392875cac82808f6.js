export function renderRuntimeTab(state) {
  const s = state.get();
  const activeField = s.runtime.activeChemistryFields?.[0] || "neutral";
  const activeRecipe = s.runtime.activeRecipeState || "none";
  const activeRecipeEffect = s.runtime.activeRecipeEffects?.[0] || "none";

  return `
    <div class="group">
      <h3>Runtime</h3>

      <div class="stack-list">
        <div class="stack-row"><span>Pulse State</span><strong>${s.runtime.pulseState}</strong></div>
        <div class="stack-row"><span>Pulse Progress</span><strong>${Number(s.runtime.pulseProgress || 0).toFixed(2)}</strong></div>
        <div class="stack-row"><span>Chemistry Field</span><strong>${activeField}</strong></div>
        <div class="stack-row"><span>Recipe Effect</span><strong>${activeRecipeEffect}</strong></div>
        <div class="stack-row"><span>Active Recipe</span><strong>${activeRecipe}</strong></div>
        <div class="stack-row"><span>Orbiter Effects</span><strong>${s.runtime.activeOrbiterEffects.length}</strong></div>
      </div>

      <div class="group">
        <h3>Diagnostics</h3>
        ${
          (s.runtime.diagnostics || []).length
            ? `
              <div class="stack-list">
                ${(s.runtime.diagnostics || [])
                  .slice(-8)
                  .map(
                    (msg) => `
                      <div class="stack-row">
                        <span>${msg}</span>
                        <strong>•</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No runtime diagnostics yet.</p>`
        }
      </div>
    </div>
  `;
}