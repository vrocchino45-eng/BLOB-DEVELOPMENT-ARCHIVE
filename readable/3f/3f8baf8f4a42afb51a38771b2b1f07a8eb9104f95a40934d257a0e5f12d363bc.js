import {
  filterWorldRows,
  getVisualLanguageRows,
  getBandPhaseRows
} from "./worldMatching.js";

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

export function renderWorldTab(state) {
  const s = state.get();
  const activeSubtab = s.workspace?.activeSubtabs?.world || "selection";

  const acts = state.data?.acts || [];
  const worldRows = state.data?.worldRows || [];
  const allRegions = state.data?.regions || [];
  const allChambers = state.data?.chambers || [];

  const regions = allRegions.filter((r) => r.actId === s.scene.selectedActId);
  const chambers = allChambers.filter(
    (c) => c.regionId === s.scene.selectedRegionId
  );

  const activeAct = state.getActiveAct?.() || null;
  const activeRegion = state.getActiveRegion?.() || null;
  const activeChamber = state.getActiveChamber?.() || null;

  const identityRows = filterWorldRows(
    state.data?.regionIdentitySheets || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const objectiveRows = filterWorldRows(
    state.data?.regionObjectives || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const riskRows = filterWorldRows(
    state.data?.regionRiskMatrix || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const traversalRows = filterWorldRows(
    state.data?.regionTraversalModes || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const microclimateRows = filterWorldRows(
    state.data?.regionMicroclimates || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const visualRows = getVisualLanguageRows(
    state.data,
    activeRegion,
    activeAct,
    {
      identityRows,
      objectiveRows,
      riskRows,
      traversalRows,
      microclimateRows
    }
  );

  const bandPhaseRows = getBandPhaseRows(
    state.data,
    activeRegion,
    activeAct
  );

  const puzzleLawRows = filterWorldRows(
    state.data?.puzzleLaws || [],
    activeRegion,
    activeAct,
    { includeActFallback: true }
  );

  const ambientRows = filterWorldRows(
    state.data?.ambientEncounters || [],
    activeRegion,
    activeAct,
    { includeActFallback: false }
  );

  const chemistry = state.getRegionChemistryBreakdown?.() || {};
  const regionBosses = state.getActiveRegionBosses?.() || [];
  const rivalRows = state.getActiveRivalEncounters?.() || [];
  const worldSummary = worldRows[0] || null;

  if (activeSubtab === "compare") {
    return `
      <div class="group">
        <h3>World Compare</h3>

        ${rows(
          [
            { name: "World", value: worldSummary?.name || "BLOB World" },
            { name: "Acts Loaded", value: acts.length },
            { name: "Regions Loaded", value: allRegions.length },
            { name: "Chambers Loaded", value: allChambers.length },
            {
              name: "Active Act",
              value: activeAct?.name || activeAct?.actId || "—"
            },
            { name: "Regions In Active Act", value: regions.length },
            { name: "Chambers In Active Region", value: chambers.length }
          ],
          "name",
          "value"
        )}

        ${section(
          "Regions In Active Act",
          regions.length
            ? rows(
                regions.map((item) => ({
                  name: item.name || item.regionId,
                  value: item.oneSentenceRole || item.regionType || item.regionId
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No regions found for active act.</p>'
        )}

        ${section(
          "Chambers In Active Region",
          chambers.length
            ? rows(
                chambers.map((item) => ({
                  name: item.name || item.chamberId,
                  value: item.runtimeLayoutStyle || item.chamberId
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No chambers found for active region.</p>'
        )}
      </div>
    `;
  }

  if (activeSubtab === "session") {
    const runtime = s.runtime || {};

    return `
      <div class="group">
        <h3>World Session</h3>

        ${rows(
          [
            { name: "Act", value: activeAct?.name || activeAct?.actId || "—" },
            { name: "Region", value: activeRegion?.name || "—" },
            { name: "Chamber", value: activeChamber?.name || "—" },
            { name: "Pulse State", value: runtime.pulseState || "idle" },
            {
              name: "Chemistry Field",
              value: runtime.activeChemistryFields?.[0] || "neutral"
            },
            {
              name: "Scoped Nutrients",
              value: chemistry.nutrients?.length || 0
            },
            {
              name: "Boss Presence",
              value: regionBosses.length
            },
            {
              name: "Rival Presence",
              value: rivalRows.length
            }
          ],
          "name",
          "value"
        )}

        ${section(
          "Ambient Encounters",
          ambientRows.length
            ? rows(
                ambientRows.map((item) => ({
                  name: item.encounterName || "Encounter",
                  value:
                    item.category ||
                    item.threatOrGift ||
                    item.playerExperience ||
                    "ambient"
                })),
                "name",
                "value"
              )
            : '<p class="subtle">No ambient encounters resolved for this region.</p>'
        )}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>World Setup</h3>

      <div class="field">
        <label for="world-act-select">Act</label>
        <select id="world-act-select">
          ${acts
            .map(
              (act) => `
                <option value="${act.actId}" ${
                  s.scene.selectedActId === act.actId ? "selected" : ""
                }>
                  ${act.name || act.actId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="field">
        <label for="world-region-select">Region</label>
        <select id="world-region-select">
          ${regions
            .map(
              (region) => `
                <option value="${region.regionId}" ${
                  s.scene.selectedRegionId === region.regionId ? "selected" : ""
                }>
                  ${region.name || region.regionId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      <div class="field">
        <label for="world-chamber-select">Chamber</label>
        <select id="world-chamber-select">
          ${chambers
            .map(
              (chamber) => `
                <option value="${chamber.chamberId}" ${
                  s.scene.selectedChamberId === chamber.chamberId ? "selected" : ""
                }>
                  ${chamber.name || chamber.chamberId}
                </option>
              `
            )
            .join("")}
        </select>
      </div>

      ${section(
        "Active World Snapshot",
        rows(
          [
            { name: "Act", value: activeAct?.name || activeAct?.actId || "—" },
            { name: "Region", value: activeRegion?.name || "—" },
            { name: "Region Type", value: activeRegion?.regionType || "—" },
            { name: "Chamber", value: activeChamber?.name || "—" },
            {
              name: "One-Sentence Role",
              value: activeRegion?.oneSentenceRole || "—"
            }
          ],
          "name",
          "value"
        )
      )}

      ${section(
        "Active Region Logic Preview",
        rows(
          [
            { name: "Identity Rows", value: identityRows.length },
            { name: "Objective Rows", value: objectiveRows.length },
            { name: "Risk Rows", value: riskRows.length },
            { name: "Traversal Rows", value: traversalRows.length },
            { name: "Microclimates", value: microclimateRows.length },
            { name: "Visual Language Rows", value: visualRows.length },
            { name: "Band / Phase Rows", value: bandPhaseRows.length },
            { name: "Puzzle Law Rows", value: puzzleLawRows.length },
            { name: "Ambient Encounter Rows", value: ambientRows.length }
          ],
          "name",
          "value"
        )
      )}

      ${section(
        "Region Identity",
        identityRows.length
          ? rows(
              identityRows.map((item) => ({
                name: item.identity || item.regionName || "Identity",
                value:
                  item.purpose ||
                  item.playerExperience ||
                  item.chemistryFocus ||
                  "identity"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No region identity rows resolved.</p>'
      )}

      ${section(
        "Region Objectives",
        objectiveRows.length
          ? rows(
              objectiveRows.map((item) => ({
                name: item.objectiveFamily || item.regionName || "Objective",
                value:
                  item.primaryPlayerGoal ||
                  item.systemFocus ||
                  item.chemistryFocus ||
                  "objective"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No region objective rows resolved.</p>'
      )}

      ${section(
        "Region Risk Matrix",
        riskRows.length
          ? rows(
              riskRows.map((item) => ({
                name: item.primaryRiskType || item.regionName || "Risk",
                value:
                  item.riskSignature ||
                  item.chemistryPressure ||
                  item.failureEscalation ||
                  "risk"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No risk matrix rows resolved.</p>'
      )}

      ${section(
        "Traversal Modes",
        traversalRows.length
          ? rows(
              traversalRows.map((item) => ({
                name: item.traversalMode || item.regionName || "Traversal",
                value:
                  item.movementFeel ||
                  item.mainTest ||
                  item.helpfulChemistry ||
                  "traversal"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No traversal mode rows resolved.</p>'
      )}

      ${section(
        "Microclimates",
        microclimateRows.length
          ? rows(
              microclimateRows.map((item) => ({
                name: item.microclimateName || "Microclimate",
                value:
                  item.conditions ||
                  item.playerEffect ||
                  item.visualCue ||
                  "microclimate"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No microclimate rows resolved.</p>'
      )}

      ${section(
        "Visual Language Packs",
        visualRows.length
          ? rows(
              visualRows.map((item) => ({
                name: item.pack || "Visual Pack",
                value:
                  item.primaryShapes ||
                  item.motionLogic ||
                  item.bestUsedFor ||
                  "visual language"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No visual language rows resolved.</p>'
      )}

      ${section(
        "Bands / Phases",
        bandPhaseRows.length
          ? rows(
              bandPhaseRows.map((item) => ({
                name: item.bandName || item.bandPhaseId || "Band",
                value:
                  item.phaseRole ||
                  item.chemistryFocus ||
                  item.playerState ||
                  "phase"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No band/phase rows resolved.</p>'
      )}

      ${section(
        "Puzzle Laws",
        puzzleLawRows.length
          ? rows(
              puzzleLawRows.map((item) => ({
                name: item.family || "Puzzle Law",
                value:
                  item.coreLaw ||
                  item.playerVerbFocus ||
                  item.regionExamples ||
                  "puzzle"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No puzzle law rows resolved.</p>'
      )}

      ${section(
        "Ambient Encounters",
        ambientRows.length
          ? rows(
              ambientRows.map((item) => ({
                name: item.encounterName || "Encounter",
                value:
                  item.category ||
                  item.playerExperience ||
                  item.threatOrGift ||
                  "ambient"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No ambient encounter rows resolved.</p>'
      )}

      <p class="subtle">Generated-only world selectors sourced from workbook registries.</p>
    </div>
  `;
}


