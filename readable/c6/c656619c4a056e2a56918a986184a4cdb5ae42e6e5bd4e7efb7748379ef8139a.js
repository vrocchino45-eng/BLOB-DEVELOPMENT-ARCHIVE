export class SandboxState {
  constructor(data) {
    this.data = data;
    this.listeners = [];

    const firstPreset = data.presets[0];
    const baseWorld = structuredClone(data.world);

    this.state = {
      selectedQuadrantId: "Q1",
      selectedActId: data.world?.activeActId ?? data.acts?.[0]?.actId ?? "act_1",
      selectedRegionId: data.world?.activeRegionId ?? data.regions?.[0]?.regionId ?? null,
      selectedChamberId: data.world?.activeChamberId ?? data.chambers?.[0]?.chamberId ?? null,
      activePresetId: firstPreset?.presetId ?? null,
      activeCustomPresetId: null,

      ui: {
        builderCollapsed: false,
        hudCollapsed: false,
        activeBuilderTab: "world",
        activeSubtabs: {
          preset: "library",
          world: "preview",
          region: "selection",
          chamber: "profile",
          core: "profile",
          abilities: "pulse",
          entities: "spawn",
          controls: "profile",
          camera: "profile",
          orbiters: "slots"
        },
        builderScrollTop: 0
      },

      world: mergeWorldWithPreset(baseWorld, firstPreset),

      player: {
        x: data.world.playerSpawn?.x ?? 0,
        z: data.world.playerSpawn?.z ?? 0,
        y: 1.5,
        pulseTime: 0,
        coreId: firstPreset?.coreId ?? data.cores[0]?.coreId ?? null,
        controlProfileId:
          firstPreset?.controlProfileId ?? data.controls[0]?.controlProfileId ?? null
      },

      coreOverrides: {
        size: null,
        stability: null,
        resonance: null
      },

      abilityState: {
        activeAbilityId: "ability_pulse",
        pulse: {
          radius: 1,
          speed: 1,
          colorFamily: "cyan",
          interactionMode: "standard"
        }
      },

      cameraState: {
  behavior: "dynamic",
  mode: "third_person",
  distance: 16,
  height: 9,
  orbitYaw: 0.6,
  orbitPitch: 0.45,
  followSmoothing: 0.12,
  manualX: 0,
  manualY: 18,
  manualZ: 28,
  manualLookX: 0,
  manualLookY: 0,
  manualLookZ: 0,
  manualYaw: 0.75,
  manualPitch: 0.55,
  zoom: 1,
  worldZoom: 42,
  cinematicPreset: "drift_observe",
  aspectRatioPreset: "16:9",
  lensPreset: "standard_35",
  showFrameGuide: true,
  showSafeFrame: true,
  showLetterbox: false,
  targetLock: "player",
  activeShotPresetId: "shot_default",
  shotPresets: [
    {
      shotPresetId: "shot_default",
      name: "Default Shot",
      behavior: "dynamic",
      mode: "third_person",
      distance: 16,
      height: 9,
      orbitYaw: 0.6,
      orbitPitch: 0.45,
      followSmoothing: 0.12,
      manualX: 0,
      manualY: 18,
      manualZ: 28,
      manualLookX: 0,
      manualLookY: 0,
      manualLookZ: 0,
      manualYaw: 0.75,
      manualPitch: 0.55,
      zoom: 1,
      worldZoom: 42,
      cinematicPreset: "drift_observe",
      aspectRatioPreset: "16:9",
      lensPreset: "standard_35",
      showFrameGuide: true,
      showSafeFrame: true,
      showLetterbox: false,
      targetLock: "player"
    }
  ]
},


      orbiterIds: [],

      preview: {
        mode: "all",
        visibleQuadrantIds: ["Q1", "Q2", "Q3", "Q4"],
        focusQuadrantId: "Q1",
        showRegionCenters: true,
        showRegionContours: true,
        showEntities: true,
        showOrbiters: true,
        showSpawnMarker: true
      },

      customPresets: loadCustomPresets()
    };

    this.ensureWorldDefaults();
    this.ensureActRegionDefaults();
    this.ensureOrbiterDefaults();
    this.ensurePreviewDefaults();
  }

  subscribe(fn) {
    this.listeners.push(fn);
  }

  emit() {
    this.ensureWorldDefaults();
    this.ensureActRegionDefaults();
    this.ensureOrbiterDefaults();
    this.ensurePreviewDefaults();
    this.listeners.forEach((fn) => fn(this.state));
  }

  get() {
    return this.state;
  }

  getActiveAct() {
    return this.data.index?.actsById?.[this.state.selectedActId] || null;
  }

  getActiveRegion() {
    return this.data.index?.regionsById?.[this.state.selectedRegionId] || null;
  }

  getActiveChamber() {
    return this.data.index?.chambersById?.[this.state.selectedChamberId] || null;
  }

  getRegionsForActiveAct() {
    const act = this.getActiveAct();
    if (!act) return [];
    return (act.regionIds || []).map((id) => this.data.index?.regionsById?.[id]).filter(Boolean);
  }

  getChambersForActiveRegion() {
    const region = this.getActiveRegion();
    if (!region) return [];
    return (this.data.chambers || []).filter((ch) => ch.regionId === region.regionId);
  }

  ensureWorldDefaults() {
    this.state.world.blendSoftness ??= 1;

    this.state.world.playerSpawn ??= {
      x: this.state.player.x ?? 0,
      z: this.state.player.z ?? 0
    };

    this.state.world.quadrants = (this.state.world.quadrants || []).map((quad) => {
      const defaultMaterialId = quad.materialId ?? "material_q1_soft";
      const portCount = clampInt(quad.layerConfig?.portCount ?? 3, 0, 12);
      const existingAssignments = Array.isArray(quad.layerConfig?.portAssignments)
        ? quad.layerConfig.portAssignments
        : [];
      const portAssignments = Array.from({ length: 12 }, (_, index) => {
        return existingAssignments[index] ?? "empty";
      });

      return {
        entityDensity: 1,
        visualIntensity: 1,
        layerConfig: {
          shellCount: 3,
          outerMaterialId: defaultMaterialId,
          midMaterialId: defaultMaterialId,
          coreMaterialId: defaultMaterialId,
          cutawayEnabled: false,
          cutawayRatio: 0.22,
          cutawayDirectionDeg: 35,
          explodeEnabled: false,
          explodeAmount: 0.2,
          outerThickness: 0.12,
          midThickness: 0.1,
          coreThickness: 0.08,
          outerNoise: 0.12,
          midNoise: 0.08,
          coreNoise: 0.04,
          outerGlow: 0.22,
          midGlow: 0.28,
          coreGlow: 0.5,
          portCount,
          portSize: 0.12,
          portAssignments,
          ...(quad.layerConfig || {})
        },
        ...quad,
        layerConfig: {
          shellCount: 3,
          outerMaterialId: defaultMaterialId,
          midMaterialId: defaultMaterialId,
          coreMaterialId: defaultMaterialId,
          cutawayEnabled: false,
          cutawayRatio: 0.22,
          cutawayDirectionDeg: 35,
          explodeEnabled: false,
          explodeAmount: 0.2,
          outerThickness: 0.12,
          midThickness: 0.1,
          coreThickness: 0.08,
          outerNoise: 0.12,
          midNoise: 0.08,
          coreNoise: 0.04,
          outerGlow: 0.22,
          midGlow: 0.28,
          coreGlow: 0.5,
          portCount,
          portSize: 0.12,
          portAssignments,
          ...(quad.layerConfig || {})
        }
      };
    });

    this.state.abilityState ??= {};
    this.state.abilityState.activeAbilityId ??= "ability_pulse";
    this.state.abilityState.pulse ??= {
      radius: 1,
      speed: 1,
      colorFamily: "cyan",
      interactionMode: "standard"
    };

    this.state.cameraState ??= {
  behavior: "dynamic",
  mode: "third_person",
  distance: 16,
  height: 9,
  orbitYaw: 0.6,
  orbitPitch: 0.45,
  followSmoothing: 0.12,
  manualX: 0,
  manualY: 18,
  manualZ: 28,
  manualLookX: 0,
  manualLookY: 0,
  manualLookZ: 0,
  manualYaw: 0.75,
  manualPitch: 0.55,
  zoom: 1,
  worldZoom: 42,
  cinematicPreset: "drift_observe",
  aspectRatioPreset: "16:9",
  lensPreset: "standard_35",
  showFrameGuide: true,
  showSafeFrame: true,
  showLetterbox: false,
  targetLock: "player",
  activeShotPresetId: "shot_default",
  shotPresets: [
    {
      shotPresetId: "shot_default",
      name: "Default Shot",
      behavior: "dynamic",
      mode: "third_person",
      distance: 16,
      height: 9,
      orbitYaw: 0.6,
      orbitPitch: 0.45,
      followSmoothing: 0.12,
      manualX: 0,
      manualY: 18,
      manualZ: 28,
      manualLookX: 0,
      manualLookY: 0,
      manualLookZ: 0,
      manualYaw: 0.75,
      manualPitch: 0.55,
      zoom: 1,
      worldZoom: 42,
      cinematicPreset: "drift_observe",
      aspectRatioPreset: "16:9",
      lensPreset: "standard_35",
      showFrameGuide: true,
      showSafeFrame: true,
      showLetterbox: false,
      targetLock: "player"
    }
  ]
};
  }

  ensureActRegionDefaults() {
    const acts = this.data.acts || [];
    const regions = this.data.regions || [];
    const chambers = this.data.chambers || [];

    if (!this.state.selectedActId || !this.data.index?.actsById?.[this.state.selectedActId]) {
      this.state.selectedActId = this.state.world.activeActId || acts[0]?.actId || null;
    }

    let activeRegion = this.getActiveRegion();
    if (!this.state.selectedRegionId || !activeRegion) {
      const firstRegionId = this.getActiveAct()?.regionIds?.[0] || regions[0]?.regionId || null;
      this.state.selectedRegionId = firstRegionId;
      activeRegion = this.getActiveRegion();
    }

    if (activeRegion?.actId && activeRegion.actId !== this.state.selectedActId) {
      this.state.selectedActId = activeRegion.actId;
    }

    if (!this.state.selectedChamberId || !this.data.index?.chambersById?.[this.state.selectedChamberId]) {
      this.state.selectedChamberId = activeRegion?.defaultChamberId || chambers.find((c)=>c.regionId===activeRegion?.regionId)?.chamberId || null;
    }

    if (activeRegion?.runtimeQuadrantId) {
      this.state.selectedQuadrantId = activeRegion.runtimeQuadrantId;
      this.state.preview.focusQuadrantId = activeRegion.runtimeQuadrantId;
    }

    this.state.world.activeActId = this.state.selectedActId;
    this.state.world.activeRegionId = this.state.selectedRegionId;
    this.state.world.activeChamberId = this.state.selectedChamberId;
  }

  ensureOrbiterDefaults() {
    this.state.orbiterIds ??= [];
    const core = this.getResolvedCoreProfile();
    const maxSlots = Math.max(0, Number(core?.orbiterSlots ?? 0));
    this.state.orbiterIds = this.state.orbiterIds.slice(0, maxSlots);

    while (this.state.orbiterIds.length < maxSlots) {
      this.state.orbiterIds.push("");
    }
  }

  ensurePreviewDefaults() {
    this.state.preview ??= {};
    this.state.preview.mode ??= "all";
    this.state.preview.visibleQuadrantIds ??= ["Q1", "Q2", "Q3", "Q4"];
    this.state.preview.focusQuadrantId ??= this.state.selectedQuadrantId ?? "Q1";
    this.state.preview.showRegionCenters ??= true;
    this.state.preview.showRegionContours ??= true;
    this.state.preview.showEntities ??= true;
    this.state.preview.showOrbiters ??= true;
    this.state.preview.showSpawnMarker ??= true;
  }

  getResolvedCoreProfile() {
    const core = this.data.index.coresById[this.state.player.coreId];
    if (!core) return null;

    return {
      ...core,
      size: this.state.coreOverrides.size ?? core.size,
      stability: this.state.coreOverrides.stability ?? core.stability,
      resonance: this.state.coreOverrides.resonance ?? core.resonance
    };
  }

  getResolvedOrbiterProfiles() {
    this.ensureOrbiterDefaults();
    return this.state.orbiterIds
      .map((id) => this.data.index.orbitersById[id] || null)
      .filter(Boolean);
  }

  getResolvedPulseAbility() {
    const ability =
      this.data.abilities?.find((a) => a.abilityId === this.state.abilityState.activeAbilityId) ||
      null;

    return {
      abilityId: ability?.abilityId ?? "ability_pulse",
      name: ability?.name ?? "Pulse",
      radius: this.state.abilityState.pulse.radius ?? 1,
      speed: this.state.abilityState.pulse.speed ?? 1,
      colorFamily: this.state.abilityState.pulse.colorFamily ?? "cyan",
      interactionMode: this.state.abilityState.pulse.interactionMode ?? "standard"
    };
  }

  setBuilderCollapsed(value) {
    this.state.ui.builderCollapsed = !!value;
    this.emit();
  }

  setHudCollapsed(value) {
    this.state.ui.hudCollapsed = !!value;
    this.emit();
  }

  setActiveBuilderTab(tab) {
    this.state.ui.activeBuilderTab = tab;
    this.emit();
  }

  setActiveBuilderSubtab(tab, subtab) {
    this.state.ui.activeSubtabs[tab] = subtab;
    this.emit();
  }

  setBuilderScrollTop(value) {
    this.state.ui.builderScrollTop = Math.max(0, Number(value) || 0);
  }

  setPreviewMode(mode) {
    this.state.preview.mode = mode;

    if (mode === "focus") {
      this.state.preview.visibleQuadrantIds = [this.state.preview.focusQuadrantId];
    }

    if (mode === "all") {
      this.state.preview.visibleQuadrantIds = this.state.world.quadrants.map((q) => q.id);
    }

    this.emit();
  }

  setPreviewFocusQuadrant(id) {
    this.state.preview.focusQuadrantId = id;
    if (this.state.preview.mode === "focus") {
      this.state.preview.visibleQuadrantIds = [id];
    }
    this.emit();
  }

  togglePreviewQuadrant(id) {
    const set = new Set(this.state.preview.visibleQuadrantIds || []);
    if (set.has(id)) set.delete(id);
    else set.add(id);

    this.state.preview.visibleQuadrantIds = [...set];
    this.state.preview.mode = "custom";
    this.emit();
  }

  setPreviewFlag(key, value) {
    if (!(key in this.state.preview)) return;
    this.state.preview[key] = value;
    this.emit();
  }

  setSelectedAct(actId) {
    this.state.selectedActId = actId;
    const regionId = this.data.index?.actsById?.[actId]?.regionIds?.[0] || null;
    if (regionId) this.setSelectedRegion(regionId);
    this.emit();
  }

  setSelectedRegion(regionId) {
    const region = this.data.index?.regionsById?.[regionId];
    if (!region) return;
    this.state.selectedRegionId = regionId;
    this.state.selectedActId = region.actId || this.state.selectedActId;
    this.state.selectedChamberId = region.defaultChamberId || this.state.selectedChamberId;
    if (region.runtimeQuadrantId) {
      this.state.selectedQuadrantId = region.runtimeQuadrantId;
      this.state.preview.focusQuadrantId = region.runtimeQuadrantId;
      const quad = this.state.world.quadrants.find((q)=>q.id===region.runtimeQuadrantId);
      if (quad) {
        quad.regionId = region.regionId;
        quad.chamberId = region.defaultChamberId || quad.chamberId;
      }
    }
    this.emit();
  }

  setSelectedChamber(chamberId) {
    const chamber = this.data.index?.chambersById?.[chamberId];
    if (!chamber) return;
    this.state.selectedChamberId = chamberId;
    if (chamber.regionId) this.state.selectedRegionId = chamber.regionId;
    const region = this.getActiveRegion();
    if (region?.runtimeQuadrantId) {
      const quad = this.state.world.quadrants.find((q)=>q.id===region.runtimeQuadrantId);
      if (quad) quad.chamberId = chamberId;
    }
    this.emit();
  }

  setSelectedQuadrant(id) {
    this.state.selectedQuadrantId = id;
    this.state.preview.focusQuadrantId = id;
    this.emit();
  }

  updateSelectedQuadrant(patch) {
    const quad = this.state.world.quadrants.find(
      (q) => q.id === this.state.selectedQuadrantId
    );
    if (!quad) return;

    if (patch.center) {
      quad.center = {
        ...quad.center,
        ...patch.center
      };
    }

    if (patch.layerConfig) {
      quad.layerConfig = {
        ...(quad.layerConfig || {}),
        ...patch.layerConfig
      };
    }

    const nextPatch = { ...patch };
    delete nextPatch.center;
    delete nextPatch.layerConfig;

    Object.assign(quad, nextPatch);
    this.emit();
  }

  setSelectedQuadrantPortAssignment(portIndex, role) {
    const quad = this.state.world.quadrants.find(
      (q) => q.id === this.state.selectedQuadrantId
    );
    if (!quad) return;

    quad.layerConfig ??= {};
    quad.layerConfig.portAssignments ??= Array.from({ length: 12 }, () => "empty");
    quad.layerConfig.portAssignments[portIndex] = role || "empty";
    this.emit();
  }

  setBlendSoftness(value) {
    this.state.world.blendSoftness = value;
    this.emit();
  }

  setPlayerSpawn(x, z) {
    this.state.world.playerSpawn = { x, z };
    this.emit();
  }

  snapCurrentPlayerToSpawn() {
    this.state.world.playerSpawn = {
      x: this.state.player.x,
      z: this.state.player.z
    };
    this.emit();
  }

  respawnPlayerAtSpawn() {
    this.state.player.x = this.state.world.playerSpawn?.x ?? 0;
    this.state.player.z = this.state.world.playerSpawn?.z ?? 0;
    this.emit();
  }

  setCoreId(coreId) {
    this.state.player.coreId = coreId;
    this.state.coreOverrides = {
      size: null,
      stability: null,
      resonance: null
    };
    this.ensureOrbiterDefaults();
    this.emit();
  }

  setCoreOverride(key, value) {
    if (!["size", "stability", "resonance"].includes(key)) return;
    this.state.coreOverrides[key] = value;
    this.emit();
  }

  setControlProfileId(controlProfileId) {
    this.state.player.controlProfileId = controlProfileId;
    this.emit();
  }

  setAbilityId(abilityId) {
    this.state.abilityState.activeAbilityId = abilityId;
    this.emit();
  }

  setPulseConfig(key, value) {
    this.state.abilityState.pulse[key] = value;
    this.emit();
  }

  setCameraConfig(key, value) {
  this.state.cameraState[key] = value;
  this.emit();
}

saveCameraShotPreset(name = "") {
  const cam = this.state.cameraState;
  const preset = {
    shotPresetId: createId("shot"),
    name: (name || "").trim() || `Shot ${cam.shotPresets.length + 1}`,
    behavior: cam.behavior,
    mode: cam.mode,
    distance: cam.distance,
    height: cam.height,
    orbitYaw: cam.orbitYaw,
    orbitPitch: cam.orbitPitch,
    followSmoothing: cam.followSmoothing,
    manualX: cam.manualX,
    manualY: cam.manualY,
    manualZ: cam.manualZ,
    manualLookX: cam.manualLookX,
    manualLookY: cam.manualLookY,
    manualLookZ: cam.manualLookZ,
    manualYaw: cam.manualYaw,
    manualPitch: cam.manualPitch,
    zoom: cam.zoom,
    worldZoom: cam.worldZoom,
    cinematicPreset: cam.cinematicPreset,
    aspectRatioPreset: cam.aspectRatioPreset,
    lensPreset: cam.lensPreset,
    showFrameGuide: cam.showFrameGuide,
    showSafeFrame: cam.showSafeFrame,
    showLetterbox: cam.showLetterbox,
    targetLock: cam.targetLock
  };

  cam.shotPresets.push(preset);
  cam.activeShotPresetId = preset.shotPresetId;
  this.emit();
}

loadCameraShotPreset(shotPresetId) {
  const cam = this.state.cameraState;
  const preset = (cam.shotPresets || []).find((p) => p.shotPresetId === shotPresetId);
  if (!preset) return;

  Object.assign(cam, {
    behavior: preset.behavior,
    mode: preset.mode,
    distance: preset.distance,
    height: preset.height,
    orbitYaw: preset.orbitYaw,
    orbitPitch: preset.orbitPitch,
    followSmoothing: preset.followSmoothing,
    manualX: preset.manualX,
    manualY: preset.manualY,
    manualZ: preset.manualZ,
    manualLookX: preset.manualLookX,
    manualLookY: preset.manualLookY,
    manualLookZ: preset.manualLookZ,
    manualYaw: preset.manualYaw,
    manualPitch: preset.manualPitch,
    zoom: preset.zoom,
    worldZoom: preset.worldZoom,
    cinematicPreset: preset.cinematicPreset,
    aspectRatioPreset: preset.aspectRatioPreset,
    lensPreset: preset.lensPreset,
    showFrameGuide: preset.showFrameGuide,
    showSafeFrame: preset.showSafeFrame,
    showLetterbox: preset.showLetterbox,
    targetLock: preset.targetLock,
    activeShotPresetId: preset.shotPresetId
  });

  this.emit();
}

  setOrbiterAt(slotIndex, orbiterId) {
    this.ensureOrbiterDefaults();
    if (slotIndex < 0 || slotIndex >= this.state.orbiterIds.length) return;
    this.state.orbiterIds[slotIndex] = orbiterId || "";
    this.emit();
  }

  clearOrbiters() {
    this.ensureOrbiterDefaults();
    this.state.orbiterIds = this.state.orbiterIds.map(() => "");
    this.emit();
  }

  loadPreset(presetId) {
    const preset = this.data.index.presetsById[presetId];
    if (!preset) return;

    this.state.activePresetId = presetId;
    this.state.activeCustomPresetId = null;
    this.state.world = mergeWorldWithPreset(structuredClone(this.data.world), preset);
    this.state.player.coreId = preset.coreId ?? this.state.player.coreId;
    this.state.player.controlProfileId =
      preset.controlProfileId ?? this.state.player.controlProfileId;
    this.state.player.x = this.state.world.playerSpawn?.x ?? 0;
    this.state.player.z = this.state.world.playerSpawn?.z ?? 0;
    this.state.coreOverrides = {
      size: null,
      stability: null,
      resonance: null
    };
    this.state.abilityState = {
      activeAbilityId: "ability_pulse",
      pulse: {
        radius: 1,
        speed: 1,
        colorFamily: "cyan",
        interactionMode: "standard"
      }
    };
    this.state.orbiterIds = [];

    this.ensureWorldDefaults();
    this.ensureActRegionDefaults();
    this.ensureOrbiterDefaults();
    this.ensurePreviewDefaults();
    this.emit();
  }

  savePresetToLocal() {
    const payload = {
      savedAt: new Date().toISOString(),
      world: this.state.world,
      player: {
        coreId: this.state.player.coreId,
        controlProfileId: this.state.player.controlProfileId
      },
      coreOverrides: this.state.coreOverrides,
      abilityState: this.state.abilityState,
      cameraState: this.state.cameraState,
      orbiterIds: this.state.orbiterIds,
      preview: this.state.preview
    };

    localStorage.setItem(
      "BLOB_SANDBOX_V1_OPENWORLD_SAVE",
      JSON.stringify(payload)
    );
  }

  loadPresetFromLocal() {
    const raw = localStorage.getItem("BLOB_SANDBOX_V1_OPENWORLD_SAVE");
    if (!raw) return false;

    const payload = JSON.parse(raw);
    this.state.world = payload.world;
    this.state.player.coreId = payload.player.coreId;
    this.state.player.controlProfileId = payload.player.controlProfileId;
    this.state.player.x = this.state.world.playerSpawn?.x ?? 0;
    this.state.player.z = this.state.world.playerSpawn?.z ?? 0;
    this.state.coreOverrides = payload.coreOverrides || {
      size: null,
      stability: null,
      resonance: null
    };
    this.state.abilityState = payload.abilityState || {
      activeAbilityId: "ability_pulse",
      pulse: {
        radius: 1,
        speed: 1,
        colorFamily: "cyan",
        interactionMode: "standard"
      }
    };
    this.state.cameraState = payload.cameraState || {
  behavior: "dynamic",
  mode: "third_person",
  distance: 16,
  height: 9,
  orbitYaw: 0.6,
  orbitPitch: 0.45,
  followSmoothing: 0.12,
  manualX: 0,
  manualY: 18,
  manualZ: 28,
  manualLookX: 0,
  manualLookY: 0,
  manualLookZ: 0,
  zoom: 1,
  worldZoom: 42,
  cinematicPreset: "drift_observe",
  aspectRatioPreset: "16:9",
lensPreset: "standard_35",
showFrameGuide: true,
showSafeFrame: true
};
    this.state.orbiterIds = payload.orbiterIds || [];
    this.state.preview = payload.preview || this.state.preview;
    this.state.activeCustomPresetId = null;

    this.ensureWorldDefaults();
    this.ensureActRegionDefaults();
    this.ensureOrbiterDefaults();
    this.ensurePreviewDefaults();
    this.emit();
    return true;
  }

  getCustomPresets() {
    return this.state.customPresets || [];
  }

  saveCustomPreset(name) {
    const safeName = (name || "").trim() || `Custom Preset ${this.getCustomPresets().length + 1}`;
    const customPreset = {
      customPresetId: createId("custom_preset"),
      name: safeName,
      savedAt: new Date().toISOString(),
      world: structuredClone(this.state.world),
      player: {
        coreId: this.state.player.coreId,
        controlProfileId: this.state.player.controlProfileId
      },
      coreOverrides: structuredClone(this.state.coreOverrides),
      abilityState: structuredClone(this.state.abilityState),
      cameraState: structuredClone(this.state.cameraState),
      orbiterIds: structuredClone(this.state.orbiterIds),
      preview: structuredClone(this.state.preview)
    };

    this.state.customPresets.push(customPreset);
    this.state.activeCustomPresetId = customPreset.customPresetId;
    persistCustomPresets(this.state.customPresets);
    this.emit();
    return customPreset;
  }

  duplicateActivePreset(name) {
    const source = this.getActivePresetSnapshot();
    if (!source) return null;

    const customPreset = {
      customPresetId: createId("custom_preset"),
      name: (name || "").trim() || `${source.name || "Preset"} Copy`,
      savedAt: new Date().toISOString(),
      world: structuredClone(source.world),
      player: structuredClone(source.player),
      coreOverrides: structuredClone(
        source.coreOverrides || {
          size: null,
          stability: null,
          resonance: null
        }
      ),
      abilityState: structuredClone(source.abilityState || {}),
      cameraState: structuredClone(source.cameraState || {}),
      orbiterIds: structuredClone(source.orbiterIds || []),
      preview: structuredClone(source.preview || {})
    };

    this.state.customPresets.push(customPreset);
    this.state.activeCustomPresetId = customPreset.customPresetId;
    persistCustomPresets(this.state.customPresets);
    this.emit();
    return customPreset;
  }

  renameCustomPreset(customPresetId, nextName) {
    const preset = this.state.customPresets.find(
      (p) => p.customPresetId === customPresetId
    );
    if (!preset) return false;

    preset.name = (nextName || "").trim() || preset.name;
    persistCustomPresets(this.state.customPresets);
    this.emit();
    return true;
  }

  loadCustomPreset(customPresetId) {
    const preset = this.state.customPresets.find(
      (p) => p.customPresetId === customPresetId
    );
    if (!preset) return false;

    this.state.activePresetId = null;
    this.state.activeCustomPresetId = customPresetId;
    this.state.world = structuredClone(preset.world);
    this.state.player.coreId = preset.player.coreId;
    this.state.player.controlProfileId = preset.player.controlProfileId;
    this.state.player.x = this.state.world.playerSpawn?.x ?? 0;
    this.state.player.z = this.state.world.playerSpawn?.z ?? 0;
    this.state.coreOverrides = structuredClone(
      preset.coreOverrides || {
        size: null,
        stability: null,
        resonance: null
      }
    );
    this.state.abilityState = structuredClone(
      preset.abilityState || {
        activeAbilityId: "ability_pulse",
        pulse: {
          radius: 1,
          speed: 1,
          colorFamily: "cyan",
          interactionMode: "standard"
        }
      }
    );
    this.state.cameraState = structuredClone(
  preset.cameraState || {
    behavior: "dynamic",
    mode: "third_person",
    distance: 16,
    height: 9,
    orbitYaw: 0.6,
    orbitPitch: 0.45,
    followSmoothing: 0.12,
    manualX: 0,
    manualY: 18,
    manualZ: 28,
    manualLookX: 0,
    manualLookY: 0,
    manualLookZ: 0,
    zoom: 1,
    worldZoom: 42,
    cinematicPreset: "drift_observe",
    aspectRatioPreset: "16:9",
lensPreset: "standard_35",
showFrameGuide: true,
showSafeFrame: true
  }
);
    this.state.orbiterIds = structuredClone(preset.orbiterIds || []);
    this.state.preview = structuredClone(preset.preview || this.state.preview);

    this.ensureWorldDefaults();
    this.ensureActRegionDefaults();
    this.ensureOrbiterDefaults();
    this.ensurePreviewDefaults();
    this.emit();
    return true;
  }

  getActivePresetSnapshot() {
    if (this.state.activeCustomPresetId) {
      const custom = this.state.customPresets.find(
        (p) => p.customPresetId === this.state.activeCustomPresetId
      );
      if (custom) {
        return {
          name: custom.name,
          world: structuredClone(custom.world),
          player: structuredClone(custom.player),
          coreOverrides: structuredClone(custom.coreOverrides),
          abilityState: structuredClone(custom.abilityState),
          cameraState: structuredClone(custom.cameraState),
          orbiterIds: structuredClone(custom.orbiterIds || []),
          preview: structuredClone(custom.preview || {})
        };
      }
    }

    const preset = this.data.index.presetsById[this.state.activePresetId];
    if (preset) {
      return {
        name: preset.name,
        world: structuredClone(this.state.world),
        player: {
          coreId: this.state.player.coreId,
          controlProfileId: this.state.player.controlProfileId
        },
        coreOverrides: structuredClone(this.state.coreOverrides),
        abilityState: structuredClone(this.state.abilityState),
        cameraState: structuredClone(this.state.cameraState),
        orbiterIds: structuredClone(this.state.orbiterIds || []),
        preview: structuredClone(this.state.preview)
      };
    }

    return {
      name: "Current Sandbox",
      world: structuredClone(this.state.world),
      player: {
        coreId: this.state.player.coreId,
        controlProfileId: this.state.player.controlProfileId
      },
      coreOverrides: structuredClone(this.state.coreOverrides),
      abilityState: structuredClone(this.state.abilityState),
      cameraState: structuredClone(this.state.cameraState),
      orbiterIds: structuredClone(this.state.orbiterIds || []),
      preview: structuredClone(this.state.preview)
    };
  }
}

function mergeWorldWithPreset(world, preset) {
  if (!preset) return world;

  const quadrantMap = Object.fromEntries(
    (preset.quadrantOverrides || []).map((q) => [q.id, q])
  );

  world.quadrants = world.quadrants.map((quad) => ({
    ...quad,
    ...(quadrantMap[quad.id] || {})
  }));

  return world;
}

function clampInt(v, min, max) {
  return Math.min(max, Math.max(min, Math.round(Number(v) || min)));
}

function loadCustomPresets() {
  try {
    const raw = localStorage.getItem("BLOB_SANDBOX_V1_OPENWORLD_CUSTOM_PRESETS");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistCustomPresets(presets) {
  localStorage.setItem(
    "BLOB_SANDBOX_V1_OPENWORLD_CUSTOM_PRESETS",
    JSON.stringify(presets)
  );
}

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}