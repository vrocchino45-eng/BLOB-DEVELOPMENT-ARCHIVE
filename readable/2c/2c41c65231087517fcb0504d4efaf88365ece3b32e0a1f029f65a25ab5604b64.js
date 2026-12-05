export class SandboxState {
  constructor(data) {
    this.data = data;

    this.listeners = new Set();

    this.state = {
      workspace: {
        activeTab: "world",
        activeSubtabs: {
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
        },
        builderCollapsed: false,
        hudCollapsed: false,
        builderScrollTop: 0
      },

      scene: {
        selectedActId: "ACT-01",
        selectedRegionId: "surface_wake",
        selectedChamberId: "surface_wake_chamber",
        sandboxViewMode: "single",
        activeSceneSlotId: "slot_a",
        sceneSlots: [
          {
            slotId: "slot_a",
            label: "Primary",
            actId: "ACT-01",
            regionId: "surface_wake",
            chamberId: "surface_wake_chamber"
          },
          {
            slotId: "slot_b",
            label: "Compare",
            actId: "ACT-01",
            regionId: "surface_wake",
            chamberId: "wake_lattice_chamber"
          }
        ]
      },

      core: {
        coreId: "seed_core",
        movementProfile: "glide",
        runtimeSpeed: 1,
        pulseProfile: "standard_pulse",
        equippedAbilityIds: []
      },

      orbiters: {
        activeOrbiterIds: ["guide"],
        bondFormation: "escort",
        supportMode: "guide",
        visible: true
      },

      controls: {
        keyboard: {},
        gamepad: {}
      },

      camera: {
        mode: "World Manual",
        showFrameGuide: false,
        showSafeFrame: false,
        showLetterbox: false,
        aspectRatioPreset: "16:9"
      },

      region: {},

      chamber: {},

      chemistry: {
        selectedNutrientIds: [],
        selectedRecipeIds: [],
        selectedEffectIds: [],
        selectedAffinityIds: [],
        effectMood: "neutral"
      },

      runtime: {
        pulseState: "idle",
        pulseProgress: 0,
        activeChemistryFields: ["neutral"],
        player: { x: 0, y: 1, z: 0 }
      }
    };

    this.ensureSelectionDefaults();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.listeners.forEach((fn) => {
      try {
        fn(this.state);
      } catch (_) {}
    });
  }

  get() {
    return this.state;
  }

  patch(partial) {
    this.state = deepMerge(this.state, partial);
    this.ensureSelectionDefaults();
    this.emit();
  }

  ensureSelectionDefaults() {
    const acts = this.data.acts || [];
    const regions = this.data.regions || [];
    const chambers = this.data.chambers || [];

    if (!acts.length) return;

    if (!this.data.index?.actsById?.[this.state.scene.selectedActId]) {
      this.state.scene.selectedActId = acts[0]?.actId || "";
    }

    const actRegions = regions.filter(
      (r) => r.actId === this.state.scene.selectedActId
    );

    if (!this.data.index?.regionsById?.[this.state.scene.selectedRegionId]) {
      this.state.scene.selectedRegionId = actRegions[0]?.regionId || regions[0]?.regionId || "";
    }

    const activeRegionId = this.state.scene.selectedRegionId;
    const regionChambers = chambers.filter((c) => c.regionId === activeRegionId);

    const chamberValid = regionChambers.some(
      (c) => c.chamberId === this.state.scene.selectedChamberId
    );

    if (!chamberValid) {
      this.state.scene.selectedChamberId = regionChambers[0]?.chamberId || "";
    }

    const activeSlot = this.getActiveSceneSlot();
    if (activeSlot) {
      activeSlot.actId = this.state.scene.selectedActId;
      activeSlot.regionId = this.state.scene.selectedRegionId;
      activeSlot.chamberId = this.state.scene.selectedChamberId;
    }
  }

  getActiveSceneSlot() {
    return (this.state.scene.sceneSlots || []).find(
      (slot) => slot.slotId === this.state.scene.activeSceneSlotId
    ) || null;
  }

  getActiveAct() {
    return this.data.index?.actsById?.[this.state.scene.selectedActId] || null;
  }

  getActiveRegion() {
    return this.data.index?.regionsById?.[this.state.scene.selectedRegionId] || null;
  }

  getActiveChamber() {
    const selectedId = this.state.scene.selectedChamberId;
    const chambers = this.data.chambers || [];

    let chamber = chambers.find((c) => c.chamberId === selectedId);
    if (chamber) return chamber;

    const region = this.getActiveRegion();
    chamber = chambers.find((c) => c.regionId === region?.regionId);
    if (chamber) {
      this.state.scene.selectedChamberId = chamber.chamberId;
      return chamber;
    }

    return null;
  }

  getChambersForActiveRegion() {
    const region = this.getActiveRegion();
    return (this.data.chambers || []).filter(
      (c) => c.regionId === region?.regionId
    );
  }

  getResolvedCoreProfile() {
    return this.data.index?.coresById?.[this.state.core.coreId] || null;
  }

  getResolvedOrbiterProfiles() {
    const ids = this.state.orbiters.activeOrbiterIds || [];
    const byId = this.data.index?.orbitersById || {};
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
        if (
          !item?.firstAct &&
          !item?.firstRegion &&
          !item?.regionName &&
          !item?.regionId
        ) {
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
      this.data.index?.playerAbilitiesById?.[abilityId] ||
      this.data.index?.abilitiesById?.[abilityId] ||
      null;

    return (
      resolved || {
        abilityId: "standard_pulse",
        name: "Standard Pulse"
      }
    );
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
    const actRegions = (this.data.regions || []).filter((r) => r.actId === v);
    if (actRegions.length) {
      this.state.scene.selectedRegionId = actRegions[0].regionId;
    }
    this.ensureSelectionDefaults();
    this.emit();
  }

  setSelectedRegion(v) {
    this.state.scene.selectedRegionId = v;
    const regionChambers = (this.data.chambers || []).filter((c) => c.regionId === v);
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
      this.state.scene.selectedRegionId = slot.regionId || this.state.scene.selectedRegionId;
      this.state.scene.selectedChamberId = slot.chamberId || this.state.scene.selectedChamberId;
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

function deepMerge(target, source) {
  const out = { ...target };

  Object.keys(source || {}).forEach((key) => {
    const sourceValue = source[key];
    const targetValue = target[key];

    if (isPlainObject(sourceValue) && isPlainObject(targetValue)) {
      out[key] = deepMerge(targetValue, sourceValue);
      return;
    }

    out[key] = sourceValue;
  });

  return out;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}