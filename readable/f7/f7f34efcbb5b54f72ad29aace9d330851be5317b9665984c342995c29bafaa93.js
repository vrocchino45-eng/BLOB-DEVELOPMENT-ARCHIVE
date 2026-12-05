export class SandboxStateManager {
  constructor() {
    this.state = {
      session: {
        stageId: null,
        stageName: null,
        cameraModeId: null,
        hudMode: "minimal",
        activePresetId: null,
        recommendation: "Choose a quadrant or launch a preset.",
      },

      player: {
        core: {
          state: "stable",
          burden: 0,
          relationLoad: 0,
        },
      },

      sandbox: {
        activeMaterialId: null,
        activeMaterialZone: null,
        activeEntityId: null,
        activeEntityZone: null,
        activeNutrientId: null,
        activeNutrientZone: null,
        spawnedSet: "none",
        spawnMeaning: "No spawn state yet.",
        quadrantTone: "Neutral comparison lane.",
        quadrantIntent: "Use this space to compare systems without canon lock.",
        materialFocus: "none",
        entityFocus: "none",
        nutrientFocus: "none",
        entitySpawnCount: 0,
        timeState: "running",
        presetOutcome: "No preset launched yet.",
        validationChecks: [],
        snapshots: [
          { slotId: "SNAP-1", label: "Snapshot 1", data: null },
          { slotId: "SNAP-2", label: "Snapshot 2", data: null },
          { slotId: "SNAP-3", label: "Snapshot 3", data: null },
        ],
        stateProfile: {
          pressure: "low",
          density: "low",
          contradiction: "low",
          synthesis: "low",
        },
        testMatrix: [
          { label: "Stage readability", status: "not_run" },
          { label: "Material clarity", status: "not_run" },
          { label: "Entity clarity", status: "not_run" },
          { label: "Nutrient clarity", status: "not_run" },
          { label: "HUD usefulness", status: "not_run" },
          { label: "Camera usefulness", status: "not_run" },
          { label: "Preset effect clarity", status: "not_run" },
        ],
      },

      debug: {
        warnings: [],
        lastValidationSummary: null,
        lastDevAction: "none",
      },
    };
  }

  getState() {
    return this.state;
  }

  pushWarning(msg) {
    this.state.debug.warnings.push(msg);
  }

  setRecommendation(text) {
    this.state.session.recommendation = text;
  }

  setDevAction(text) {
    this.state.debug.lastDevAction = text;
  }

  setPresetOutcome(text) {
    this.state.sandbox.presetOutcome = text;
  }

  setValidationChecks(checks) {
    this.state.sandbox.validationChecks = checks;
  }

  setStateProfile(profile) {
    this.state.sandbox.stateProfile = {
      ...this.state.sandbox.stateProfile,
      ...profile,
    };
  }

  setActiveMaterial(materialId) {
    this.state.sandbox.activeMaterialId = materialId;
  }

  setSpawnMeaning(text) {
    this.state.sandbox.spawnMeaning = text;
  }

  setQuadrantRead({ tone, intent }) {
    if (tone) this.state.sandbox.quadrantTone = tone;
    if (intent) this.state.sandbox.quadrantIntent = intent;
  }

  setActiveEntity(entityId) {
    this.state.sandbox.activeEntityId = entityId;
  }

  setActiveEntityZone(zone) {
    this.state.sandbox.activeEntityZone = zone;
  }

  setEntityFocus(entityFamily) {
    this.state.sandbox.entityFocus = entityFamily;
  }

  setEntitySpawnCount(count) {
    this.state.sandbox.entitySpawnCount = count;
  }

  setActiveNutrient(nutrientId) {
    this.state.sandbox.activeNutrientId = nutrientId;
  }

  setNutrientFocus(nutrientFamily) {
    this.state.sandbox.nutrientFocus = nutrientFamily;
  }

  saveSnapshot(slotId) {
    const slot = this.state.sandbox.snapshots.find((s) => s.slotId === slotId);
    if (!slot) return;

    slot.data = {
      session: {
        stageId: this.state.session.stageId,
        cameraModeId: this.state.session.cameraModeId,
        hudMode: this.state.session.hudMode,
        activePresetId: this.state.session.activePresetId,
        recommendation: this.state.session.recommendation,
      },
      player: {
        core: { ...this.state.player.core },
      },
      sandbox: {
        activeMaterialId: this.state.sandbox.activeMaterialId,
        activeMaterialZone: this.state.sandbox.activeMaterialZone,
        activeEntityId: this.state.sandbox.activeEntityId,
        activeEntityZone: this.state.sandbox.activeEntityZone,
        activeNutrientId: this.state.sandbox.activeNutrientId,
        activeNutrientZone: this.state.sandbox.activeNutrientZone,
        spawnedSet: this.state.sandbox.spawnedSet,
        spawnMeaning: this.state.sandbox.spawnMeaning,
        quadrantTone: this.state.sandbox.quadrantTone,
        quadrantIntent: this.state.sandbox.quadrantIntent,
        materialFocus: this.state.sandbox.materialFocus,
        entityFocus: this.state.sandbox.entityFocus,
        nutrientFocus: this.state.sandbox.nutrientFocus,
        entitySpawnCount: this.state.sandbox.entitySpawnCount,
        timeState: this.state.sandbox.timeState,
        presetOutcome: this.state.sandbox.presetOutcome,
        stateProfile: { ...this.state.sandbox.stateProfile },
        testMatrix: this.state.sandbox.testMatrix.map((row) => ({ ...row })),
      },
    };
  }

  loadSnapshot(slotId) {
    const slot = this.state.sandbox.snapshots.find((s) => s.slotId === slotId);
    if (!slot?.data) return null;

    const snap = slot.data;

    this.state.session = {
      ...this.state.session,
      ...snap.session,
    };

    this.state.player = {
      ...this.state.player,
      core: { ...snap.player.core },
    };

    this.state.sandbox = {
      ...this.state.sandbox,
      ...snap.sandbox,
      stateProfile: { ...snap.sandbox.stateProfile },
      testMatrix: snap.sandbox.testMatrix.map((row) => ({ ...row })),
      snapshots: this.state.sandbox.snapshots,
    };

    return slot.data;
  }

  clearSnapshot(slotId) {
    const slot = this.state.sandbox.snapshots.find((s) => s.slotId === slotId);
    if (!slot) return;
    slot.data = null;
  }

  updateTestMatrix(updates = {}) {
    this.state.sandbox.testMatrix = this.state.sandbox.testMatrix.map((row) => {
      if (updates[row.label]) {
        return { ...row, status: updates[row.label] };
      }
      return row;
    });
  }
}