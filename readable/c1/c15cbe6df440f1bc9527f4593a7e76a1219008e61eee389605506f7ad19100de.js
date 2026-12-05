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

function formatNumber(value, digits = 2) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(digits) : "—";
}

function formatPercent(value) {
  const n = Number(value);
  return Number.isFinite(n) ? `${Math.round(n * 100)}%` : "—";
}

function formatEventValue(item) {
  return (
    item?.targetName ||
    item?.targetId ||
    item?.targetType ||
    (item?.multiplier != null ? String(item.multiplier) : "—")
  );
}

export function renderRuntimeTab(state, world) {
  const s = state.get();
  const runtime = s.runtime || {};
  const progression = state.getProgressionState?.() || s.progression || {};
  const progressionCurrencies = progression.currencies || {};
  const progressionTotals = progression.totals || {};
  const progressionSummary = runtime.progressionSummary || {};

  const activeAct = state.getActiveAct?.() || null;
  const activeRegion = state.getActiveRegion?.() || null;
  const activeChamber = state.getActiveChamber?.() || null;
  const activePath = state.getResolvedArchetypePath?.() || null;
  const activeGrowth = state.getResolvedGrowthState?.() || null;
  const activeCore = state.getResolvedCoreProfile?.() || null;
  const activeAbilities = state.getResolvedPlayerAbilities?.() || [];
  const activeOrbiters = state.getResolvedOrbiterProfiles?.() || [];

  const activeGrowthMatrix = state.getResolvedGrowthMatrix?.() || null;
  const nextGrowthMatrix = state.getResolvedNextGrowthMatrix?.() || null;
  const activeScaleModel = state.getResolvedCoreScaleModel?.() || null;
  const nextScaleModel = state.getResolvedNextCoreScaleModel?.() || null;
  const activeBranchRule = state.getResolvedBranchRule?.() || null;
  const activeArchetypeEvolutionPath =
    state.getResolvedArchetypeEvolutionPath?.() || null;
  const activeCoreChemistryGrowth =
    state.getResolvedCoreChemistryGrowthMatrix?.() || null;
  const activeAbilityEvolutionRows =
    state.getResolvedAbilityEvolutionRows?.() || [];
  const activeOrbiterBondRows =
    state.getResolvedOrbiterBondProgressionRows?.() || [];

  const chemistry = state.getRegionChemistryBreakdown?.() || {
    nutrients: [],
    recipes: [],
    effects: [],
    chemistryProgression: [],
    chemistryFailureStates: [],
    regionChemistry: [],
    resourceRegionMap: []
  };

  const regionBosses = state.getActiveRegionBosses?.() || [];
  const rivalEncounters = state.getActiveRivalEncounters?.() || [];
  const primaryBoss = regionBosses[0] || null;
  const primaryEncounter = rivalEncounters[0] || null;

  const runtimeSpeed = Number(s.core?.runtimeSpeed || 1);
  const cameraMode = s.camera?.mode || "World";
  const pulseState = runtime.pulseState || "idle";
  const chemistryField = runtime.activeChemistryFields?.[0] || "neutral";
  const playerPos = runtime.player || { x: 0, y: 0, z: 0 };
  const inputFrame = runtime.inputFrame || {};
  const gameplayModifiers = runtime.gameplayModifiers || {
    moveMultiplier: 1,
    pulseMultiplier: 1,
    drag: 0,
    volatility: 0,
    stability: 0,
    exposure: 0
  };

  const recentEvents = (runtime.activeProgressionEvents || []).slice(0, 8);
  const activeThresholdGates = state.getActiveRouteGates?.() || runtime.activeThresholdGates || [];
  const activeThresholdPrompt = runtime.activeThresholdPrompt || null;
  const thresholdRows = activeThresholdGates.map((gate) => {
    const progress = state.getThresholdProgress?.(gate) || {};
    return {
      name: gate.gateRequirement || gate.routeGateId || "Gate",
      value: progress.activated
        ? "Activated"
        : `${progress.absorbedNutrients || 0}/${progress.requiredNutrients || 0} nutrients`
    };
  });
  const abilityRows = Object.entries(runtime.activeAbilityStates || {}).map(
    ([key, value]) => ({
      name: value?.label || key,
      value: `${formatNumber(value?.remaining || 0, 1)}s active`
    })
  );
  const reaction = runtime.abilityReaction || null;
  const coreVisualGrowth = state.getCoreVisualGrowthModel?.() || runtime.coreVisualGrowth || {};
  const coreVisualChannels = coreVisualGrowth.channels || {};

  return `
    <div class="group">
      <h3>Runtime Status</h3>

      <label for="runtime-speed-range">Runtime Speed</label>
      <input
        id="runtime-speed-range"
        type="range"
        min="0.25"
        max="2.5"
        step="0.25"
        value="${runtimeSpeed}"
      />

      <label for="runtime-camera-mode" style="margin-top:10px;">Camera Mode</label>
      <select id="runtime-camera-mode">
        ${["True First", "Third", "Aerial", "World"]
          .map(
            (mode) => `
              <option value="${mode}" ${cameraMode === mode ? "selected" : ""}>
                ${mode}
              </option>
            `
          )
          .join("")}
      </select>

      <div class="stack-list" style="margin-top:12px;">
        <button class="field-btn" type="button" id="runtime-reset-player-btn">
          Reset Player Position
        </button>
        <button class="field-btn" type="button" id="runtime-preset-scout-btn">
          Preset: Scout / Signal
        </button>
        <button class="field-btn" type="button" id="runtime-preset-pressure-btn">
          Preset: Pressure / Grave
        </button>
        <button class="field-btn" type="button" id="runtime-test-nutrient-btn">
          Test: Absorb Nutrient
        </button>
        <button class="field-btn" type="button" id="runtime-test-entity-btn">
          Test: Absorb Entity
        </button>
        <button class="field-btn" type="button" id="runtime-test-relic-btn">
          Test: Absorb Relic
        </button>
        <button class="field-btn" type="button" id="runtime-test-recipe-btn">
          Test: Complete Recipe
        </button>
        <button class="field-btn" type="button" id="runtime-test-boss-btn">
          Test: Boss Defeat
        </button>
        <button class="field-btn" type="button" id="runtime-test-threshold-btn">
          Test: Activate Route Gate
        </button>
      </div>

      ${section(
        "Live Runtime Snapshot",
        rows(
          [
            { name: "Active Act", value: activeAct?.name || activeAct?.actId || "—" },
            { name: "Active Region", value: activeRegion?.name || "—" },
            { name: "Active Chamber", value: activeChamber?.name || "—" },
            { name: "Pulse State", value: pulseState },
            { name: "Chemistry Field", value: chemistryField },
            { name: "Camera Mode", value: cameraMode },
            { name: "Runtime Speed", value: runtimeSpeed },
            {
              name: "Core",
              value:
                activeCore?.coreName ||
                activeCore?.name ||
                activeCore?.coreId ||
                "—"
            },
            { name: "Growth State", value: activeGrowth?.stateName || "—" },
            { name: "Archetype Path", value: activePath?.pathName || "—" },
            { name: "Derived Mood", value: runtime.derivedCoreMood || "neutral" },
            { name: "Traversal Bias", value: runtime.derivedTraversalBias || "balanced" },
            { name: "Pressure Bias", value: runtime.derivedPressureBias || "stable" },
            { name: "Input Source", value: inputFrame.source || "keyboard" },
            { name: "Active Progression Band", value: runtime.activeProgressionBand || "—" },
            { name: "Growth Progress", value: formatPercent(progression.growthProgressRatio ?? 0) },
            { name: "Active Failure States", value: runtime.activeFailureStates?.length || 0 },
            { name: "Recent Runtime Events", value: recentEvents.length },
            { name: "Route Gates", value: activeThresholdGates.length },
            { name: "Gate Prompt", value: activeThresholdPrompt?.message || "—" },
            { name: "Orbiter Instances", value: world?.getOrbiterCount?.() ?? 0 },
            { name: "Entity Instances", value: world?.getEntityCount?.() ?? 0 },
            { name: "Boss / Threat Rows", value: regionBosses.length },
            { name: "Rival Encounter Rows", value: rivalEncounters.length }
          ],
          "name",
          "value"
        )
      )}

      ${detailCard("Player Position", [
        { label: "X", value: formatNumber(playerPos.x) },
        { label: "Y", value: formatNumber(playerPos.y) },
        { label: "Z", value: formatNumber(playerPos.z) }
      ])}

      ${section(
        "Ability Runtime",
        abilityRows.length
          ? rows(abilityRows, "name", "value")
          : '<p class="subtle">No ability field active. Pulse, vacuum, blade, and shield will linger here briefly when triggered.</p>'
      )}

      ${detailCard("Ability Reaction Field", [
        { label: "Kind", value: reaction?.kind || "idle" },
        { label: "Strength", value: formatPercent(reaction?.strength || 0) },
        { label: "Decay", value: formatNumber(reaction?.decay || 0) }
      ])}

      ${detailCard("Live Input Frame", [
        { label: "Move X", value: formatNumber(inputFrame.move?.x ?? 0) },
        { label: "Move Z", value: formatNumber(inputFrame.move?.z ?? 0) },
        { label: "Look Yaw", value: formatNumber(inputFrame.look?.yaw ?? 0) },
        { label: "Look Pitch", value: formatNumber(inputFrame.look?.pitch ?? 0) },
        { label: "Rise", value: formatNumber(inputFrame.vertical?.rise ?? 0) },
        { label: "Fall", value: formatNumber(inputFrame.vertical?.fall ?? 0) },
        { label: "Burst", value: inputFrame.burst ? "ON" : "OFF" },
        { label: "Pulse", value: inputFrame.interactPulse ? "ON" : "OFF" },
        { label: "Interact / Gate", value: inputFrame.interact ? "ON" : "OFF" },
        { label: "Vacuum", value: inputFrame.vacuum ? "ON" : "OFF" },
        { label: "Blade", value: inputFrame.blade ? "ON" : "OFF" },
        { label: "Shield", value: inputFrame.shield ? "ON" : "OFF" },
        { label: "Cork", value: inputFrame.cork || "—" },
        { label: "Flip", value: inputFrame.flip || "—" }
      ])}

      ${section(
        "Route Gate Runtime",
        activeThresholdGates.length
          ? rows(thresholdRows, "name", "value")
          : '<p class="subtle">No route gates are scoped to this active region.</p>'
      )}

      ${detailCard("Core Runtime Bias", [
        {
          label: "Movement Profile",
          value: activeCore?.movementProfile || s.core?.movementProfile || "glide"
        },
        {
          label: "Pulse Profile",
          value: s.core?.pulseProfile || "standard_pulse"
        },
        {
          label: "Derived Mood",
          value: runtime.derivedCoreMood || "neutral"
        },
        {
          label: "Traversal Bias",
          value: runtime.derivedTraversalBias || "balanced"
        },
        {
          label: "Pressure Bias",
          value: runtime.derivedPressureBias || "stable"
        }
      ])}

      ${detailCard("Gameplay Modifiers", [
        { label: "Move Multiplier", value: formatNumber(gameplayModifiers.moveMultiplier ?? 1) },
        { label: "Pulse Multiplier", value: formatNumber(gameplayModifiers.pulseMultiplier ?? 1) },
        { label: "Drag", value: formatNumber(gameplayModifiers.drag ?? 0) },
        { label: "Volatility", value: formatNumber(gameplayModifiers.volatility ?? 0) },
        { label: "Stability", value: formatNumber(gameplayModifiers.stability ?? 0) },
        { label: "Exposure", value: formatNumber(gameplayModifiers.exposure ?? 0) }
      ])}

      ${detailCard("Progression Snapshot", [
        {
          label: "Current Growth Matrix",
          value:
            activeGrowthMatrix?.growthStateName ||
            activeGrowthMatrix?.growthStateId ||
            activeGrowth?.stateName ||
            "—"
        },
        {
          label: "Next Growth Matrix",
          value:
            nextGrowthMatrix?.growthStateName ||
            nextGrowthMatrix?.growthStateId ||
            "—"
        },
        {
          label: "Growth Progress",
          value:
            progressionSummary.progressPercent != null
              ? `${progressionSummary.progressPercent}%`
              : formatPercent(progression.growthProgressRatio ?? 0)
        },
        {
          label: "Scale Label",
          value: progressionSummary.scaleLabel || activeScaleModel?.scaleLabel || "—"
        },
        {
          label: "Next Scale Label",
          value: progressionSummary.nextScaleLabel || nextScaleModel?.scaleLabel || "—"
        },
        {
          label: "Dominant Currencies",
          value: progressionSummary.dominantCurrencies || []
        }
      ])}

      ${detailCard("Core Visual Growth Response", [
        { label: "Dominant Currency", value: coreVisualGrowth.dominantCurrency || "balanced" },
        { label: "Visual Progress", value: `${coreVisualGrowth.progressPercent ?? 0}%` },
        { label: "Scale Label", value: coreVisualGrowth.scaleLabel || "—" },
        { label: "Next Scale Label", value: coreVisualGrowth.nextScaleLabel || "—" },
        { label: "Mass Shell", value: formatPercent(coreVisualChannels.mass ?? 0) },
        { label: "Structure Ring", value: formatPercent(coreVisualChannels.structure ?? 0) },
        { label: "Resonance Aura", value: formatPercent(coreVisualChannels.resonance ?? 0) },
        { label: "Memory Ghosts", value: formatPercent(coreVisualChannels.memory ?? 0) },
        { label: "Pressure Needles", value: formatPercent(coreVisualChannels.pressure ?? 0) },
        { label: "Bloom Petals", value: formatPercent(coreVisualChannels.bloom ?? 0) }
      ])}

      ${detailCard("Progression Currencies", [
        { label: "Mass", value: formatNumber(progressionCurrencies.mass ?? 0) },
        { label: "Structure", value: formatNumber(progressionCurrencies.structure ?? 0) },
        { label: "Resonance", value: formatNumber(progressionCurrencies.resonance ?? 0) },
        { label: "Memory", value: formatNumber(progressionCurrencies.memory ?? 0) },
        { label: "Pressure", value: formatNumber(progressionCurrencies.pressure ?? 0) },
        { label: "Bloom", value: formatNumber(progressionCurrencies.bloom ?? 0) }
      ])}

      ${detailCard("Progression Totals", [
        { label: "Physical Growth", value: formatNumber(progressionTotals.physicalGrowth ?? 0) },
        { label: "Ability Growth", value: formatNumber(progressionTotals.abilityGrowth ?? 0) },
        { label: "Orbiter Growth", value: formatNumber(progressionTotals.orbiterGrowth ?? 0) },
        { label: "Absorbed Entities", value: formatNumber(progressionTotals.absorbedEntities ?? 0, 0) },
        { label: "Absorbed Relics", value: formatNumber(progressionTotals.absorbedRelics ?? 0, 0) },
        { label: "Absorbed Nutrients", value: formatNumber(progressionTotals.absorbedNutrients ?? 0, 0) },
        { label: "Recipes Completed", value: formatNumber(progressionTotals.recipesCompleted ?? 0, 0) },
        { label: "Ability Successes", value: formatNumber(progressionTotals.abilitySuccesses ?? 0, 0) },
        { label: "Boss Defeats", value: formatNumber(progressionTotals.bossDefeats ?? 0, 0) },
        { label: "Rival Survivals", value: formatNumber(progressionTotals.rivalSurvivals ?? 0, 0) }
      ])}

      ${detailCard("Progression Logic", [
        {
          label: "Branch Rule",
          value: activeBranchRule?.branchName || progressionSummary.branchName || "—"
        },
        {
          label: "Archetype Evolution Path",
          value: activeArchetypeEvolutionPath?.pathName || activePath?.pathName || "—"
        },
        {
          label: "Chemistry Use Pattern",
          value:
            activeCoreChemistryGrowth?.chemistryUsePattern ||
            progressionSummary.chemistryUsePattern ||
            "—"
        },
        {
          label: "Favored Nutrients",
          value: activeCoreChemistryGrowth?.favoredNutrients || []
        },
        {
          label: "Favored Verbs",
          value: activeCoreChemistryGrowth?.favoredVerbs || []
        },
        {
          label: "Favored Recipes",
          value: activeCoreChemistryGrowth?.favoredRecipes || []
        }
      ])}

      ${detailCard("Runtime Chemistry", [
        { label: "Nutrients", value: chemistry.nutrients?.length || 0 },
        { label: "Recipes", value: chemistry.recipes?.length || 0 },
        { label: "Effects", value: chemistry.effects?.length || 0 },
        { label: "Progression Rows", value: chemistry.chemistryProgression?.length || 0 },
        { label: "Failure State Rows", value: chemistry.chemistryFailureStates?.length || 0 },
        { label: "Region Chemistry Rows", value: chemistry.regionChemistry?.length || 0 }
      ])}

      ${detailCard("Failure / Progression State", [
        {
          label: "Progression Band",
          value: runtime.activeProgressionBand || "—"
        },
        {
          label: "Failure States",
          value:
            runtime.activeFailureStates
              ?.map((item) => item.failureState)
              .filter(Boolean) || []
        },
        {
          label: "Failure Effects",
          value:
            runtime.activeFailureStates
              ?.map((item) => item.immediateEffect || item.longerConsequence)
              .filter(Boolean) || []
        },
        {
          label: "Recent Event Types",
          value: recentEvents.map((item) => item.eventType).filter(Boolean)
        }
      ])}

      ${recentEvents.length
        ? detailCard(
            "Recent Runtime Events",
            recentEvents.map((item) => ({
              label: item.eventType || "event",
              value: formatEventValue(item)
            }))
          )
        : '<div class="group" style="margin-top:16px;"><h3>Recent Runtime Events</h3><p class="subtle">No runtime events recorded yet.</p></div>'}

      ${activeAbilityEvolutionRows.length
        ? detailCard(
            "Active Ability Evolution",
            activeAbilityEvolutionRows.map((item) => ({
              label: item.abilityName || item.abilityId || "Ability",
              value:
                item.successMetric ||
                item.primaryCurrency ||
                item.firstGrowthState ||
                "evolution"
            }))
          )
        : '<div class="group" style="margin-top:16px;"><h3>Active Ability Evolution</h3><p class="subtle">No active ability evolution rows resolved.</p></div>'}

      ${activeOrbiterBondRows.length
        ? detailCard(
            "Active Orbiter Bond Progression",
            activeOrbiterBondRows.map((item) => ({
              label: item.orbiterLine || item.orbiterId || "Orbiter Bond",
              value:
                item.bondStage ||
                item.triggerEvent ||
                item.unlockName ||
                "bond"
            }))
          )
        : '<div class="group" style="margin-top:16px;"><h3>Active Orbiter Bond Progression</h3><p class="subtle">No active orbiter bond progression rows resolved.</p></div>'}

      ${primaryBoss
        ? detailCard("Active Boss / Threat", [
            { label: "Boss / Threat", value: primaryBoss.bossOrThreat },
            { label: "Boss Family", value: primaryBoss.bossFamily },
            { label: "Archetype Mirror", value: primaryBoss.archetypeMirror },
            { label: "Chemistry Pressure", value: primaryBoss.chemistryPressure },
            { label: "World Truth Tested", value: primaryBoss.worldTruthTested },
            { label: "Reward Unlock", value: primaryBoss.rewardUnlock }
          ])
        : '<div class="group" style="margin-top:16px;"><h3>Active Boss / Threat</h3><p class="subtle">No region boss/threat row loaded.</p></div>'}

      ${primaryEncounter
        ? detailCard("Active Rival Encounter", [
            { label: "Rival Core Type", value: primaryEncounter.rivalCoreType },
            { label: "First Sign", value: primaryEncounter.firstSign },
            { label: "Encounter Mode", value: primaryEncounter.encounterMode },
            { label: "System Used Against Player", value: primaryEncounter.systemUsedAgainstPlayer },
            { label: "Escalation Pattern", value: primaryEncounter.escalationPattern },
            { label: "Carryforward Meaning", value: primaryEncounter.carryforwardMeaning }
          ])
        : '<div class="group" style="margin-top:16px;"><h3>Active Rival Encounter</h3><p class="subtle">No rival encounter row loaded.</p></div>'}

      ${section(
        "Active Abilities",
        activeAbilities.length
          ? rows(
              activeAbilities.map((item) => ({
                name:
                  item.abilityName ||
                  item.name ||
                  item.abilityId ||
                  "Ability",
                value:
                  item.primaryPath ||
                  item.input ||
                  item.effect ||
                  item.chemistryRelation ||
                  "ability"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No active abilities resolved.</p>'
      )}

      ${section(
        "Active Orbiters",
        activeOrbiters.length
          ? rows(
              activeOrbiters.map((item) => ({
                name:
                  item.orbiterName ||
                  item.name ||
                  item.lineName ||
                  item.orbiterId ||
                  "Orbiter",
                value:
                  item.lineage ||
                  item.role ||
                  item.playerRole ||
                  item.supportStyle ||
                  item.signature ||
                  "orbiter"
              })),
              "name",
              "value"
            )
          : '<p class="subtle">No active orbiters resolved.</p>'
      )}
    </div>
  `;
}
