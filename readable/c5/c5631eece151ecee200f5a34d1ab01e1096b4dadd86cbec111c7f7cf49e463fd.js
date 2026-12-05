export class SandboxState {
  constructor(data) {
    this.data = data;
    this.listeners = new Set();

    const firstAct = data.acts?.[0]?.actId || "";
    const firstRegion =
      data.regions?.find((r) => r.actId === firstAct)?.regionId ||
      data.regions?.[0]?.regionId ||
      "";
    const firstChamber =
      data.chambers?.find((c) => c.regionId === firstRegion)?.chamberId ||
      data.chambers?.[0]?.chamberId ||
      "";

    const firstCoreId = data.cores?.[0]?.coreId || "seed_core";
    const firstCore = data.cores?.[0] || null;
    const firstGrowthStateId =
      firstCore?.defaultGrowthStateId ||
      data.coreGrowth?.[0]?.growthStateId ||
      "";
    const firstArchetypePathId =
      firstCore?.defaultArchetypePathId ||
      data.archetypePaths?.[0]?.archetypePathId ||
      "";
    const initialAbilityIds =
      firstCore?.defaultAbilityIds?.length
        ? firstCore.defaultAbilityIds
        : (data.playerAbilities || []).slice(0, 3).map((item) => item.abilityId);

    this.state = {
      workspace: {
        activeTab: "world",
        activeSubtabs: {
          workbook: "overview",
          world: "selection",
          core: "profile",
          orbiters: "lines",
          ecology: "entities",
          controls: "bindings",
          camera: "mode",
          region: "selection",
          chamber: "selection",
          chemistry: "nutrients",
          runtime: "presence",
          validation: "status"
        }
      },
      scene: {
        selectedActId: firstAct,
        selectedRegionId: firstRegion,
        selectedChamberId: firstChamber
      },
      core: {
        coreId: firstCoreId,
        activeGrowthStateId: firstGrowthStateId,
        activeArchetypePathId: firstArchetypePathId,
        movementProfile: firstCore?.movementProfile || "glide",
        runtimeSpeed: 1,
        pulseProfile: firstCore?.pulseProfile || "standard_pulse",
        equippedAbilityIds: initialAbilityIds
      },
      orbiters: {
        activeOrbiterIds:
          data.orbiters?.slice(0, 2).map((o) => o.orbiterId) || [],
        bondFormation: "escort",
        supportMode: "guide",
        visible: true
      },
      chemistry: {
        selectedNutrientIds: [],
        selectedRecipeIds: [],
        selectedEffectIds: []
      },
      progression: {
        currencies: {
          mass: 0,
          structure: 0,
          resonance: 0,
          memory: 0,
          pressure: 0,
          bloom: 0
        },
        totals: {
          physicalGrowth: 0,
          abilityGrowth: 0,
          orbiterGrowth: 0,
          absorbedEntities: 0,
          absorbedRelics: 0,
          absorbedNutrients: 0,
          recipesCompleted: 0,
          bossDefeats: 0,
          rivalSurvivals: 0,
          abilitySuccesses: 0
        },
        currentGrowthMatrixId: "",
        nextGrowthMatrixId: "",
        currentScaleModelId: "",
        nextScaleModelId: "",
        growthProgressRatio: 0,
        activeBranchRuleId: "",
        activeArchetypeEvolutionPathId: "",
        activeCoreChemistryGrowthMatrixId: "",
        activeBossThreatMatrixId: "",
        activeEntityGrowthMatrixIds: [],
        activeRelicGrowthMatrixIds: [],
        activeAbilityEvolutionIds: [],
        activeOrbiterBondProgressionIds: [],
        activeOrbiterGrowthMatrixIds: [],
        activeOrbiterAbilityMatrixIds: []
      },
      runtime: {
        pulseState: "idle",
        activeChemistryFields: ["neutral"],
        player: { x: 0, y: 1, z: 0 },
        activeBossThreatId: "",
        activeRivalLadderId: "",
        activeRegionBosses: [],
        activeRivalEncounters: [],
        abilityReaction: null,
        activeAbilityStates: {},
        derivedCoreMood: "neutral",
        derivedTraversalBias: "balanced",
        derivedPressureBias: "stable",
        gameplayModifiers: {
          moveMultiplier: 1,
          pulseMultiplier: 1,
          drag: 0,
          volatility: 0,
          stability: 0,
          exposure: 0
        },
        inputFrame: {
          source: "keyboard",
          move: { x: 0, y: 0, z: 0 },
          look: { yaw: 0, pitch: 0 },
          vertical: { rise: 0, fall: 0 },
          burst: false,
          interactPulse: false,
          interact: false,
          vacuum: false,
          blade: false,
          shield: false,
          cork: null,
          flip: null
        },
        activeFailureStates: [],
        activeProgressionBand: "",
        activeProgressionEvents: [],
        activeThresholdPrompt: null,
        activeThresholdGates: [],
        thresholdStates: {},
        progressionSummary: {
          currentGrowthStateName: "",
          nextGrowthStateName: "",
          progressPercent: 0,
          scaleLabel: "",
          nextScaleLabel: "",
          dominantCurrencies: [],
          branchName: "",
          chemistryUsePattern: ""
        },
        coreVisualGrowth: {
          dominantCurrency: "balanced",
          progressRatio: 0,
          progressPercent: 0,
          scaleLabel: "",
          channels: {
            mass: 0,
            structure: 0,
            resonance: 0,
            memory: 0,
            pressure: 0,
            bloom: 0
          }
        }
      },
      camera: {
        mode: "World"
      }
    };

    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  get() {
    return this.state;
  }

  patch(partial, options = {}) {
    const next = deepMerge(this.state, partial);
    if (deepEqual(next, this.state)) return;
    this.state = next;
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    if (options.emit !== false) this.emit();
  }

  ensureSelectionDefaults() {
    const acts = this.data.acts || [];
    const regions = this.data.regions || [];
    const chambers = this.data.chambers || [];
    const growthStates = this.data.coreGrowth || [];
    const archetypePaths = this.data.archetypePaths || [];
    const abilities = this.data.playerAbilities || [];
    const cores = this.data.cores || [];
    const growthMatrices = this.data.progression?.growthMatrices || [];
    const scaleModels = this.data.progression?.coreScaleModel || [];

    if (!this.data.index.actsById?.[this.state.scene.selectedActId]) {
      this.state.scene.selectedActId = acts[0]?.actId || "";
    }

    const actRegions = regions.filter(
      (r) => r.actId === this.state.scene.selectedActId
    );

    if (!this.data.index.regionsById?.[this.state.scene.selectedRegionId]) {
      this.state.scene.selectedRegionId =
        actRegions[0]?.regionId || regions[0]?.regionId || "";
    }

    const regionChambers = chambers.filter(
      (c) => c.regionId === this.state.scene.selectedRegionId
    );

    if (
      !regionChambers.some(
        (c) => c.chamberId === this.state.scene.selectedChamberId
      )
    ) {
      this.state.scene.selectedChamberId =
        regionChambers[0]?.chamberId || chambers[0]?.chamberId || "";
    }

    if (!this.data.index.coresById?.[this.state.core.coreId]) {
      this.state.core.coreId = cores[0]?.coreId || "seed_core";
    }

    const resolvedCore = this.getResolvedCoreProfile();

    if (
      this.state.core.activeGrowthStateId &&
      !this.data.index.coreGrowthById?.[this.state.core.activeGrowthStateId]
    ) {
      this.state.core.activeGrowthStateId =
        resolvedCore?.defaultGrowthStateId ||
        growthStates[0]?.growthStateId ||
        "";
    }

    if (
      this.state.core.activeArchetypePathId &&
      !this.data.index.archetypePathsById?.[
        this.state.core.activeArchetypePathId
      ]
    ) {
      this.state.core.activeArchetypePathId =
        resolvedCore?.defaultArchetypePathId ||
        archetypePaths[0]?.archetypePathId ||
        "";
    }

    this.state.core.equippedAbilityIds = (
      this.state.core.equippedAbilityIds || []
    ).filter((id) => !!this.data.index.playerAbilitiesById?.[id]);

    if (!this.state.core.equippedAbilityIds.length) {
      const fallbackAbilityIds =
        resolvedCore?.defaultAbilityIds?.filter(
          (id) => !!this.data.index.playerAbilitiesById?.[id]
        ) || [];

      this.state.core.equippedAbilityIds = fallbackAbilityIds.length
        ? fallbackAbilityIds
        : abilities.slice(0, 3).map((item) => item.abilityId);
    }

    this.state.orbiters.activeOrbiterIds = (
      this.state.orbiters.activeOrbiterIds || []
    ).filter((id) => !!this.data.index.orbitersById?.[id]);

    if (resolvedCore?.movementProfile) {
      this.state.core.movementProfile = resolvedCore.movementProfile;
    }

    if (resolvedCore?.pulseProfile) {
      this.state.core.pulseProfile = resolvedCore.pulseProfile;
    }

    if (!this.state.progression.currentGrowthMatrixId) {
      const currentGrowthMatrix = resolveGrowthMatrixForState(
        growthMatrices,
        this.getResolvedGrowthState()
      );
      this.state.progression.currentGrowthMatrixId =
        currentGrowthMatrix?.growthMatrixId || "";
    }

    if (!this.state.progression.currentScaleModelId) {
      const currentScaleModel = resolveScaleModelForState(
        scaleModels,
        this.getResolvedGrowthMatrix(),
        this.getResolvedGrowthState()
      );
      this.state.progression.currentScaleModelId =
        currentScaleModel?.coreScaleModelId || "";
    }
  }

  refreshDerivedRuntimeState() {
    const region = this.getActiveRegion();
    const act = this.getActiveAct();
    const growth = this.getResolvedGrowthState();
    const path = this.getResolvedArchetypePath();
    const chemistry = this.getRegionChemistryBreakdown();

    const regionName = region?.name || "";
    const actId = act?.actId || "";

    const activeRegionBosses = (this.data.bossesByRegion || []).filter(
      (item) => {
        const itemRegion =
          item.regionName || item.region || item.region_name || "";
        const itemAct = item.act || item.actId || "";
        return itemRegion === regionName || (!itemRegion && itemAct === actId);
      }
    );

    const activeRivalEncounters = (
      this.data.rivalCoreEncounters || []
    ).filter((item) => {
      const itemRegion =
        item.region || item.regionName || item.region_name || "";
      const itemAct = item.act || item.actId || "";
      return itemRegion === regionName || (!itemRegion && itemAct === actId);
    });

    const activeThresholdGates = resolveActiveRouteGates(this.data.routes?.routeGates || [], region);

    const firstBossThreat = this.data.bossThreats?.[0] || null;
    const firstRivalLadder = this.data.coreRivalLadders?.[0] || null;

    const derivedCoreMood = deriveCoreMood(growth, path, chemistry);
    const derivedTraversalBias = deriveTraversalBias(growth, path, chemistry);
    const derivedPressureBias = derivePressureBias(
      growth,
      path,
      chemistry,
      activeRegionBosses,
      activeRivalEncounters
    );

    const activeFailureStates = deriveActiveFailureStates(
      chemistry,
      activeRegionBosses,
      activeRivalEncounters
    );

    const activeProgressionBand = deriveActiveProgressionBand(chemistry, growth);

    const gameplayModifiers = deriveGameplayModifiers({
      chemistry,
      derivedCoreMood,
      derivedTraversalBias,
      derivedPressureBias,
      activeFailureStates,
      growth,
      path,
      activeRegionBosses,
      activeRivalEncounters
    });

    const progressionState = deriveProgressionState({
      data: this.data,
      region,
      act,
      growth,
      path,
      chemistry,
      activeRegionBosses,
      activeRivalEncounters,
      progressionRuntime: this.state.progression,
      activeAbilityIds: this.state.core.equippedAbilityIds || [],
      activeOrbiterIds: this.state.orbiters.activeOrbiterIds || []
    });

    this.state.runtime.activeRegionDossierId = this.getActiveRegionDossier()?.dossierId || "";
    this.state.runtime.activeThresholdGates = activeThresholdGates;
    this.state.runtime.activeRegionBosses = activeRegionBosses;
    this.state.runtime.activeRivalEncounters = activeRivalEncounters;
    this.state.runtime.activeBossThreatId =
      activeRegionBosses[0]?.bossRegionId ||
      firstBossThreat?.bossThreatId ||
      "";
    this.state.runtime.activeRivalLadderId =
      activeRivalEncounters[0]?.rivalCoreEncounterId ||
      firstRivalLadder?.coreRivalLadderId ||
      "";
    this.state.runtime.derivedCoreMood = derivedCoreMood;
    this.state.runtime.derivedTraversalBias = derivedTraversalBias;
    this.state.runtime.derivedPressureBias = derivedPressureBias;
    this.state.runtime.activeFailureStates = activeFailureStates;
    this.state.runtime.activeProgressionBand = activeProgressionBand;
    this.state.runtime.gameplayModifiers = gameplayModifiers;

    if (!Array.isArray(this.state.runtime.activeProgressionEvents)) {
      this.state.runtime.activeProgressionEvents = [];
    }

    this.state.runtime.progressionSummary = progressionState.progressionSummary;
    this.state.runtime.coreVisualGrowth = deriveCoreVisualGrowthModel({
      progression: this.state.progression,
      progressionSummary: progressionState.progressionSummary,
      activeScaleModel: progressionState.currentScaleModel,
      nextScaleModel: progressionState.nextScaleModel,
      nextGrowthMatrix: progressionState.nextGrowthMatrix
    });

    this.state.progression.currentGrowthMatrixId =
      progressionState.currentGrowthMatrix?.growthMatrixId || "";
    this.state.progression.nextGrowthMatrixId =
      progressionState.nextGrowthMatrix?.growthMatrixId || "";
    this.state.progression.currentScaleModelId =
      progressionState.currentScaleModel?.coreScaleModelId || "";
    this.state.progression.nextScaleModelId =
      progressionState.nextScaleModel?.coreScaleModelId || "";
    this.state.progression.growthProgressRatio =
      progressionState.growthProgressRatio;
    this.state.progression.activeBranchRuleId =
      progressionState.activeBranchRule?.branchRuleId || "";
    this.state.progression.activeArchetypeEvolutionPathId =
      progressionState.activeArchetypeEvolutionPath?.archetypeEvolutionPathId ||
      "";
    this.state.progression.activeCoreChemistryGrowthMatrixId =
      progressionState.activeCoreChemistryGrowthMatrix
        ?.coreChemistryGrowthMatrixId || "";
    this.state.progression.activeBossThreatMatrixId =
      progressionState.activeBossThreatMatrix?.bossThreatMatrixId || "";
    this.state.progression.activeEntityGrowthMatrixIds =
      progressionState.activeEntityGrowthMatrixIds;
    this.state.progression.activeRelicGrowthMatrixIds =
      progressionState.activeRelicGrowthMatrixIds;
    this.state.progression.activeAbilityEvolutionIds =
      progressionState.activeAbilityEvolutionIds;
    this.state.progression.activeOrbiterBondProgressionIds =
      progressionState.activeOrbiterBondProgressionIds;
    this.state.progression.activeOrbiterGrowthMatrixIds =
      progressionState.activeOrbiterGrowthMatrixIds;
    this.state.progression.activeOrbiterAbilityMatrixIds =
      progressionState.activeOrbiterAbilityMatrixIds;

    this.promoteGrowthIfReady();
  }

  promoteGrowthIfReady() {
    const nextGrowthMatrix = this.getResolvedNextGrowthMatrix();
    if (!nextGrowthMatrix) return;

    const ratioValue = Number(this.state.progression.growthProgressRatio || 0);
    if (ratioValue < 1) return;

    const previousGrowthMatrixId = this.state.progression.currentGrowthMatrixId;
    const nextGrowthStateId = nextGrowthMatrix.growthStateId || "";
    if (
      !nextGrowthStateId ||
      nextGrowthStateId === this.state.core.activeGrowthStateId
    ) {
      return;
    }

    if (!this.data.index.coreGrowthById?.[nextGrowthStateId]) return;

    this.state.core.activeGrowthStateId = nextGrowthStateId;

    const newGrowth = this.getResolvedGrowthState();
    const scaleModel = resolveScaleModelForState(
      this.data.progression?.coreScaleModel || [],
      nextGrowthMatrix,
      newGrowth
    );

    this.state.progression.currentGrowthMatrixId =
      nextGrowthMatrix.growthMatrixId || "";
    this.state.progression.currentScaleModelId =
      scaleModel?.coreScaleModelId || "";

    const event = {
      eventType: "growth_advance",
      at: Date.now(),
      fromGrowthMatrixId: previousGrowthMatrixId,
      toGrowthStateId: nextGrowthStateId
    };

    this.state.runtime.activeProgressionEvents = [
      event,
      ...(this.state.runtime.activeProgressionEvents || [])
    ].slice(0, 12);

    const refreshed = deriveProgressionState({
      data: this.data,
      region: this.getActiveRegion(),
      act: this.getActiveAct(),
      growth: this.getResolvedGrowthState(),
      path: this.getResolvedArchetypePath(),
      chemistry: this.getRegionChemistryBreakdown(),
      activeRegionBosses: this.getActiveRegionBosses(),
      activeRivalEncounters: this.getActiveRivalEncounters(),
      progressionRuntime: this.state.progression,
      activeAbilityIds: this.state.core.equippedAbilityIds || [],
      activeOrbiterIds: this.state.orbiters.activeOrbiterIds || []
    });

    this.state.progression.nextGrowthMatrixId =
      refreshed.nextGrowthMatrix?.growthMatrixId || "";
    this.state.progression.currentScaleModelId =
      refreshed.currentScaleModel?.coreScaleModelId || "";
    this.state.progression.nextScaleModelId =
      refreshed.nextScaleModel?.coreScaleModelId || "";
    this.state.progression.growthProgressRatio = refreshed.growthProgressRatio;
    this.state.runtime.progressionSummary = refreshed.progressionSummary;
  }

  getActiveAct() {
    return this.data.index.actsById?.[this.state.scene.selectedActId] || null;
  }

  getActiveRegion() {
    return this.data.index.regionsById?.[this.state.scene.selectedRegionId] || null;
  }

  getActiveRegionDossier() {
    const region = this.getActiveRegion();
    if (!region) return null;

    return (
      this.data.index.regionDossiersByRegionId?.[region.regionId] ||
      this.data.index.regionDossiersByRegionId?.[region.region_id] ||
      (this.data.regionDossiers || []).find((dossier) => {
        const dossierName = String(dossier.regionName || "").trim().toLowerCase();
        const regionName = String(region.name || region.regionName || "").trim().toLowerCase();
        return dossierName && dossierName === regionName;
      }) ||
      null
    );
  }

  getActiveChamber() {
    return (
      this.data.index.chambersById?.[this.state.scene.selectedChamberId] || null
    );
  }

  getChambersForActiveRegion() {
    return (this.data.chambers || []).filter(
      (c) => c.regionId === this.state.scene.selectedRegionId
    );
  }

  getResolvedCoreProfile() {
    return this.data.index.coresById?.[this.state.core.coreId] || null;
  }

  getResolvedOrbiterProfiles() {
    return (this.state.orbiters.activeOrbiterIds || [])
      .map((id) => this.data.index.orbitersById?.[id])
      .filter(Boolean);
  }

  getResolvedGrowthState() {
    return (
      this.data.index.coreGrowthById?.[this.state.core.activeGrowthStateId] ||
      null
    );
  }

  getResolvedArchetypePath() {
    return (
      this.data.index.archetypePathsById?.[
        this.state.core.activeArchetypePathId
      ] || null
    );
  }

  getResolvedPlayerAbilities() {
    return (this.state.core.equippedAbilityIds || [])
      .map((id) => this.data.index.playerAbilitiesById?.[id])
      .filter(Boolean);
  }

  getActiveRegionBosses() {
    return this.state.runtime.activeRegionBosses || [];
  }

  getActiveRivalEncounters() {
    return this.state.runtime.activeRivalEncounters || [];
  }

  getActiveRouteGates() {
    return this.state.runtime.activeThresholdGates || [];
  }

  getThresholdRuntimeState(routeGateId) {
    const states = this.state.runtime.thresholdStates || {};
    return states[routeGateId] || { activated: false, activationCount: 0 };
  }

  getThresholdProgress(routeGate) {
    const totals = this.state.progression?.totals || {};
    const requiredNutrients = Number(
      routeGate?.requiredNutrients || routeGate?.requiredAbsorptions || 0
    );
    const absorbedNutrients = Number(totals.absorbedNutrients || 0);
    const nutrientRatio = requiredNutrients > 0 ? absorbedNutrients / requiredNutrients : 1;
    const activated = !!this.getThresholdRuntimeState(routeGate?.routeGateId).activated;

    return {
      routeGateId: routeGate?.routeGateId || "",
      activated,
      absorbedNutrients,
      requiredNutrients,
      nutrientRatio: clamp(nutrientRatio, 0, 1),
      canActivate: !activated && (!requiredNutrients || absorbedNutrients >= requiredNutrients)
    };
  }

  activateThresholdGate(routeGateId, context = {}) {
    const gate = this.data.index.routeGatesById?.[routeGateId];
    if (!gate) return { ok: false, reason: "missing_gate" };

    const progress = this.getThresholdProgress(gate);
    if (!progress.canActivate) {
      this.state.runtime.activeThresholdPrompt = {
        routeGateId,
        title: gate.gateRequirement || "Threshold",
        message: `Needs ${Math.max(0, progress.requiredNutrients - progress.absorbedNutrients)} more nutrients before activation.`,
        canActivate: false,
        progress
      };
      this.emit();
      return { ok: false, reason: "requirements_incomplete", progress };
    }

    const previousRegion = this.getActiveRegion?.() || null;
    const nextRegion = resolveNextRegionForGate(this.data.regions || [], previousRegion, gate);
    const nextChamber = nextRegion
      ? (this.data.chambers || []).find((c) => c.regionId === nextRegion.regionId) || null
      : null;

    this.mutateProgression(() => {
      const states = { ...(this.state.runtime.thresholdStates || {}) };
      const previous = states[routeGateId] || { activated: false, activationCount: 0 };
      states[routeGateId] = {
        ...previous,
        activated: true,
        activationCount: Number(previous.activationCount || 0) + 1,
        activatedAt: Date.now(),
        source: context.source || "runtime_interact",
        fromRegionId: previousRegion?.regionId || "",
        toRegionId: nextRegion?.regionId || ""
      };
      this.state.runtime.thresholdStates = states;

      if (nextRegion?.regionId) {
        this.state.scene.selectedActId = nextRegion.actId || this.state.scene.selectedActId;
        this.state.scene.selectedRegionId = nextRegion.regionId;
        if (nextChamber?.chamberId) this.state.scene.selectedChamberId = nextChamber.chamberId;
      }

      const transitionMessage = nextRegion?.name
        ? `Threshold activated. Entering ${nextRegion.name}.`
        : "Threshold activated. No linked destination region found yet.";

      this.state.runtime.activeThresholdPrompt = {
        routeGateId,
        title: gate.gateRequirement || "Threshold",
        message: transitionMessage,
        canActivate: true,
        activated: true,
        progress: { ...progress, activated: true, nutrientRatio: 1 },
        fromRegionId: previousRegion?.regionId || "",
        toRegionId: nextRegion?.regionId || ""
      };
      this.state.runtime.activeProgressionEvents = [
        {
          eventType: "threshold_transition",
          targetType: "route_gate",
          targetId: routeGateId,
          targetName: gate.gateRequirement || "Threshold",
          fromRegionId: previousRegion?.regionId || "",
          fromRegionName: previousRegion?.name || "",
          toRegionId: nextRegion?.regionId || "",
          toRegionName: nextRegion?.name || "",
          source: context.source || "runtime_interact",
          at: Date.now()
        },
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });

    return {
      ok: true,
      progress: { ...progress, activated: true },
      fromRegion: previousRegion,
      toRegion: nextRegion
    };
  }

  getProgressionState() {
    return this.state.progression || {};
  }

  getResolvedGrowthMatrix() {
    return (
      this.data.index.growthMatricesById?.[
        this.state.progression.currentGrowthMatrixId
      ] || null
    );
  }

  getResolvedNextGrowthMatrix() {
    return (
      this.data.index.growthMatricesById?.[
        this.state.progression.nextGrowthMatrixId
      ] || null
    );
  }

  getResolvedCoreScaleModel() {
    return (
      this.data.index.coreScaleModelById?.[
        this.state.progression.currentScaleModelId
      ] || null
    );
  }

  getResolvedNextCoreScaleModel() {
    return (
      this.data.index.coreScaleModelById?.[
        this.state.progression.nextScaleModelId
      ] || null
    );
  }

  getResolvedBranchRule() {
    return (
      this.data.index.growthBranchRulesById?.[
        this.state.progression.activeBranchRuleId
      ] || null
    );
  }

  getResolvedArchetypeEvolutionPath() {
    return (
      this.data.index.archetypeEvolutionPathsById?.[
        this.state.progression.activeArchetypeEvolutionPathId
      ] || null
    );
  }

  getResolvedCoreChemistryGrowthMatrix() {
    return (
      this.data.index.coreChemistryGrowthMatrixById?.[
        this.state.progression.activeCoreChemistryGrowthMatrixId
      ] || null
    );
  }

  getResolvedAbilityEvolutionRows() {
    return (this.state.progression.activeAbilityEvolutionIds || [])
      .map((id) => this.data.index.abilityEvolutionById?.[id])
      .filter(Boolean);
  }

  getResolvedOrbiterBondProgressionRows() {
    return (this.state.progression.activeOrbiterBondProgressionIds || [])
      .map((id) => this.data.index.orbiterBondProgressionById?.[id])
      .filter(Boolean);
  }

  getResolvedOrbiterGrowthMatrixRows() {
    return (this.state.progression.activeOrbiterGrowthMatrixIds || [])
      .map((id) => this.data.index.orbiterGrowthMatrixById?.[id])
      .filter(Boolean);
  }

  getResolvedOrbiterAbilityMatrixRows() {
    return (this.state.progression.activeOrbiterAbilityMatrixIds || [])
      .map((id) => this.data.index.orbiterAbilityMatrixById?.[id])
      .filter(Boolean);
  }

  getResolvedBossThreatMatrix() {
    return (
      this.data.index.bossThreatMatrixById?.[
        this.state.progression.activeBossThreatMatrixId
      ] || null
    );
  }

  getCoreVisualGrowthModel() {
    return deriveCoreVisualGrowthModel({
      progression: this.state.progression,
      progressionSummary: this.state.runtime?.progressionSummary || {},
      activeScaleModel: this.getResolvedCoreScaleModel?.() || null,
      nextScaleModel: this.getResolvedNextCoreScaleModel?.() || null,
      nextGrowthMatrix: this.getResolvedNextGrowthMatrix?.() || null
    });
  }

  getRegionChemistryBreakdown() {
    const region = this.getActiveRegion();
    const act = this.getActiveAct();
    const chemistry = this.data.chemistry || {};

    const norm = (value) => String(value || "").trim().toLowerCase();

    const regionNames = new Set(
      [region?.regionId, region?.name, region?.regionName, region?.label]
        .filter(Boolean)
        .map(norm)
    );

    const actNames = new Set(
      [act?.actId, act?.name, act?.actName, act?.label]
        .filter(Boolean)
        .map(norm)
    );

    const readValues = (item, keys) =>
      keys
        .map((key) => item?.[key])
        .flat()
        .filter((value) => value != null && String(value).trim() !== "")
        .map((value) => norm(value));

    const matchesAny = (values, targets) => {
      if (!values.length || !targets.size) return false;
      return values.some((value) => targets.has(value));
    };

    const itemMatchesRegion = (item) =>
      matchesAny(
        readValues(item, [
          "regionId",
          "region_id",
          "regionName",
          "region_name",
          "firstRegion",
          "first_region",
          "region",
          "firstRegionName",
          "first_region_name"
        ]),
        regionNames
      );

    const itemMatchesAct = (item) =>
      matchesAny(
        readValues(item, [
          "actId",
          "act_id",
          "act",
          "actName",
          "act_name",
          "firstAct",
          "first_act",
          "firstActName",
          "first_act_name"
        ]),
        actNames
      );

    const itemHasNoRegionOrActScope = (item) => {
      const regionScoped = readValues(item, [
        "regionId",
        "region_id",
        "regionName",
        "region_name",
        "firstRegion",
        "first_region",
        "region",
        "firstRegionName",
        "first_region_name"
      ]).length;

      const actScoped = readValues(item, [
        "actId",
        "act_id",
        "act",
        "actName",
        "act_name",
        "firstAct",
        "first_act",
        "firstActName",
        "first_act_name"
      ]).length;

      return !regionScoped && !actScoped;
    };

    const scopedMatch = (item) => {
      const byRegion = itemMatchesRegion(item);
      const byAct = itemMatchesAct(item);
      return byRegion || byAct;
    };

    return {
      nutrients: (chemistry.nutrients || []).filter(scopedMatch),
      verbs: chemistry.verbs || [],
      recipes: (chemistry.recipes || []).filter(scopedMatch),
      effects: (chemistry.effects || []).filter(
        (item) => itemHasNoRegionOrActScope(item) || scopedMatch(item)
      ),
      chemistryProgression: (chemistry.chemistryProgression || []).filter(
        (item) => itemHasNoRegionOrActScope(item) || scopedMatch(item)
      ),
      chemistryFailureStates: chemistry.chemistryFailureStates || [],
      regionChemistry: (chemistry.regionChemistry || []).filter(scopedMatch),
      resourceRegionMap: (chemistry.resourceRegionMap || []).filter(scopedMatch)
    };
  }

  setSelectedAct(v) {
    if (this.state.scene.selectedActId === v) return;
    this.state.scene.selectedActId = v;
    const nextRegion = (this.data.regions || []).find((r) => r.actId === v);
    if (nextRegion) this.state.scene.selectedRegionId = nextRegion.regionId;
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setSelectedRegion(v) {
    if (this.state.scene.selectedRegionId === v) return;
    this.state.scene.selectedRegionId = v;
    const nextChamber = (this.data.chambers || []).find((c) => c.regionId === v);
    if (nextChamber) this.state.scene.selectedChamberId = nextChamber.chamberId;
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setSelectedChamber(v) {
    if (this.state.scene.selectedChamberId === v) return;
    this.state.scene.selectedChamberId = v;
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setCoreConfig(key, value) {
    if (deepEqual(this.state.core[key], value)) return;
    this.state.core[key] = value;
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setOrbiterConfig(key, value) {
    if (deepEqual(this.state.orbiters[key], value)) return;
    this.state.orbiters[key] = value;
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setChemistryConfig(key, value) {
    if (deepEqual(this.state.chemistry[key], value)) return;
    this.state.chemistry[key] = value;
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  setRuntimeFlag(key, value, options = {}) {
  if (deepEqual(this.state.runtime[key], value)) return;
  this.state.runtime[key] = value;

  const skipDerivedKeys = new Set([
    "abilityReaction",
    "activeChemistryFields",
    "pulseState",
    "player",
    "inputFrame",
    "activeThresholdPrompt",
    "activeAbilityStates"
  ]);

  if (!skipDerivedKeys.has(key)) {
    this.refreshDerivedRuntimeState();
  }

  if (options.emit !== false) this.emit();
}

  setProgressionCurrency(key, value) {
    this.mutateProgression(() => {
      this.state.progression.currencies[key] = Number(value) || 0;
    });
  }

  addProgressionCurrency(key, amount) {
    this.mutateProgression(() => {
      const current = Number(this.state.progression.currencies[key] || 0);
      this.state.progression.currencies[key] = current + (Number(amount) || 0);
    });
  }

  addProgressionTotals(partial) {
    this.mutateProgression(() => {
      const totals = this.state.progression.totals || {};
      Object.keys(partial || {}).forEach((key) => {
        totals[key] = Number(totals[key] || 0) + Number(partial[key] || 0);
      });
      this.state.progression.totals = totals;
    });
  }

  mutateProgression(fn) {
    fn();
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  applyInteractionProfile(profileId, multiplier = 1) {
    const row = this.data.index.interactionValueProfilesById?.[profileId];
    if (!row) return;

    const m = Number(multiplier) || 1;

    this.mutateProgression(() => {
      this.state.progression.totals.physicalGrowth +=
        Number(row.physicalGrowthYield || 0) * m;
      this.state.progression.totals.abilityGrowth +=
        Number(row.abilityGrowthYield || 0) * m;
      this.state.progression.totals.orbiterGrowth +=
        Number(row.orbiterGrowthYield || 0) * m;

      this.state.progression.currencies.mass += Number(row.massYield || 0) * m;
      this.state.progression.currencies.structure +=
        Number(row.structureYield || 0) * m;
      this.state.progression.currencies.resonance +=
        Number(row.resonanceYield || 0) * m;
      this.state.progression.currencies.memory +=
        Number(row.memoryYield || 0) * m;
      this.state.progression.currencies.pressure +=
        Number(row.pressureYield || 0) * m;
      this.state.progression.currencies.bloom +=
        Number(row.bloomYield || 0) * m;
    });
  }

  recordAbilitySuccess(abilityId, amount = 1) {
    const n = Number(amount) || 1;
    const ability = this.data.index.playerAbilitiesById?.[abilityId];

    this.mutateProgression(() => {
      this.state.progression.totals.abilitySuccesses += n;
      this.state.progression.totals.abilityGrowth += n;

      if (!ability) return;

      const text = [
        ability.primaryPath,
        ability.chemistryBasis,
        ...(ability.verbs || []),
        ability.combatRole,
        ability.traversalRole
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (text.includes("pulse") || text.includes("tune") || text.includes("signal")) {
        this.state.progression.currencies.resonance += n;
      }
      if (text.includes("blade") || text.includes("break") || text.includes("rupture")) {
        this.state.progression.currencies.pressure += n;
        this.state.progression.currencies.structure += n * 0.5;
      }
      if (text.includes("shield") || text.includes("bind")) {
        this.state.progression.currencies.structure += n;
      }
      if (text.includes("vacuum") || text.includes("gather") || text.includes("seed")) {
        this.state.progression.currencies.mass += n;
        this.state.progression.currencies.bloom += n * 0.5;
      }

      const eventRecord = {
        eventType: "ability_success",
        targetType: "ability",
        targetId: abilityId,
        targetName: ability?.abilityName || "",
        multiplier: n,
        at: Date.now()
      };

      this.state.runtime.activeProgressionEvents = [
        eventRecord,
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });
  }

  recordRecipeCompletion(recipeId, amount = 1) {
    const n = Number(amount) || 1;
    const recipe = this.data.index.recipesById?.[recipeId];

    this.mutateProgression(() => {
      this.state.progression.totals.recipesCompleted += n;
      this.state.progression.totals.abilityGrowth += n * 0.5;

      const text = [
        recipe?.name,
        recipe?.recipeType,
        ...(recipe?.verbs || []),
        recipe?.pathLean,
        recipe?.riskSignature
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (text.includes("bind") || text.includes("mend")) {
        this.state.progression.currencies.structure += n;
      }
      if (text.includes("tune") || text.includes("signal")) {
        this.state.progression.currencies.resonance += n;
      }
      if (text.includes("seed") || text.includes("bloom")) {
        this.state.progression.currencies.bloom += n;
      }
      if (text.includes("grave") || text.includes("relic")) {
        this.state.progression.currencies.memory += n;
      }
      if (text.includes("rupture") || text.includes("pressure")) {
        this.state.progression.currencies.pressure += n;
      }

      const eventRecord = {
        eventType: "recipe_completion",
        targetType: "recipe",
        targetId: recipeId,
        targetName: recipe?.name || "",
        multiplier: n,
        at: Date.now()
      };

      this.state.runtime.activeProgressionEvents = [
        eventRecord,
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });
  }

  recordBossDefeat(bossId, amount = 1) {
    const n = Number(amount) || 1;
    const bossMatrix =
      this.data.progression?.bossThreatMatrix?.find(
        (row) =>
          normalize(row.bossThreatId) === normalize(bossId) ||
          normalize(row.bossThreatName) === normalize(bossId)
      ) || null;

    this.mutateProgression(() => {
      this.state.progression.totals.bossDefeats += n;
      this.state.progression.currencies.mass +=
        Number(bossMatrix?.massReward || 0) * n;
      this.state.progression.currencies.structure +=
        Number(bossMatrix?.structureReward || 0) * n;
      this.state.progression.currencies.resonance +=
        Number(bossMatrix?.resonanceReward || 0) * n;
      this.state.progression.currencies.memory +=
        Number(bossMatrix?.memoryReward || 0) * n;
      this.state.progression.currencies.pressure +=
        Number(bossMatrix?.pressureReward || 0) * n;
      this.state.progression.currencies.bloom +=
        Number(bossMatrix?.bloomReward || 0) * n;
      this.state.progression.totals.physicalGrowth += n * 2;

      const eventRecord = {
        eventType: "boss_defeat",
        targetType: "boss",
        targetId: bossId,
        targetName: bossMatrix?.bossThreatName || "",
        multiplier: n,
        at: Date.now()
      };

      this.state.runtime.activeProgressionEvents = [
        eventRecord,
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });
  }

  recordRivalSurvival(rivalId, amount = 1) {
    const n = Number(amount) || 1;

    this.mutateProgression(() => {
      this.state.progression.totals.rivalSurvivals += n;
      this.state.progression.currencies.pressure += n;
      this.state.progression.currencies.memory += n * 0.5;
      this.state.progression.totals.abilityGrowth += n * 0.5;

      const eventRecord = {
        eventType: "rival_survival",
        targetType: "rival",
        targetId: rivalId,
        targetName: "",
        multiplier: n,
        at: Date.now()
      };

      this.state.runtime.activeProgressionEvents = [
        eventRecord,
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });
  }

  resolveInteractionProfileForEvent(event = {}) {
    const profiles = this.data.progression?.interactionValueProfiles || [];
    if (!profiles.length) return null;

    const normalizedKind = normalize(event.kind || event.type || event.targetType);
    const directId = normalize(
      event.interactionValueProfileId || event.profileId || event.profile_id
    );

    if (directId) {
      const direct = profiles.find(
        (profile) => normalize(profile.interactionValueProfileId) === directId
      );
      if (direct) return direct;
    }

    const candidates = profiles.filter((profile) => {
      const profileKind = normalize(
        profile.interactionKind || profile.targetType || profile.kind
      );
      return !normalizedKind || !profileKind || profileKind === normalizedKind;
    });

    const normalizedEvent = {};
    Object.entries(event || {}).forEach(([key, value]) => {
      normalizedEvent[key] = normalize(value);
    });

    const exactMatch = candidates.find((profile) => {
      const field = profile.matchField || "";
      const expected = normalize(profile.matchValue || profile.targetName);
      if (!field || !expected) return false;

      const actual = normalizedEvent[field];
      if (actual && actual.includes(expected)) return true;

      return Object.values(normalizedEvent).some(
        (value) => value && value.includes(expected)
      );
    });

    if (exactMatch) return exactMatch;

    return (
      candidates.find((profile) => normalize(profile.matchField) === "fallback") ||
      candidates[0] ||
      null
    );
  }

  recordAbsorption(kind, profileId = "", amount = 1, context = {}) {
    const n = Number(amount) || 1;
    const interactionProfile =
      this.data.index.interactionValueProfilesById?.[profileId] ||
      context.interactionProfile ||
      this.resolveInteractionProfileForEvent({
        kind,
        profileId,
        ...context
      });

    const entityGrowthRow =
      kind === "entity"
        ? this.data.index.entityGrowthMatrixById?.[context.rowId || profileId] ||
          this.data.progression?.entityGrowthMatrix?.find(
            (row) =>
              normalize(row.entityId) === normalize(context.entityId) ||
              normalize(row.entityName) === normalize(context.entityName)
          ) ||
          null
        : null;

    this.mutateProgression(() => {
      if (kind === "entity") {
        this.state.progression.totals.absorbedEntities += n;
        this.state.progression.totals.physicalGrowth += n;
      }

      if (kind === "relic") {
        this.state.progression.totals.absorbedRelics += n;
      }

      if (kind === "nutrient") {
        this.state.progression.totals.absorbedNutrients += n;
      }

      const yieldRow = interactionProfile || entityGrowthRow;

      if (yieldRow) {
        this.state.progression.totals.physicalGrowth +=
          Number(yieldRow.physicalGrowthYield || 0) * n;
        this.state.progression.totals.abilityGrowth +=
          Number(yieldRow.abilityGrowthYield || 0) * n;
        this.state.progression.totals.orbiterGrowth +=
          Number(yieldRow.orbiterGrowthYield || 0) * n;

        this.state.progression.currencies.mass +=
          Number(yieldRow.massYield || 0) * n;
        this.state.progression.currencies.structure +=
          Number(yieldRow.structureYield || 0) * n;
        this.state.progression.currencies.resonance +=
          Number(yieldRow.resonanceYield || 0) * n;
        this.state.progression.currencies.memory +=
          Number(yieldRow.memoryYield || 0) * n;
        this.state.progression.currencies.pressure +=
          Number(yieldRow.pressureYield || 0) * n;
        this.state.progression.currencies.bloom +=
          Number(yieldRow.bloomYield || 0) * n;
      }

      const eventRecord = {
        eventType: "absorption",
        targetType: kind,
        targetId:
          context.entityId ||
          context.relicId ||
          context.nutrientId ||
          interactionProfile?.interactionValueProfileId ||
          profileId,
        targetName:
          context.entityName ||
          context.relicName ||
          context.nutrientName ||
          interactionProfile?.targetName ||
          interactionProfile?.profileName ||
          "",
        matchedProfileId: interactionProfile?.interactionValueProfileId || "",
        multiplier: n,
        source: context.source || "",
        at: Date.now()
      };

      this.state.runtime.activeProgressionEvents = [
        eventRecord,
        ...(this.state.runtime.activeProgressionEvents || [])
      ].slice(0, 12);
    });
  }

  toggleAbility(abilityId) {
    const current = new Set(this.state.core.equippedAbilityIds || []);
    if (current.has(abilityId)) current.delete(abilityId);
    else current.add(abilityId);
    this.state.core.equippedAbilityIds = Array.from(current);
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }

  toggleOrbiter(orbiterId) {
    const current = new Set(this.state.orbiters.activeOrbiterIds || []);
    if (current.has(orbiterId)) current.delete(orbiterId);
    else current.add(orbiterId);
    this.state.orbiters.activeOrbiterIds = Array.from(current);
    this.ensureSelectionDefaults();
    this.refreshDerivedRuntimeState();
    this.emit();
  }
}

function resolveNextRegionForGate(regions, currentRegion, gate) {
  if (!regions?.length || !currentRegion) return null;

  const explicitTargets = [
    gate.targetRegionId,
    gate.destinationRegionId,
    gate.toRegionId,
    gate.nextRegionId,
    gate.targetRegion,
    gate.destinationRegion,
    gate.toRegion,
    gate.nextRegion
  ]
    .map(normalize)
    .filter(Boolean);

  if (explicitTargets.length) {
    const explicit = regions.find((region) => {
      const regionId = normalize(region.regionId);
      const regionName = normalize(region.name || region.regionName);
      return explicitTargets.includes(regionId) || explicitTargets.includes(regionName);
    });
    if (explicit) return explicit;
  }

  const sameActRegions = regions.filter((region) => {
    if (!currentRegion.actId) return true;
    return region.actId === currentRegion.actId;
  });

  const ordered = sameActRegions.length ? sameActRegions : regions;
  const currentIndex = ordered.findIndex((region) => region.regionId === currentRegion.regionId);
  if (currentIndex >= 0 && currentIndex < ordered.length - 1) {
    return ordered[currentIndex + 1];
  }

  const globalIndex = regions.findIndex((region) => region.regionId === currentRegion.regionId);
  if (globalIndex >= 0 && globalIndex < regions.length - 1) {
    return regions[globalIndex + 1];
  }

  return null;
}


function resolveActiveRouteGates(routeGates, region) {
  if (!routeGates?.length || !region) return [];

  const regionName = normalize(region.name || region.regionName || region.label);
  const regionId = normalize(region.regionId || region.region_id);

  const matches = routeGates.filter((gate) => {
    const examples = Array.isArray(gate.regionExamples)
      ? gate.regionExamples
      : [gate.regionExample].filter(Boolean);
    const normalizedExamples = examples.map(normalize).filter(Boolean);
    return normalizedExamples.some(
      (example) => example === regionName || example === regionId || example.includes(regionName)
    );
  });

  if (matches.length) return matches;

  const objectiveText = [
    region.name,
    region.regionName,
    region.purpose,
    region.structuralRole,
    region.notes
  ].filter(Boolean).join(" ").toLowerCase();

  if (objectiveText.includes("threshold") || regionName.includes("threshold")) {
    return routeGates.slice(0, 1);
  }

  return [];
}

function deriveProgressionState({
  data,
  region,
  act,
  growth,
  path,
  chemistry,
  activeRegionBosses,
  activeRivalEncounters,
  progressionRuntime,
  activeAbilityIds,
  activeOrbiterIds
}) {
  const progression = data.progression || {};
  const currencies = progressionRuntime?.currencies || {};
  const totals = progressionRuntime?.totals || {};

  const growthMatrices = progression.growthMatrices || [];
  const coreScaleModel = progression.coreScaleModel || [];
  const growthBranchRules = progression.growthBranchRules || [];
  const archetypeEvolutionPaths = progression.archetypeEvolutionPaths || [];
  const coreChemistryGrowthMatrix = progression.coreChemistryGrowthMatrix || [];
  const bossThreatMatrix = progression.bossThreatMatrix || [];
  const entityGrowthMatrix = progression.entityGrowthMatrix || [];
  const relicGrowthMatrix = progression.relicGrowthMatrix || [];
  const abilityEvolution = progression.abilityEvolution || [];
  const orbiterBondProgression = progression.orbiterBondProgression || [];
  const orbiterGrowthMatrix = progression.orbiterGrowthMatrix || [];
  const orbiterAbilityMatrix = progression.orbiterAbilityMatrix || [];

  const currentGrowthMatrix =
    resolveGrowthMatrixForState(growthMatrices, growth) || growthMatrices[0] || null;

  const sortedGrowthMatrices = [...growthMatrices].sort(
    (a, b) => Number(a.stageIndex || 0) - Number(b.stageIndex || 0)
  );

  const currentIndex = sortedGrowthMatrices.findIndex(
    (item) => item.growthMatrixId === currentGrowthMatrix?.growthMatrixId
  );

  const nextGrowthMatrix =
    currentIndex >= 0 ? sortedGrowthMatrices[currentIndex + 1] || null : null;

  const currentScale =
    resolveScaleModelForState(coreScaleModel, currentGrowthMatrix, growth) || null;

  const nextScale =
    resolveScaleModelForState(coreScaleModel, nextGrowthMatrix, null) || null;

  const growthProgressRatio = nextGrowthMatrix
    ? deriveGrowthProgressRatio(nextGrowthMatrix, currencies, totals)
    : 1;

  const activeBranchRule =
    resolveBranchRule(growthBranchRules, path, chemistry, activeRegionBosses) || null;

  const activeArchetypeEvolutionPath =
    resolveArchetypeEvolutionPath(archetypeEvolutionPaths, path) || null;

  const activeCoreChemistryGrowth =
    resolveCoreChemistryGrowthMatrix(coreChemistryGrowthMatrix, growth, chemistry) ||
    null;

  const activeBossThreatMatrix =
    resolveBossThreatMatrix(bossThreatMatrix, activeRegionBosses) || null;

  const activeEntityGrowthMatrixIds = entityGrowthMatrix
    .filter((row) => entityRowMatchesRegion(row, region, chemistry))
    .map((row) => row.entityGrowthMatrixId);

  const activeRelicGrowthMatrixIds = relicGrowthMatrix
    .filter((row) => relicRowMatchesRegion(row, region, chemistry))
    .map((row) => row.relicGrowthMatrixId);

  const activeAbilityEvolutionIds = abilityEvolution
    .filter(
      (row) =>
        activeAbilityIds.includes(row.abilityId) ||
        activeAbilityIds.some(
          (id) =>
            normalize(id) === normalize(row.abilityId) ||
            normalize(data.index.playerAbilitiesById?.[id]?.abilityName) ===
              normalize(row.abilityName)
        )
    )
    .map((row) => row.abilityEvolutionId);

  const activeOrbiterBondProgressionIds = orbiterBondProgression
    .filter(
      (row) =>
        activeOrbiterIds.includes(row.orbiterId) ||
        activeOrbiterIds.length === 0 ||
        activeOrbiterIds.some((id) => normalize(id) === normalize(row.orbiterId))
    )
    .map((row) => row.orbiterBondProgressionId);

  const activeOrbiterGrowthMatrixIds = orbiterGrowthMatrix
    .filter(
      (row) =>
        activeOrbiterIds.includes(row.orbiterId) ||
        activeOrbiterIds.length === 0 ||
        activeOrbiterIds.some((id) => normalize(id) === normalize(row.orbiterId))
    )
    .map((row) => row.orbiterGrowthMatrixId);

  const activeOrbiterAbilityMatrixIds = orbiterAbilityMatrix
    .filter(
      (row) =>
        activeOrbiterIds.includes(row.orbiterId) ||
        activeOrbiterIds.length === 0 ||
        activeOrbiterIds.some((id) => normalize(id) === normalize(row.orbiterId))
    )
    .map((row) => row.orbiterAbilityMatrixId);

  const dominantCurrencies = getDominantCurrencies(currencies);

  const progressionSummary = {
    currentGrowthStateName:
      currentGrowthMatrix?.growthStateName || growth?.stateName || "",
    nextGrowthStateName: nextGrowthMatrix?.growthStateName || "",
    progressPercent: Math.round(growthProgressRatio * 100),
    scaleLabel:
      currentScale?.scaleLabel || currentScale?.growthStateName || "",
    nextScaleLabel:
      nextScale?.scaleLabel || nextScale?.growthStateName || "",
    dominantCurrencies,
    branchName: activeBranchRule?.branchName || "",
    chemistryUsePattern: activeCoreChemistryGrowth?.chemistryUsePattern || ""
  };

  return {
    currentGrowthMatrix,
    nextGrowthMatrix,
    currentScaleModel: currentScale,
    nextScaleModel: nextScale,
    growthProgressRatio,
    activeBranchRule,
    activeArchetypeEvolutionPath,
    activeCoreChemistryGrowthMatrix: activeCoreChemistryGrowth,
    activeBossThreatMatrix,
    activeEntityGrowthMatrixIds,
    activeRelicGrowthMatrixIds,
    activeAbilityEvolutionIds,
    activeOrbiterBondProgressionIds,
    activeOrbiterGrowthMatrixIds,
    activeOrbiterAbilityMatrixIds,
    progressionSummary
  };
}

function resolveGrowthMatrixForState(rows, growth) {
  if (!rows?.length) return null;
  const growthName = normalize(growth?.stateName);
  const growthId = normalize(growth?.growthStateId);

  return (
    rows.find(
      (row) =>
        normalize(row.growthStateName) === growthName ||
        normalize(row.growthStateId) === growthId
    ) || null
  );
}

function resolveScaleModelForState(rows, growthMatrix, growth) {
  if (!rows?.length) return null;

  const growthName = normalize(growthMatrix?.growthStateName || growth?.stateName);
  const growthId = normalize(growthMatrix?.growthStateId || growth?.growthStateId);

  return (
    rows.find(
      (row) =>
        normalize(row.growthStateName) === growthName ||
        normalize(row.growthStateId) === growthId
    ) || null
  );
}

function resolveBranchRule(rows, path, chemistry, bosses) {
  if (!rows?.length) return null;

  const text = [
    path?.pathName,
    path?.worldLogic,
    path?.chemistryBias,
    chemistry?.regionChemistry?.map((item) => item.pathLean).join(" "),
    chemistry?.effects?.map((item) => item.name || item.outcome).join(" "),
    bosses?.map((item) => item.chemistryPressure).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const scored = rows
    .map((row) => {
      let score = 0;

      if (text.includes(normalize(row.dominantCurrency))) score += 10;
      if (text.includes(normalize(row.secondaryCurrency))) score += 6;
      if (text.includes(normalize(row.resultMood))) score += 8;
      if (text.includes(normalize(row.resultTraversalBias))) score += 8;
      if (text.includes(normalize(row.resultPressureBias))) score += 8;

      const archetypes = Array.isArray(row.preferredArchetypes)
        ? row.preferredArchetypes
        : [];
      archetypes.forEach((item) => {
        if (text.includes(normalize(item))) score += 10;
      });

      return { row, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.score > 0 ? scored[0].row : rows[0];
}

function resolveArchetypeEvolutionPath(rows, path) {
  if (!rows?.length) return null;

  const pathName = normalize(path?.pathName);
  const pathId = normalize(path?.archetypePathId);

  return (
    rows.find(
      (row) =>
        normalize(row.pathName) === pathName ||
        normalize(row.archetypePathId) === pathId
    ) || null
  );
}

function resolveCoreChemistryGrowthMatrix(rows, growth, chemistry) {
  if (!rows?.length) return null;

  const growthName = normalize(growth?.stateName);
  const growthId = normalize(growth?.growthStateId);

  const byState =
    rows.find(
      (row) =>
        normalize(row.growthStateName) === growthName ||
        normalize(row.growthStateId) === growthId
    ) || null;

  if (byState) return byState;

  const text = [
    chemistry?.recipes?.map((item) => item.name).join(" "),
    chemistry?.verbs?.map((item) => item.name).join(" "),
    chemistry?.nutrients?.map((item) => item.nutrientName || item.name).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const scored = rows
    .map((row) => {
      let score = 0;
      (row.favoredNutrients || []).forEach((item) => {
        if (text.includes(normalize(item))) score += 4;
      });
      (row.favoredVerbs || []).forEach((item) => {
        if (text.includes(normalize(item))) score += 4;
      });
      (row.favoredRecipes || []).forEach((item) => {
        if (text.includes(normalize(item))) score += 4;
      });
      (row.dominantCurrencies || []).forEach((item) => {
        if (text.includes(normalize(item))) score += 2;
      });
      return { row, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.score > 0 ? scored[0].row : rows[0];
}

function resolveBossThreatMatrix(rows, activeRegionBosses) {
  if (!rows?.length || !activeRegionBosses?.length) return null;

  const text = activeRegionBosses
    .map((item) =>
      [
        item.bossOrThreat,
        item.bossFamily,
        item.chemistryPressure,
        item.worldTruthTested
      ]
        .filter(Boolean)
        .join(" ")
    )
    .join(" ")
    .toLowerCase();

  const scored = rows
    .map((row) => {
      let score = 0;
      if (text.includes(normalize(row.bossThreatName))) score += 12;
      if (text.includes(normalize(row.bossFamily))) score += 10;
      if (text.includes(normalize(row.chemistryPressure))) score += 8;
      return { row, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.score > 0 ? scored[0].row : null;
}

function entityRowMatchesRegion(row, region, chemistry) {
  const text = [
    region?.name,
    chemistry?.regionChemistry?.map((item) => item.regionName).join(" "),
    chemistry?.effects?.map((item) => item.outcome || item.name).join(" "),
    chemistry?.resourceRegionMap?.map((item) => item.resourceName).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    text.includes(normalize(row.entityName)) ||
    text.includes(normalize(row.entityBand)) ||
    text.includes(normalize(row.encounterRole)) ||
    text.includes(normalize(row.compatibilityTag))
  );
}

function relicRowMatchesRegion(row, region, chemistry) {
  const text = [
    region?.name,
    chemistry?.effects?.map((item) => item.outcome || item.name).join(" "),
    chemistry?.resourceRegionMap?.map((item) => item.whatItTeaches).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    text.includes(normalize(row.relicName)) ||
    text.includes(normalize(row.relicFamily))
  );
}

function deriveGrowthProgressRatio(nextGrowthMatrix, currencies, totals) {
  if (!nextGrowthMatrix) return 1;

  const checks = [
    ratio(currencies.mass, nextGrowthMatrix.requiredMass),
    ratio(currencies.structure, nextGrowthMatrix.requiredStructure),
    ratio(currencies.resonance, nextGrowthMatrix.requiredResonance),
    ratio(currencies.memory, nextGrowthMatrix.requiredMemory),
    ratio(currencies.pressure, nextGrowthMatrix.requiredPressure),
    ratio(currencies.bloom, nextGrowthMatrix.requiredBloom),
    ratio(totals.abilitySuccesses, nextGrowthMatrix.requiredAbilitySuccesses),
    ratio(
      totals.absorbedEntities + totals.absorbedNutrients,
      nextGrowthMatrix.requiredAbsorptions
    ),
    ratio(totals.recipesCompleted, nextGrowthMatrix.requiredRecipesCompleted),
    ratio(totals.rivalSurvivals, nextGrowthMatrix.requiredRivalSurvivals),
    ratio(totals.bossDefeats, nextGrowthMatrix.requiredBossDefeats)
  ].filter((v) => v != null);

  if (!checks.length) return 0;
  return clamp(average(checks), 0, 1);
}

function getDominantCurrencies(currencies) {
  return Object.entries(currencies || {})
    .sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
    .slice(0, 3)
    .map(([key]) => key);
}

function deriveCoreVisualGrowthModel({
  progression,
  progressionSummary,
  activeScaleModel,
  nextScaleModel,
  nextGrowthMatrix
}) {
  const currencies = progression?.currencies || {};
  const keys = ["mass", "structure", "resonance", "memory", "pressure", "bloom"];

  const required = {
    mass: nextGrowthMatrix?.requiredMass,
    structure: nextGrowthMatrix?.requiredStructure,
    resonance: nextGrowthMatrix?.requiredResonance,
    memory: nextGrowthMatrix?.requiredMemory,
    pressure: nextGrowthMatrix?.requiredPressure,
    bloom: nextGrowthMatrix?.requiredBloom
  };

  const maxCurrency = Math.max(
    1,
    ...keys.map((key) => Math.abs(Number(currencies[key] || 0)))
  );

  const channels = keys.reduce((out, key) => {
    const value = Math.max(0, Number(currencies[key] || 0));
    const requirement = Number(required[key] || 0);
    const requirementRatio = requirement > 0 ? value / requirement : value / maxCurrency;
    out[key] = clamp(requirementRatio, 0, 1);
    return out;
  }, {});

  const dominantCurrencies = getDominantCurrencies(currencies);
  const dominantCurrency = dominantCurrencies[0] || "balanced";
  const progressRatio = clamp(Number(progression?.growthProgressRatio || 0), 0, 1);

  return {
    dominantCurrency,
    dominantCurrencies,
    progressRatio,
    progressPercent:
      progressionSummary?.progressPercent != null
        ? progressionSummary.progressPercent
        : Math.round(progressRatio * 100),
    scaleLabel:
      activeScaleModel?.scaleLabel ||
      progressionSummary?.scaleLabel ||
      activeScaleModel?.growthStateName ||
      "",
    nextScaleLabel:
      nextScaleModel?.scaleLabel ||
      progressionSummary?.nextScaleLabel ||
      nextScaleModel?.growthStateName ||
      "",
    channels,
    rawCurrencies: { ...currencies }
  };
}

function ratio(current, required) {
  const req = Number(required || 0);
  if (!req) return null;
  return clamp(Number(current || 0) / req, 0, 1);
}

function average(values) {
  if (!values?.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function deriveCoreMood(growth, path, chemistry) {
  const text = [
    growth?.stateName,
    growth?.behavioralShift,
    growth?.chemistryBias,
    growth?.shadowRisk,
    path?.pathName,
    path?.chemistryBias,
    path?.worldLogic,
    chemistry?.regionChemistry?.map((item) => item.localEffect).join(" "),
    chemistry?.effects?.map((item) => item.name || item.outcome).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    text.includes("grave") ||
    text.includes("memory") ||
    text.includes("witness") ||
    text.includes("collapse")
  ) {
    return "grave";
  }

  if (
    text.includes("signal") ||
    text.includes("reson") ||
    text.includes("conductor") ||
    text.includes("octave")
  ) {
    return "signal";
  }

  if (
    text.includes("bloom") ||
    text.includes("mender") ||
    text.includes("seed") ||
    text.includes("host") ||
    text.includes("nursery")
  ) {
    return "bloom";
  }

  if (
    text.includes("breaker") ||
    text.includes("rupture") ||
    text.includes("pressure") ||
    text.includes("predation")
  ) {
    return "pressure";
  }

  return "neutral";
}

function deriveTraversalBias(growth, path, chemistry) {
  const text = [
    growth?.abilityBias,
    growth?.chemistryBias,
    path?.chemistryBias,
    path?.favoredVerbs?.join(" "),
    chemistry?.regionChemistry?.map((item) => item.pathLean).join(" "),
    chemistry?.recipes?.map((item) => item.pathLean).join(" "),
    chemistry?.recipes?.map((item) => item.verbs?.join(" ")).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    text.includes("signal") ||
    text.includes("tune") ||
    text.includes("bind") ||
    text.includes("precision")
  ) {
    return "precision";
  }

  if (
    text.includes("seed") ||
    text.includes("mend") ||
    text.includes("grow") ||
    text.includes("bloom")
  ) {
    return "growth";
  }

  if (
    text.includes("rupture") ||
    text.includes("break") ||
    text.includes("leech") ||
    text.includes("aggressive")
  ) {
    return "aggressive";
  }

  return "balanced";
}

function derivePressureBias(growth, path, chemistry, bosses, rivals) {
  const text = [
    growth?.shadowRisk,
    path?.shadowRisk,
    chemistry?.regionChemistry?.map((item) => item.riskSignature).join(" "),
    chemistry?.effects?.map((item) => item.outcome || item.name).join(" "),
    bosses?.map((item) => item.chemistryPressure).join(" "),
    rivals?.map((item) => item.escalationPattern).join(" "),
    rivals?.map((item) => item.systemUsedAgainstPlayer).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    text.includes("grave") ||
    text.includes("collapse") ||
    text.includes("memory") ||
    text.includes("ash")
  ) {
    return "heavy";
  }

  if (
    text.includes("signal") ||
    text.includes("timing") ||
    text.includes("resonance") ||
    text.includes("responsive")
  ) {
    return "responsive";
  }

  if (
    text.includes("rupture") ||
    text.includes("predation") ||
    text.includes("pressure") ||
    text.includes("volatile")
  ) {
    return "volatile";
  }

  return "stable";
}

function deriveActiveFailureStates(chemistry, bosses, rivals) {
  const riskText = [
    chemistry?.effects?.map((item) => item.name || item.outcome).join(" "),
    chemistry?.regionChemistry?.map((item) => item.riskSignature).join(" "),
    bosses?.map((item) => item.chemistryPressure).join(" "),
    rivals?.map((item) => item.systemUsedAgainstPlayer).join(" "),
    rivals?.map((item) => item.escalationPattern).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (chemistry?.chemistryFailureStates || []).filter((item) => {
    const text = [
      item.failureState,
      item.primaryCause,
      item.worldLayerAffected,
      item.immediateEffect,
      item.longerConsequence,
      item.playerLesson,
      Array.isArray(item.commonMaterialsInvolved)
        ? item.commonMaterialsInvolved.join(" ")
        : item.commonMaterialsInvolved
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (!text) return false;
    if (riskText.includes(text)) return true;

    return text
      .split(/\s+/)
      .some((word) => word.length > 5 && riskText.includes(word));
  });
}

function deriveActiveProgressionBand(chemistry, growth) {
  const stageBand = String(growth?.stageBand || "").toLowerCase();

  const matched = (chemistry?.chemistryProgression || []).find((item) => {
    const band = String(item.band || item.bandName || "").toLowerCase();
    return (
      band &&
      (band === stageBand ||
        band.includes(stageBand) ||
        stageBand.includes(band))
    );
  });

  return matched?.bandName || matched?.band || growth?.stageBand || "";
}

function deriveGameplayModifiers({
  chemistry,
  derivedCoreMood,
  derivedTraversalBias,
  derivedPressureBias,
  activeFailureStates,
  growth,
  path,
  activeRegionBosses,
  activeRivalEncounters
}) {
  const modifiers = {
    moveMultiplier: 1,
    pulseMultiplier: 1,
    drag: 0,
    volatility: 0,
    stability: 0,
    exposure: 0
  };

  const text = [
    derivedCoreMood,
    derivedTraversalBias,
    derivedPressureBias,
    growth?.chemistryBias,
    growth?.shadowRisk,
    path?.chemistryBias,
    path?.shadowRisk,
    chemistry?.regionChemistry?.map((item) => item.localEffect).join(" "),
    chemistry?.regionChemistry?.map((item) => item.playerEffect).join(" "),
    chemistry?.effects?.map((item) => item.outcome || item.name).join(" "),
    chemistry?.nutrients?.map((item) => item.riskSignature).join(" "),
    activeFailureStates?.map((item) => item.failureState).join(" "),
    activeFailureStates?.map((item) => item.immediateEffect).join(" "),
    activeRegionBosses?.map((item) => item.chemistryPressure).join(" "),
    activeRivalEncounters?.map((item) => item.systemUsedAgainstPlayer).join(" ")
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (text.includes("grave") || text.includes("memory") || text.includes("ash")) {
    modifiers.moveMultiplier -= 0.08;
    modifiers.drag += 0.12;
    modifiers.stability += 0.08;
  }

  if (text.includes("signal") || text.includes("reson") || text.includes("octave")) {
    modifiers.moveMultiplier += 0.06;
    modifiers.pulseMultiplier += 0.12;
    modifiers.volatility += 0.04;
  }

  if (text.includes("bloom") || text.includes("host") || text.includes("nursery")) {
    modifiers.moveMultiplier -= 0.02;
    modifiers.pulseMultiplier += 0.06;
    modifiers.stability += 0.12;
  }

  if (text.includes("pressure") || text.includes("rupture") || text.includes("predation")) {
    modifiers.moveMultiplier += 0.08;
    modifiers.pulseMultiplier += 0.05;
    modifiers.volatility += 0.16;
    modifiers.exposure += 0.08;
  }

  if (text.includes("collapse")) {
    modifiers.drag += 0.1;
    modifiers.exposure += 0.12;
  }

  if (text.includes("overgrowth")) {
    modifiers.drag += 0.08;
    modifiers.stability += 0.04;
  }

  if (text.includes("misgermination")) {
    modifiers.volatility += 0.1;
    modifiers.exposure += 0.08;
  }

  if (text.includes("precision")) {
    modifiers.moveMultiplier += 0.03;
    modifiers.pulseMultiplier += 0.04;
  }

  if (text.includes("growth")) {
    modifiers.stability += 0.06;
  }

  if (text.includes("aggressive")) {
    modifiers.moveMultiplier += 0.05;
    modifiers.volatility += 0.08;
  }

  modifiers.moveMultiplier = clamp(modifiers.moveMultiplier, 0.72, 1.28);
  modifiers.pulseMultiplier = clamp(modifiers.pulseMultiplier, 0.72, 1.35);
  modifiers.drag = clamp(modifiers.drag, 0, 0.35);
  modifiers.volatility = clamp(modifiers.volatility, 0, 0.4);
  modifiers.stability = clamp(modifiers.stability, 0, 0.4);
  modifiers.exposure = clamp(modifiers.exposure, 0, 0.4);

  return modifiers;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function deepMerge(target, source) {
  const out = { ...target };
  for (const key of Object.keys(source || {})) {
    const sv = source[key];
    const tv = target[key];
    if (isPlainObject(sv) && isPlainObject(tv)) out[key] = deepMerge(tv, sv);
    else out[key] = sv;
  }
  return out;
}

function isPlainObject(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}