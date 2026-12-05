export function renderChemistryTab(state) {
  const s = state.get();
  const chemistry = state.getRegionChemistryBreakdown();
  const activeSubtab = s.workspace.activeSubtabs.chemistry;

  if (activeSubtab === "verbs") {
    return `
      <div class="group">
        <h3>Verbs</h3>
        ${
          (chemistry.verbs || []).length
            ? `
              <div class="stack-list">
                ${(chemistry.verbs || [])
                  .slice(0, 16)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.name || item.verbId || "verb"}</span>
                        <strong>${item.pathBias || item.mainUses || "defined"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No verbs available.</p>`
        }
      </div>
    `;
  }

  if (activeSubtab === "recipes") {
    return `
      <div class="group">
        <h3>Recipes</h3>
        ${
          (chemistry.recipes || []).length
            ? `
              <div class="stack-list">
                ${(chemistry.recipes || [])
                  .slice(0, 16)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.name || item.recipeId || "recipe"}</span>
                        <strong>${item.outputsOrEffects || item.output || item.result || "pending"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No recipes available.</p>`
        }
      </div>
    `;
  }

  if (activeSubtab === "effects") {
    return `
      <div class="group">
        <h3>Effects</h3>

        <div class="col">
          <label>Effect Mood</label>
          <select id="chemistry-selectedEffectId">
            <option value="">Neutral</option>
            ${(chemistry.effects || [])
              .map((item) => {
                const id = item.effectId || item.id || item.name || "";
                return `
                  <option value="${id}" ${
                    (s.chemistry.selectedEffectIds || []).includes(id)
                      ? "selected"
                      : ""
                  }>
                    ${item.name || id}
                  </option>
                `;
              })
              .join("")}
          </select>
        </div>

        <div class="stack-list">
          <div class="stack-row">
            <span>Selected Effect</span>
            <strong>${(s.chemistry.selectedEffectIds || [])[0] || "neutral"}</strong>
          </div>
          <div class="stack-row">
            <span>Active Runtime Field</span>
            <strong>${s.runtime.activeChemistryFields?.[0] || "neutral"}</strong>
          </div>
        </div>
      </div>
    `;
  }

  if (activeSubtab === "affinities") {
    return `
      <div class="group">
        <h3>Affinities</h3>
        ${
          (chemistry.affinities || []).length
            ? `
              <div class="stack-list">
                ${(chemistry.affinities || [])
                  .slice(0, 24)
                  .map(
                    (item) => `
                      <div class="stack-row">
                        <span>${item.affinityType || item.sourceType || "affinity"}</span>
                        <strong>${item.sourceId || "source"} → ${item.targetId || "target"}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            `
            : `<p class="subtle">No affinities available.</p>`
        }
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Nutrients</h3>

      <div class="col">
        <label>Primary Nutrient</label>
        <select id="chemistry-selectedNutrientId">
          <option value="">Auto</option>
          ${(chemistry.nutrients || [])
            .map((item) => {
              const id = item.nutrientId || item.id || item.name || "";
              return `
                <option value="${id}" ${
                  (s.chemistry.selectedNutrientIds || []).includes(id)
                    ? "selected"
                    : ""
                }>
                  ${item.name || id}
                </option>
              `;
            })
            .join("")}
        </select>
      </div>

      <div class="stack-list">
        <div class="stack-row"><span>Nutrients</span><strong>${chemistry.nutrients.length}</strong></div>
        <div class="stack-row"><span>Recipes</span><strong>${chemistry.recipes.length}</strong></div>
        <div class="stack-row"><span>Affinities</span><strong>${chemistry.affinities.length}</strong></div>
        <div class="stack-row"><span>Effects</span><strong>${chemistry.effects.length}</strong></div>
        <div class="stack-row"><span>Verbs</span><strong>${chemistry.verbs.length}</strong></div>
      </div>
    </div>
  `;
}