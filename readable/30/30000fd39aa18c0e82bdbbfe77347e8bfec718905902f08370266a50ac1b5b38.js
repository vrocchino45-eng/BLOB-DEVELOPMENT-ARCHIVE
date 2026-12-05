import * as THREE from 'https://unpkg.com/three@0.164.1/build/three.module.js';
import { CameraSystem } from './systems/CameraSystem.js';
import { InputSystem } from './systems/InputSystem.js';
import { GamepadInputSystem } from './systems/GamepadInputSystem.js';
import { RegionStageSystem } from './systems/RegionStageSystem.js';
import { PlayerCoreSystem } from './systems/PlayerCoreSystem.js';
import { OrbiterSystem } from './systems/OrbiterSystem.js';
import { ChemistrySystem } from './systems/ChemistrySystem.js';
import { RecipeSystem } from './systems/RecipeSystem.js';
import { EcologySystem } from './systems/EcologySystem.js';
import { LightingBlendSystem } from './systems/LightingBlendSystem.js';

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
    this.recipeSystem = new RecipeSystem(
      this.state,
      this.scene,
      this.playerSystem
    );
    this.ecologySystem = new EcologySystem(this.scene, this.state);
    this.lightingBlendSystem = new LightingBlendSystem(this.scene, this.state);

    this.initRuntimeMarkers();
    this.applyState();

    window.addEventListener('resize', () => this.onResize());
    this.animate();
  }

  applyState() {
    this.regionStageSystem.applyProfiles();
    this.playerSystem.applyCoreProfile();
    this.orbiterSystem.applyProfiles();
    this.chemistrySystem.applyProfiles();
    this.recipeSystem.applyProfiles();
    this.ecologySystem.applyProfiles();
    this.lightingBlendSystem.applyProfiles();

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
    this.recipeSystem.update(dt, elapsed, playerPos, pulseState, abilityEvent);
    this.ecologySystem.update(dt, elapsed, playerPos);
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

  commitEcologyEvent(event) {
    if (!event?.type) return;

    if (event.type === 'entity_absorbed') {
      this.state.recordAbsorption?.('entity', event.rowId || '', 1);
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
    this.runtimeMarkers.regionBossMarkers.forEach((mesh, index) => {
      mesh.rotation.y += dt * (0.45 + index * 0.03);
      mesh.position.y = 1.35 + Math.sin(elapsed * 1.8 + index) * 0.15;
    });

    this.runtimeMarkers.rivalMarkers.forEach((mesh, index) => {
      mesh.rotation.z += dt * (0.8 + index * 0.05);
      mesh.position.y = 1.0 + Math.sin(elapsed * 2.2 + index * 0.6) * 0.12;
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
    this.runtimeMarkers.regionBossMarkers.forEach((mesh) => {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    this.runtimeMarkers.regionBossMarkers = [];

    rows.slice(0, 5).forEach((row, index) => {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.75 + index * 0.04, 0),
        new THREE.MeshStandardMaterial({
          color: 0xff6677,
          emissive: 0x551122,
          metalness: 0.2,
          roughness: 0.35
        })
      );

      mesh.position.set(-6 + index * 3, 1.35, -7.5);
      this.scene.add(mesh);
      this.runtimeMarkers.regionBossMarkers.push(mesh);
    });
  }

  applyRivalMarkers(rows) {
    this.runtimeMarkers.rivalMarkers.forEach((mesh) => {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    this.runtimeMarkers.rivalMarkers = [];

    rows.slice(0, 6).forEach((row, index) => {
      const mesh = new THREE.Mesh(
        new THREE.TetrahedronGeometry(0.42 + index * 0.02, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffc24b,
          emissive: 0x5a3a00,
          metalness: 0.1,
          roughness: 0.5
        })
      );

      mesh.position.set(-7 + index * 2.4, 1.0, 7.5);
      this.scene.add(mesh);
      this.runtimeMarkers.rivalMarkers.push(mesh);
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
}
