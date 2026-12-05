import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';
import { CameraSystem } from './systems/CameraSystem.js';
import { InputSystem } from './systems/InputSystem.js';
import { GamepadInputSystem } from './systems/GamepadInputSystem.js';
import { RegionStageSystem } from './systems/RegionStageSystem.js';
import { PlayerCoreSystem } from './systems/PlayerCoreSystem.js';
import { OrbiterSystem } from './systems/OrbiterSystem.js';
import { ChemistrySystem } from './systems/ChemistrySystem.js';
import { NutrientSystem } from './systems/NutrientSystem.js';
import { CoreVisualGrowthSystem } from './systems/CoreVisualGrowthSystem.js';
import { RecipeSystem } from './systems/RecipeSystem.js';
import { EcologySystem } from './systems/EcologySystem.js';
import { LightingBlendSystem } from './systems/LightingBlendSystem.js';
import { ThresholdSystem } from './systems/ThresholdSystem.js';

export class SandboxWorld {
  constructor(mountEl, state) {
    this.mountEl = mountEl;
    this.state = state;
    this.scene = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.ambientLight = null;
    this.directionalLight = null;

    this.runtimeMarkers = {
      regionBossMarkers: [],
      rivalMarkers: []
    };

    this.lastAbilityField = '';
    this.lastAppliedRegionId = '';
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07111f);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      this.mountEl.clientWidth || window.innerWidth,
      this.mountEl.clientHeight || window.innerHeight
    );

    this.mountEl.innerHTML = '';
    this.mountEl.appendChild(this.renderer.domElement);

    this.ambientLight = new THREE.AmbientLight(0x8aa0c0, 1.15);
    this.scene.add(this.ambientLight);

    this.directionalLight = new THREE.DirectionalLight(0xc7d7ff, 1.1);
    this.directionalLight.position.set(18, 34, 12);
    this.scene.add(this.directionalLight);

    this.cameraSystem = new CameraSystem(this.mountEl, this.state);
    this.regionStageSystem = new RegionStageSystem(this.scene, this.state);
    this.playerSystem = new PlayerCoreSystem(this.state, this.scene);
    this.inputSystem = new InputSystem(
      this.mountEl,
      this.state,
      this.playerSystem,
      this.cameraSystem
    );
    this.gamepadInputSystem = new GamepadInputSystem(
      this.mountEl,
      this.state,
      this.playerSystem,
      this.cameraSystem
    );
    this.orbiterSystem = new OrbiterSystem(
      this.scene,
      this.state,
      this.playerSystem
    );
    this.chemistrySystem = new ChemistrySystem(
      this.scene,
      this.state,
      this.playerSystem,
      this.orbiterSystem
    );
    this.nutrientSystem = new NutrientSystem(this.scene, this.state);
    this.coreVisualGrowthSystem = new CoreVisualGrowthSystem(
      this.scene,
      this.state,
      this.playerSystem
    );
    this.recipeSystem = new RecipeSystem(
      this.state,
      this.scene,
      this.playerSystem
    );
    this.ecologySystem = new EcologySystem(this.scene, this.state);
    this.thresholdSystem = new ThresholdSystem(this.scene, this.state);
    this.lightingBlendSystem = new LightingBlendSystem(this.scene, this.state);

    this.initRuntimeMarkers();
    this.applyState();

    window.addEventListener('resize', () => this.onResize());
    this.animate();
  }

  applyState() {
    const activeRegionId = this.state.getActiveRegion?.()?.regionId || '';
    const regionChanged = !!this.lastAppliedRegionId && activeRegionId !== this.lastAppliedRegionId;

    this.regionStageSystem.applyProfiles();
    this.playerSystem.applyCoreProfile();

    if (regionChanged) {
      this.playerSystem.setPosition(0, 1.1, 8);
      this.state.setRuntimeFlag?.('activeChemistryFields', ['neutral'], { emit: false });
      this.state.setRuntimeFlag?.('abilityReaction', null, { emit: false });
      this.state.setRuntimeFlag?.('activeAbilityStates', {}, { emit: false });
    }

    this.orbiterSystem.applyProfiles();
    this.chemistrySystem.applyProfiles();
    this.nutrientSystem.applyProfiles();
    this.coreVisualGrowthSystem.applyProfiles();
    this.recipeSystem.applyProfiles();
    this.ecologySystem.applyProfiles();
    this.thresholdSystem.applyProfiles();
    this.lightingBlendSystem.applyProfiles();

    this.lastAppliedRegionId = activeRegionId;
    this.applyRuntimeWorldState();
  }

  onResize() {
    this.renderer.setSize(
      this.mountEl.clientWidth || window.innerWidth,
      this.mountEl.clientHeight || window.innerHeight
    );
    this.cameraSystem.onResize(
      this.mountEl.clientWidth || window.innerWidth,
      this.mountEl.clientHeight || window.innerHeight
    );
  }

  animate = () => {
    const dt = Math.min(this.clock.getDelta(), 0.033);
    const elapsed = this.clock.elapsedTime;

    this.inputSystem.update();
    this.gamepadInputSystem.update();

    const playerPos = this.playerSystem.update(dt);
    const pulseState = this.playerSystem.updatePulse(dt);
    const abilityEvent = this.playerSystem.consumeAbilityEvent?.() || null;

    this.regionStageSystem.update(dt, elapsed, playerPos);
    this.orbiterSystem.update(dt, elapsed, playerPos);
    this.chemistrySystem.update(dt, elapsed, playerPos, pulseState);
    this.nutrientSystem.update(dt, elapsed, playerPos);
    this.coreVisualGrowthSystem.update(dt, elapsed, playerPos, pulseState);
    this.recipeSystem.update(dt, elapsed, playerPos, pulseState, abilityEvent);
    this.ecologySystem.update(dt, elapsed, playerPos);
    this.thresholdSystem.update(dt, elapsed, playerPos);
    this.lightingBlendSystem.update(dt, elapsed, { playerPos, pulseState });

    this.commitRuntimeEvents({ abilityEvent });
    this.updateFieldFromAbilityEvent(abilityEvent);
    this.updateRuntimeMarkers(dt, elapsed, playerPos, pulseState);
    this.cameraSystem.update(playerPos);

    this.writeRuntimeFrame(playerPos, pulseState);

    this.renderer.render(this.scene, this.cameraSystem.camera);
    requestAnimationFrame(this.animate);
  };

  writeRuntimeFrame(playerPos, pulseState) {
  const runtime = this.state.get().runtime || {};
  runtime.player.x = playerPos.x;
  runtime.player.y = playerPos.y;
  runtime.player.z = playerPos.z;
  runtime.pulseState = pulseState.active ? pulseState.mode : 'idle';

  this.state.shell?.updateHud?.();
}

  commitRuntimeEvents({ abilityEvent }) {
    if (abilityEvent?.kind) {
      this.commitAbilityEvent(abilityEvent);
    }

    const nutrientEvents = this.nutrientSystem.consumeEvents?.() || [];
    nutrientEvents.forEach((event) => {
      this.commitNutrientEvent(event);
    });

    const ecologyEvents = this.ecologySystem.consumeEvents?.() || [];
    ecologyEvents.forEach((event) => {
      this.commitEcologyEvent(event);
    });
  }

  commitAbilityEvent(abilityEvent) {
    const kind = this.norm(abilityEvent.kind);
    if (!kind) return;

    const abilities = this.state.getResolvedPlayerAbilities?.() || [];
    const matchedAbility =
      abilities.find((item) => {
        const text = [
          item?.abilityId,
          item?.abilityName,
          item?.primaryPath,
          ...(item?.verbs || [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return text.includes(kind);
      }) || null;

    if (matchedAbility?.abilityId) {
      this.state.recordAbilitySuccess?.(matchedAbility.abilityId, 1);
    }
  }

  commitNutrientEvent(event) {
    if (!event?.type || event.type !== 'nutrient_absorbed') return;

    const interactionProfile = this.state.resolveInteractionProfileForEvent?.({
      kind: 'nutrient',
      nutrientId: event.nutrientId || '',
      nutrientName: event.nutrientName || '',
      nutrientFamily: event.nutrientFamily || '',
      gameplayFunction: event.gameplayFunction || '',
      ecologyRelation: event.ecologyRelation || '',
      pathLean: event.pathLean || '',
      firstRegion: event.firstRegion || '',
      source: event.source || ''
    });

    this.state.recordAbsorption?.(
      'nutrient',
      interactionProfile?.interactionValueProfileId || event.nutrientId || '',
      1,
      {
        ...event,
        interactionProfile
      }
    );
  }

  commitEcologyEvent(event) {
    if (!event?.type) return;

    if (event.type === 'entity_absorbed') {
      const interactionProfile = this.state.resolveInteractionProfileForEvent?.({
        kind: 'entity',
        entityId: event.entityId || '',
        entityName: event.entityName || '',
        entityBand: event.entityBand || '',
        encounterRole: event.encounterRole || '',
        rowId: event.rowId || '',
        source: event.source || ''
      });

      this.state.recordAbsorption?.(
        'entity',
        interactionProfile?.interactionValueProfileId || event.rowId || '',
        1,
        {
          ...event,
          interactionProfile
        }
      );
    }
  }

  updateFieldFromAbilityEvent(abilityEvent) {
    if (!abilityEvent?.kind) return;

    const kind = this.norm(abilityEvent.kind);
    let nextField = '';

    if (kind === 'pulse') nextField = 'signal';
    else if (kind === 'blade') nextField = 'pressure';
    else if (kind === 'vacuum') nextField = 'gather';
    else if (kind === 'shield') nextField = 'structure';

    if (!nextField || nextField === this.lastAbilityField) return;

    this.lastAbilityField = nextField;
    this.state.setRuntimeFlag?.('activeChemistryFields', [nextField], {
      emit: false
    });
  }

  initRuntimeMarkers() {
    // Intentionally minimal now.
    // Ground rings and ambient aura removed so the scene reads cleaner.
  }

  applyRuntimeWorldState() {
    const bossRows = this.getRegionBossRows();
    const rivalRows = this.getRivalRows();

    this.applyBossMarkers(bossRows);
    this.applyRivalMarkers(rivalRows);
  }

  updateRuntimeMarkers(dt, elapsed, playerPos, pulseState) {
    this.runtimeMarkers.regionBossMarkers.forEach((marker, index) => {
      marker.group.rotation.y += dt * (0.18 + index * 0.02);
      marker.group.position.y = 0.08 + Math.sin(elapsed * 1.15 + index) * 0.08;
      marker.body.rotation.x += dt * 0.24;
      marker.body.rotation.z -= dt * 0.18;
      marker.ring.rotation.z += dt * 0.28;
      marker.aura.material.opacity = 0.08 + Math.sin(elapsed * 1.8 + index) * 0.025;
    });

    this.runtimeMarkers.rivalMarkers.forEach((marker, index) => {
      marker.group.rotation.y -= dt * (0.14 + index * 0.02);
      marker.group.position.y = 0.08 + Math.sin(elapsed * 1.7 + index * 0.6) * 0.07;
      marker.body.rotation.y += dt * 0.42;
      marker.ring.rotation.z -= dt * 0.34;
      marker.aura.material.opacity = 0.07 + Math.sin(elapsed * 2.2 + index) * 0.02;
    });
  }

  getChemistryFieldLabel() {
    const active = this.state.get()?.runtime?.activeChemistryFields || [];
    return active[0] || 'neutral';
  }

  getRegionBossRows() {
    const data = this.state.data || {};
    const region = this.state.getActiveRegion?.();
    const act = this.state.getActiveAct?.();
    const rows = data.bossesByRegion || [];

    return rows.filter((item) => {
      const regionName = this.norm(item.regionName);
      const regionId = this.norm(item.regionId);
      const firstRegion = this.norm(item.firstRegion);
      const actValue = this.norm(item.act);

      return (
        regionName === this.norm(region?.name) ||
        regionId === this.norm(region?.regionId) ||
        firstRegion === this.norm(region?.name) ||
        actValue === this.norm(act?.actId)
      );
    });
  }

  getRivalRows() {
    const data = this.state.data || {};
    const region = this.state.getActiveRegion?.();
    const act = this.state.getActiveAct?.();
    const rows = data.rivalCoreEncounters || [];

    return rows.filter((item) => {
      const regionName = this.norm(item.regionName);
      const regionId = this.norm(item.regionId);
      const firstRegion = this.norm(item.firstRegion);
      const actValue = this.norm(item.act);

      return (
        regionName === this.norm(region?.name) ||
        regionId === this.norm(region?.regionId) ||
        firstRegion === this.norm(region?.name) ||
        actValue === this.norm(act?.actId)
      );
    });
  }

  applyBossMarkers(rows) {
    this.runtimeMarkers.regionBossMarkers.forEach((marker) => {
      this.scene.remove(marker.group);
      disposeRuntimeMarker(marker.group);
    });
    this.runtimeMarkers.regionBossMarkers = [];

    rows.slice(0, 5).forEach((row, index) => {
      const marker = createThreatMarker({
        scale: 1 + index * 0.06,
        bodyColor: 0xff7b86,
        emissive: 0x772033,
        auraColor: 0xff5068,
        ringColor: 0xffb2ba
      });

      marker.group.position.set(-6 + index * 3, 0.08, -7.5);
      this.scene.add(marker.group);
      this.runtimeMarkers.regionBossMarkers.push(marker);
    });
  }

  applyRivalMarkers(rows) {
    this.runtimeMarkers.rivalMarkers.forEach((marker) => {
      this.scene.remove(marker.group);
      disposeRuntimeMarker(marker.group);
    });
    this.runtimeMarkers.rivalMarkers = [];

    rows.slice(0, 6).forEach((row, index) => {
      const marker = createThreatMarker({
        scale: 0.72 + index * 0.035,
        bodyColor: 0xffc46e,
        emissive: 0x7d4a10,
        auraColor: 0xffaa44,
        ringColor: 0xffdda0
      });

      marker.group.position.set(-7 + index * 2.4, 0.08, 7.5);
      this.scene.add(marker.group);
      this.runtimeMarkers.rivalMarkers.push(marker);
    });
  }


  norm(value) {
    return String(value || '').trim().toLowerCase();
  }

  getOrbiterCount() {
    return this.orbiterSystem.getCount();
  }

  getEntityCount() {
    return this.ecologySystem.getCount();
  }

  getThresholdCount() {
    return this.thresholdSystem?.getCount?.() || 0;
  }
}


function createThreatMarker({ scale, bodyColor, emissive, auraColor, ringColor }) {
  const group = new THREE.Group();

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.9 * scale, 1.25 * scale, 48),
    new THREE.MeshBasicMaterial({
      color: auraColor,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.04;
  group.add(aura);

  const body = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42 * scale, 1),
    new THREE.MeshStandardMaterial({
      color: bodyColor,
      emissive,
      emissiveIntensity: 0.38,
      metalness: 0.08,
      roughness: 0.48,
      transparent: true,
      opacity: 0.92
    })
  );
  body.position.y = 0.78 * scale;
  group.add(body);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62 * scale, 0.025 * scale, 8, 40),
    new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 0.32
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.78 * scale;
  group.add(ring);

  for (let i = 0; i < 3; i++) {
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018 * scale, 0.035 * scale, 0.9 * scale, 6),
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        emissive,
        emissiveIntensity: 0.18,
        roughness: 0.62,
        transparent: true,
        opacity: 0.68
      })
    );
    root.rotation.z = Math.PI / 2;
    root.rotation.y = (Math.PI * 2 * i) / 3;
    root.position.y = 0.32 * scale;
    root.position.x = Math.cos(root.rotation.y) * 0.38 * scale;
    root.position.z = Math.sin(root.rotation.y) * 0.38 * scale;
    group.add(root);
  }

  return { group, body, ring, aura };
}

function disposeRuntimeMarker(group) {
  group.traverse((child) => {
    if (child.geometry) child.geometry.dispose?.();
    if (child.material) child.material.dispose?.();
  });
}
