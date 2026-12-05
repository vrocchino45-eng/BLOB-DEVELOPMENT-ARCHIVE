function rows(items, leftKey, rightKey) {
  if (!items?.length) return '<p class="subtle">No data loaded.</p>';

  return `
    <div class="stack-list">
      ${items
        .map((item) => `
          <div class="stack-row">
            <span>${item[leftKey] ?? "—"}</span>
            <strong>${
              Array.isArray(item[rightKey])
                ? item[rightKey].join(", ")
                : (item[rightKey] ?? "—")
            }</strong>
          </div>
        `)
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

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function includesRegionText(value, region) {
  const text = normalize(value);
  if (!text || !region) return false;

  const regionName = normalize(region.name);
  const regionId = normalize(region.regionId);

  return text.includes(regionName) || text.includes(regionId);
}

function includesActText(value, act) {
  const text = normalize(value);
  if (!text || !act) return false;

  const actId = normalize(act.actId);
  const actName = normalize(act.name);

  return text.includes(actId) || text.includes(actName);
}

function matchRegionScopedRow(row, region, act) {
  return (
    includesRegionText(row?.region, region) ||
    includesRegionText(row?.regionName, region) ||
    includesRegionText(row?.likelyRegions, region) ||
    includesRegionText(row?.bestRegions, region) ||
    includesRegionText(row?.regionExpression, region) ||
    includesActText(row?.act, act)
  );
}

function orbiterToggleRows(items, activeIds) {
  return `
    <div class="stack-list">
      ${(items || [])
        .map((item) => {
          const id = item.orbiterId;
          const active = (activeIds || []).includes(id);
          return `
            <button
              class="stack-row"
              type="button"
              data-toggle-orbiter-id="${id}"
              style="text-align:left; cursor:pointer; ${active ? "outline:1px solid rgba(120,215,255,0.55);" : ""}"
            >
              <span>${item.lineName || item.name || "—"}</span>
              <strong>${active ? "Active" : (item.temperament || item.knowledgeDomain || "—")}</strong>
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

export function renderOrbitersTab(state) {
  const s = state.get();
  const tab = s.workspace.activeSubtabs.orbiters || "lines";

  const act = state.getActiveAct();
  const region = state.getActiveRegion();

  const activeOrbiterIds = s.orbiters?.activeOrbiterIds || [];
  const orbiterLines = state.data.orbiters || [];
  const orbiterAbilities = state.data.orbiterAbilities || [];
  const orbiterRelations = state.data.orbiterRelations || [];
  const orbiterRites = state.data.orbiterRites || [];
  const orbiterEncounters = state.data.orbiterEncounters || [];
  const orbiterThresholdEncounters =
    state.data.orbiterThresholdEncounters || [];
  const orbiterGiftsCosts = state.data.orbiterGiftsCosts || [];
  const companionBonds = state.data.companionBonds || [];

  const activeOrbiters = state.getResolvedOrbiterProfiles?.() || [];
  const activeOrbiterLineNames = new Set(
    activeOrbiters.map((item) => normalize(item.lineName || item.name))
  );

  const relatedAbilities = orbiterAbilities.filter((item) =>
    activeOrbiterLineNames.has(normalize(item.orbiterLine))
  );

  const relatedRelations = orbiterRelations.filter((item) =>
    activeOrbiterLineNames.has(normalize(item.orbiterLine))
  );

  const relatedRites = orbiterRites.filter((item) =>
    activeOrbiterLineNames.has(normalize(item.orbiterLine))
  );

  const relatedEncounters = orbiterEncounters.filter(
    (item) =>
      activeOrbiterLineNames.has(normalize(item.orbiterLine)) &&
      matchRegionScopedRow(item, region, act)
  );

  const relatedThresholdEncounters = orbiterThresholdEncounters.filter(
    (item) =>
      activeOrbiterLineNames.has(normalize(item.orbiterLine)) &&
      matchRegionScopedRow(item, region, act)
  );

  const relatedGiftsCosts = orbiterGiftsCosts.filter((item) =>
    activeOrbiterLineNames.has(normalize(item.orbiterLine))
  );

  const relatedCompanionBonds = companionBonds.filter((item) => {
    const directLine = normalize(item.orbiterLine);
    const links = item.orbiterLinks || [];
    return (
      activeOrbiterLineNames.has(directLine) ||
      links.some((link) =>
        activeOrbiterLineNames.has(normalize(link.orbiterLine))
      )
    );
  });

  if (tab === "abilities") {
    return `
      <div class="group">
        <h3>Orbiter Abilities</h3>
        ${
          relatedAbilities.length
            ? rows(
                relatedAbilities.map((item) => ({
                  left: item.orbiterLine,
                  right: item.abilityFamily || item.primaryEffect || "ability"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No active-orbiter abilities resolved.</p>'
        }

        ${section(
          "Ability Detail",
          relatedAbilities.length
            ? rows(
                relatedAbilities.map((item) => ({
                  left:
                    item.primaryEffect ||
                    item.abilityFamily ||
                    item.orbiterLine,
                  right:
                    item.playerInteraction ||
                    item.worldSystemLink ||
                    item.regionExpression ||
                    "—"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No active ability details loaded.</p>'
        )}
      </div>
    `;
  }

  if (tab === "bond") {
    return `
      <div class="group">
        <h3>Bond</h3>

        <label for="orbiter-bond-select">Bond Formation</label>
        <select id="orbiter-bond-select">
          ${["escort", "braid", "halo", "stack", "lattice"]
            .map(
              (value) => `
                <option value="${value}" ${
                s.orbiters.bondFormation === value ? "selected" : ""
              }>
                  ${value}
                </option>
              `
            )
            .join("")}
        </select>

        <label for="orbiter-support-select" style="margin-top:10px;">Support Mode</label>
        <select id="orbiter-support-select">
          ${["guide", "protect", "charge", "witness", "resonance"]
            .map(
              (value) => `
                <option value="${value}" ${
                s.orbiters.supportMode === value ? "selected" : ""
              }>
                  ${value}
                </option>
              `
            )
            .join("")}
        </select>

        ${rows(
          [
            { name: "Formation", value: s.orbiters.bondFormation },
            { name: "Support", value: s.orbiters.supportMode },
            { name: "Visible", value: String(s.orbiters.visible) },
            { name: "Active Orbiters", value: activeOrbiterIds.length }
          ],
          "name",
          "value"
        )}

        ${section(
          "Companion Bonds",
          relatedCompanionBonds.length
            ? rows(
                relatedCompanionBonds.map((item) => ({
                  left: item.bondType || item.primaryParties,
                  right:
                    item.primaryParties ||
                    item.bondBenefit ||
                    item.longTermMark ||
                    "—"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No companion bonds linked to active orbiters.</p>'
        )}

        ${section(
          "Orbiter Gifts / Costs",
          relatedGiftsCosts.length
            ? rows(
                relatedGiftsCosts.map((item) => ({
                  left: item.orbiterLine,
                  right:
                    item.giftBoon ||
                    item.immediateBenefit ||
                    item.embeddedCost ||
                    "—"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No orbiter gift/cost rows linked to active orbiters.</p>'
        )}
      </div>
    `;
  }

  if (tab === "runtime_presence") {
    return `
      <div class="group">
        <h3>Runtime Presence</h3>
        ${rows(
          [
            { name: "Configured Orbiters", value: activeOrbiterIds.length },
            { name: "Active Region", value: region?.name || "—" },
            { name: "Region Encounters", value: relatedEncounters.length },
            {
              name: "Threshold Encounters",
              value: relatedThresholdEncounters.length
            }
          ],
          "name",
          "value"
        )}

        ${section(
          "Region Encounters",
          relatedEncounters.length
            ? rows(
                relatedEncounters.map((item) => ({
                  left: item.orbiterLine,
                  right:
                    item.encounterType ||
                    item.firstImpression ||
                    item.costDemand ||
                    "encounter"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No region encounters resolved for active orbiters.</p>'
        )}

        ${section(
          "Threshold Encounters",
          relatedThresholdEncounters.length
            ? rows(
                relatedThresholdEncounters.map((item) => ({
                  left: item.orbiterLine,
                  right:
                    item.thresholdType ||
                    item.whatTheyTest ||
                    item.aidOffered ||
                    "threshold"
                })),
                "left",
                "right"
              )
            : '<p class="subtle">No threshold encounters resolved for active orbiters.</p>'
        )}
      </div>
    `;
  }

  return `
    <div class="group">
      <h3>Orbiter Lines</h3>
      ${orbiterToggleRows(orbiterLines, activeOrbiterIds)}

      ${section(
        "Line Relations",
        relatedRelations.length
          ? rows(
              relatedRelations.map((item) => ({
                left: item.orbiterLine,
                right:
                  item.playerDefaultStance ||
                  item.supportMode ||
                  item.dangerMode ||
                  "relation"
              })),
              "left",
              "right"
            )
          : '<p class="subtle">No relation rows linked to active orbiters.</p>'
      )}

      ${section(
        "Rites",
        relatedRites.length
          ? rows(
              relatedRites.map((item) => ({
                left: item.riteName || item.orbiterLine,
                right:
                  item.function ||
                  item.playerEffect ||
                  item.biasRisk ||
                  "rite"
              })),
              "left",
              "right"
            )
          : '<p class="subtle">No rite rows linked to active orbiters.</p>'
      )}
    </div>
  `;
}
