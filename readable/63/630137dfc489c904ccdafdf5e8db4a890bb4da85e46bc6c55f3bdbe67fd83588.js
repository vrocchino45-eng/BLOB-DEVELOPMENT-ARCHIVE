export class SandboxState {
  constructor(data) {
    this.data = data;
    this.listeners = [];

    const world = data.world || {};
    const firstAct = data.acts?.[0] || null;
    const firstRegion = data.regions?.[0] || null;
    const firstChamber = data.chambers?.[0] || null;
    const firstCore = data.cores?.[0] || null;
    const firstControl = data.controls?.[0] || null;
    const firstOrbiter = data.orbiters?.[0] || null;

    this.state = {
      workspace: {
        builderCollapsed: false,
        hudCollapsed: false,
        activeTab: "world",
        activeSubtabs: {
          world: "selection",
          core: "identity",
          orbiters: "lines",
          controls: "keyboard",
          camera: "mode",
          region: "identity",
          chamber: "selection",
          chemistry: "nutrients",
          ecology: "entities",
          runtime: "live_state",
          validation: "missing_links"
        },
        builderScrollTop: 0
      },

      scene: {
  selectedActId: "ACT-01",
  selectedRegionId: "surface_wake",
  selectedChamberId: "surface_wake_chamber"
},

      core: {
        coreId: firstCore?.coreId || "seed_core",
        growthStateId: data.coreGrowth?.[0]?.growthStateId || "seed",
        equippedAbilityIds: [],
        chemistryBiasIds: [],
        orbiterSlotCount: Number(firstCore?.orbiterSlots ?? 1),
        shellProfile: "soft_shell",
        pulseProfile: "standard_pulse",
        movementProfile: "glide",
        visualProfile: "default_core",
        runtimeScale: Number(firstCore?.runtimeScale ?? 1),
        runtimeSpeed: Number(firstCore?.runtimeSpeed ?? 1),
        runtimeGlow: Number(firstCore?.runtimeGlow ?? 1)
      },

      orbiters: {
        activeOrbiterIds: firstOrbiter?.orbiterId ? [firstOrbiter.orbiterId] : [],
        formationMode: "escort",
        doctrineBias: "balanced",
        supportMode: "guide",
        visibility: true,
        bondStates: {}
      },

      controls: {
        activeProfileId: firstControl?.controlProfileId || "default_keyboard",
        keyboard: {
  moveUp: "KeyW",
  moveDown: "KeyS",
  moveLeft: "KeyA",
  moveRight: "KeyD",
  pulse: "KeyQ",
  interact: "KeyE",
  boost: "ShiftLeft",
  cameraToggle: "KeyC",
  cameraReset: "KeyR"
},
        mouse: {
          invertY: false,
          sensitivity: 1
        },
        gamepad: {
          enabled: true,
          layout: "xbox",
          moveStick: "left_stick",
          lookStick: "right_stick",
          pulseButton: "B",
          interactButton: "A",
          boostButton: "RT",
          deadzone: 0.18
        },
        accessibility: {
          holdToPulse: false,
          reduceMotion: false
        }
      },

      camera: {
        behavior: "dynamic",
        mode: "world_manual",
        manualYaw: 0.8,
        manualPitch: 0.58,
        manualLookX: 0,
        manualLookY: 0,
        manualLookZ: 0,
        worldZoom: 72,
        zoom: 1,
        lensPreset: "standard_35",
        aspectRatioPreset: "16:9",
        showFrameGuide: true,
        showSafeFrame: true,
        showLetterbox: false,
        targetLock: "player",
        cinematic: {
          enabled: false,
          profile: "exploration",
          transitionSpeed: 0.08,
          leadAmount: 0.12,
          shoulderBias: 0,
          railMode: false
        }
      },

      region: {
        regionId: firstRegion?.regionId || "",
        chemistryProfileId: "",
        ecologyOverrides: {},
        lightingProfile: "default_region",
        traversalProfile: "default_traversal",
        objectiveProfile: "",
        runtimeRadius: Number(firstRegion?.runtimeRadius ?? 72),
        runtimeWidth: Number(firstRegion?.runtimeWidth ?? 144),
        runtimeDepth: Number(firstRegion?.runtimeDepth ?? 144),
        perimeterStyle: firstRegion?.perimeterStyle || "ring"
      },

      chamber: {
        chamberId: firstChamber?.chamberId || "",
        layoutProfile: "default_layout",
        localRules: {},
        spawnOverrides: {},
        hazardProfile: "default_hazard",
        exitProfile: "default_exit",
        runtimeLayoutStyle: firstChamber?.runtimeLayoutStyle || "open",
        spawnOffsetX: Number(firstChamber?.spawnOffsetX ?? 0),
        spawnOffsetZ: Number(firstChamber?.spawnOffsetZ ?? 0)
      },

      chemistry: {
        selectedNutrientIds: [],
        selectedVerbIds: [],
        selectedRecipeIds: [],
        selectedAffinityIds: [],
        selectedEffectIds: [],
        activeFieldIds: [],
        overrides: {}
      },

      runtime: {
        player: {
          x: Number(world.playerSpawn?.x ?? 0),
          y: Number(world.playerSpawn?.y ?? 1.5),
          z: Number(world.playerSpawn?.z ?? 8)
        },
        pulseState: "idle",
        activeRecipeEffects: [],
        activeChemistryFields: [],
        activeOrbiterEffects: [],
        diagnostics: []
      }
    };

    this.ensureSelectionDefaults();
  }

  subscribe(fn) {
    this.listeners.push(fn);
  }

  emit() {
    this.ensureSelectionDefaults();
    this.listeners.forEach((fn) => fn(this.state));
  }

  get() {
    return this.state;
  }

  getActiveAct() {
    return this.data.index.actsById[this.state.scene.selectedActId] || null;
  }

  getActiveRegion() {
    return this.data.index.regionsById[this.state.scene.selectedRegionId] || null;
  }

  getActiveChamber() {
    return this.data.index.chambersById[this.state.scene.selectedChamberId] || null;
  }

  getActiveSceneSlot() {
    return (
      (this.state.scene.sceneSlots || []).find(
        (slot) => slot.slotId === this.state.scene.activeSceneSlotId
      ) ||
      this.state.scene.sceneSlots?.[0] ||
      null
    );
  }

  getRegionsForActiveAct() {
    return this.data.regions.filter(
      (r) => r.actId === this.state.scene.selectedActId
    );
  }

  getChambersForActiveRegion() {
    return this.data.chambers.filter(
      (c) => c.regionId === this.state.scene.selectedRegionId
    );
  }

  getResolvedCoreProfile() {
    return this.data.index.coresById[this.state.core.coreId] || null;
  }

  getResolvedOrbiterProfiles() {
    const ids = this.state.orbiters.activeOrbiterIds || [];
    const byId = this.data.index.orbitersById || {};
    return ids.map((id) => byId[id]).filter(Boolean);
  }

  getRegionChemistryBreakdown() {
    const region = this.getActiveRegion();
    const act = this.getActiveAct();
    const chemistry = this.data.chemistry || {
      nutrients: [],
      recipes: [],
      affinities: [],
      effects: [],
      verbs: [],
      regionChemistry: []
    };

    const match = (item) =>
      item?.regionId === region?.regionId ||
      item?.firstRegion === region?.name ||
      item?.regionName === region?.name ||
      item?.firstAct === act?.actId ||
      item?.act === act?.name;

    return {
      nutrients: (chemistry.nutrients || []).filter(match),
      recipes: (chemistry.recipes || []).filter(match),
      affinities: (chemistry.affinities || []).filter(match),
      effects: (chemistry.effects || []).filter((item) => {
        if (!item?.firstAct && !item?.firstRegion && !item?.regionName && !item?.regionId) {
          return true;
        }
        return match(item);
      }),
      verbs: chemistry.verbs || [],
      regionChemistry: (chemistry.regionChemistry || []).filter(match)
    };
  }

  getResolvedPulseAbility() {
    const abilityId = this.state.core.equippedAbilityIds?.[0];
    const resolved =
      this.data.index.playerAbilitiesById?.[abilityId] ||
      this.data.index.abilitiesById?.[abilityId] ||
      null;

    return (
      resolved || {
        abilityId: "standard_pulse",
        radius: 1,
        speed: 1,
        colorFamily: "cyan",
        interactionMode: "standard"
      }
    );
  }

  ensureSelectionDefaults() {
    const act = this.getActiveAct() || this.data.acts?.[0] || null;
    if (act && this.state.scene.selectedActId !== act.actId) {
      this.state.scene.selectedActId = act.actId;
    }

    const actRegions = this.getRegionsForActiveAct();
    if (!actRegions.some((r) => r.regionId === this.state.scene.selectedRegionId)) {
      this.state.scene.selectedRegionId =
        actRegions[0]?.regionId || this.data.regions?.[0]?.regionId || "";
    }

    const regionChambers = this.getChambersForActiveRegion();
    if (
      !regionChambers.some(
        (c) => c.chamberId === this.state.scene.selectedChamberId
      )
    ) {
      const activeRegion = this.getActiveRegion();
      this.state.scene.selectedChamberId =
        activeRegion?.defaultChamberId ||
        regionChambers[0]?.chamberId ||
        this.data.chambers?.[0]?.chamberId ||
        "";
    }

    this.state.region.regionId = this.state.scene.selectedRegionId;
    this.state.region.chemistryProfileId =
      this.getActiveRegion()?.chemistryProfileId || this.state.region.chemistryProfileId || "";
    this.state.chamber.chamberId = this.state.scene.selectedChamberId;

    const activeCore = this.getResolvedCoreProfile();
    this.state.core.orbiterSlotCount = Number(activeCore?.orbiterSlots ?? this.state.core.orbiterSlotCount ?? 1);

    const slot = this.getActiveSceneSlot();
    if (slot) {
      slot.actId = this.state.scene.selectedActId;
      slot.regionId = this.state.scene.selectedRegionId;
      slot.chamberId = this.state.scene.selectedChamberId;

      if (this.state.scene.sandboxViewMode === "single") {
        (this.state.scene.sceneSlots || []).forEach((sceneSlot) => {
          sceneSlot.enabled =
            sceneSlot.slotId === this.state.scene.activeSceneSlotId;
        });
      }
    }
  }

  setBuilderCollapsed(v) {
    this.state.workspace.builderCollapsed = !!v;
    this.emit();
  }

  setHudCollapsed(v) {
    this.state.workspace.hudCollapsed = !!v;
    this.emit();
  }

  setActiveBuilderTab(v) {
    this.state.workspace.activeTab = v;
    this.emit();
  }

  setActiveBuilderSubtab(tab, subtab) {
    this.state.workspace.activeSubtabs[tab] = subtab;
    this.emit();
  }

  setBuilderScrollTop(v) {
    this.state.workspace.builderScrollTop = Math.max(0, Number(v) || 0);
  }

  setSelectedAct(v) {
    this.state.scene.selectedActId = v;
    const actRegions = this.data.regions.filter((r) => r.actId === v);
    if (actRegions.length) {
      this.state.scene.selectedRegionId = actRegions[0].regionId;
    }
    this.ensureSelectionDefaults();
    this.emit();
  }

  setSelectedRegion(v) {
    this.state.scene.selectedRegionId = v;
    const regionChambers = this.data.chambers.filter((c) => c.regionId === v);
    if (regionChambers.length) {
      this.state.scene.selectedChamberId = regionChambers[0].chamberId;
    }
    this.ensureSelectionDefaults();
    this.emit();
  }

  setSelectedChamber(v) {
    this.state.scene.selectedChamberId = v;
    this.ensureSelectionDefaults();
    this.emit();
  }

  setSandboxViewMode(v) {
    this.state.scene.sandboxViewMode = v || "single";
    this.ensureSelectionDefaults();
    this.emit();
  }

  setActiveSceneSlot(v) {
    this.state.scene.activeSceneSlotId = v;
    const slot = this.getActiveSceneSlot();
    if (slot) {
      this.state.scene.selectedActId = slot.actId || this.state.scene.selectedActId;
      this.state.scene.selectedRegionId =
        slot.regionId || this.state.scene.selectedRegionId;
      this.state.scene.selectedChamberId =
        slot.chamberId || this.state.scene.selectedChamberId;
    }
    this.ensureSelectionDefaults();
    this.emit();
  }

  updateSceneSlot(slotId, patch) {
    const slot = (this.state.scene.sceneSlots || []).find(
      (s) => s.slotId === slotId
    );
    if (!slot) return;
    Object.assign(slot, patch || {});
    this.ensureSelectionDefaults();
    this.emit();
  }

  setCameraConfig(key, value) {
    this.state.camera[key] = value;
    this.emit();
  }

  setCameraSection(section, key, value) {
    if (!this.state.camera[section] || typeof this.state.camera[section] !== "object") {
      this.state.camera[section] = {};
    }
    this.state.camera[section][key] = value;
    this.emit();
  }

  setCoreConfig(key, value) {
    this.state.core[key] = value;
    this.emit();
  }

  setOrbiterConfig(key, value) {
    this.state.orbiters[key] = value;
    this.emit();
  }

  setControlsConfig(section, key, value) {
    if (key == null) {
      this.state.controls[section] = value;
      this.emit();
      return;
    }
    if (!this.state.controls[section] || typeof this.state.controls[section] !== "object") {
      this.state.controls[section] = {};
    }
    this.state.controls[section][key] = value;
    this.emit();
  }

  setControlsValue(key, value) {
    this.state.controls[key] = value;
    this.emit();
  }

  setRegionConfig(key, value) {
    this.state.region[key] = value;
    this.emit();
  }

  setChamberConfig(key, value) {
    this.state.chamber[key] = value;
    this.emit();
  }

  setChemistryConfig(key, value) {
    this.state.chemistry[key] = value;
    this.emit();
  }

  setRuntimeFlag(key, value) {
    this.state.runtime[key] = value;
    this.emit();
  }
}
