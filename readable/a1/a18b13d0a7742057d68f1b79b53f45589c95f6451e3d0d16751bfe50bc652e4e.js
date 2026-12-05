import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
import { CameraSystem } from "./systems/CameraSystem.js";
import { RegionStageSystem } from "./systems/RegionStageSystem.js";
import { PlayerCoreSystem } from "./systems/PlayerCoreSystem.js";
import { InputSystem } from "./systems/InputSystem.js";
import { GamepadInputSystem } from "./systems/GamepadInputSystem.js";
import { OrbiterSystem } from "./systems/OrbiterSystem.js";
import { ChemistrySystem } from "./systems/ChemistrySystem.js";
import { RecipeSystem } from "./systems/RecipeSystem.js";
import { SpawnSystem } from "./systems/SpawnSystem.js";

export class SandboxWorld {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.scene = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.cameraSystem = null;
    this.regionStageSystem = null;
    this.playerSystem = null;
    this.inputSystem = null;
    this.gamepadInputSystem = null;
    this.orbiterSystem = null;
    this.chemistrySystem = null;
    this.recipeSystem = null;
    this.spawnSystem = null;

    this.playerMesh = null;
    this.pulseRing = null;
    this.starField = null;
    this.frameOverlay = null;

    this.lastStageSignature = "";
    this.lastWeights = {};
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050a14);
    this.scene.fog = new THREE.Fog(0x050a14, 80, 320);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.mountEl.clientWidth, this.mountEl.clientHeight);
    this.mountEl.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.AmbientLight(0x8aa0c0, 1.2));

    const key = new THREE.DirectionalLight(0xc7d7ff, 1.4);
    key.position.set(18, 34, 12);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x5cc7ff, 0.45);
    fill.position.set(-20, 16, -10);
    this.scene.add(fill);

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
    this.recipeSystem = new RecipeSystem(this.state);
    this.spawnSystem = new SpawnSystem(this.scene, this.state);

    this.playerMesh = this.playerSystem.mesh;

    this.createPulseRing();
    this.createStarField();
    this.ensureFrameOverlay();

    this.applyState();
    this.animate();

    window.addEventListener("resize", () => this.onResize());
  }

  createPulseRing() {
    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.08, 48),
      new THREE.MeshBasicMaterial({
        color: 0x8fd8ff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.position.set(0, 0.04, 0);
    this.scene.add(this.pulseRing);
  }

  createStarField() {
    const count = 900;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const radius = 180 + Math.random() * 160;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.65;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xbfdcff,
      size: 0.8,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true
    });

    this.starField = new THREE.Points(geometry, material);
    this.scene.add(this.starField);
  }

  ensureFrameOverlay() {
    const existing = this.mountEl.querySelector(".camera-frame-overlay");
    if (existing) {
      this.frameOverlay = existing;
      return;
    }

    const overlay = document.createElement("div");
    overlay.className = "camera-frame-overlay";
    overlay.innerHTML = `
      <div class="camera-letterbox camera-letterbox-top"></div>
      <div class="camera-letterbox camera-letterbox-bottom"></div>
      <div class="camera-frame-guide"></div>
      <div class="camera-safe-frame"></div>
    `;
    this.mountEl.appendChild(overlay);
    this.frameOverlay = overlay;
  }

  updateFrameOverlay() {
    if (!this.frameOverlay) return;

    const cam = this.state.get().camera || {};
    const showFrameGuide = !!cam.showFrameGuide;
    const showSafeFrame = !!cam.showSafeFrame;
    const showLetterbox = !!cam.showLetterbox;

    this.frameOverlay.style.display =
      showFrameGuide || showSafeFrame || showLetterbox ? "block" : "none";

    const guide = this.frameOverlay.querySelector(".camera-frame-guide");
    const safe = this.frameOverlay.querySelector(".camera-safe-frame");
    const topBar = this.frameOverlay.querySelector(".camera-letterbox-top");
    const bottomBar = this.frameOverlay.querySelector(".camera-letterbox-bottom");

    if (guide) {
      guide.style.display = showFrameGuide ? "block" : "none";
      applyAspectPresetToFrame(
        guide,
        cam.aspectRatioPreset || "16:9",
        this.mountEl
      );
      guide.style.transform = "translate(-50%, -50%)";
    }

    if (safe) {
      safe.style.display = showSafeFrame ? "block" : "none";
      applyAspectPresetToFrame(
        safe,
        cam.aspectRatioPreset || "16:9",
        this.mountEl
      );
      safe.style.transform = "translate(-50%, -50%) scale(0.84)";
    }

    const bar = getLetterboxHeightForAspect(cam.aspectRatioPreset || "16:9");

    if (topBar) {
      topBar.style.display = showLetterbox ? "block" : "none";
      topBar.style.height = `${bar}px`;
    }

    if (bottomBar) {
      bottomBar.style.display = showLetterbox ? "block" : "none";
      bottomBar.style.height = `${bar}px`;
    }
  }

  applyState() {
    this.regionStageSystem.rebuildIfNeeded();
    this.playerSystem.applyCoreProfile();
    this.orbiterSystem?.applyProfiles();
    this.chemistrySystem?.applyProfiles();
    this.spawnSystem?.applyProfiles();

    const s = this.state.get();
    const stageSignature = JSON.stringify({
      actId: s.scene.selectedActId || "",
      regionId: s.scene.selectedRegionId || "",
      chamberId: s.scene.selectedChamberId || "",
      runtimeRadius: s.region?.runtimeRadius ?? 72,
      runtimeWidth: s.region?.runtimeWidth ?? 144,
      runtimeDepth: s.region?.runtimeDepth ?? 144,
      perimeterStyle: s.region?.perimeterStyle || "ring",
      runtimeLayoutStyle: s.chamber?.runtimeLayoutStyle || "open",
      spawnOffsetX: s.chamber?.spawnOffsetX ?? 0,
      spawnOffsetZ: s.chamber?.spawnOffsetZ ?? 0
    });

    if (stageSignature !== this.lastStageSignature) {
      const spawn = this.regionStageSystem.getRecommendedSpawn();
      this.playerSystem.setPosition(spawn.x, spawn.y, spawn.z);

      s.runtime.player.x = spawn.x;
      s.runtime.player.y = spawn.y;
      s.runtime.player.z = spawn.z;

      this.lastStageSignature = stageSignature;
    }

    this.updateFrameOverlay();
  }

  onResize() {
    this.renderer.setSize(this.mountEl.clientWidth, this.mountEl.clientHeight);
    this.cameraSystem.onResize(
      this.mountEl.clientWidth,
      this.mountEl.clientHeight
    );
    this.updateFrameOverlay();
  }

  getLastWeights() {
    const act = this.state.getActiveAct();
    const region = this.state.getActiveRegion();
    return {
      [act?.actId || "act_1"]: 1,
      region: region?.regionId || ""
    };
  }

  getEntityCount() {
  return this.spawnSystem?.getCount?.() ?? 0;
}

  getOrbiterCount() {
    return this.orbiterSystem?.getCount?.() ?? 0;
  }

  getSocketCounts() {
    return { orbiter: 0, relic: 0, entrance: 0 };
  }

  animate = () => {
    const dt = Math.min(this.clock.getDelta(), 0.033);
    const elapsed = this.clock.elapsedTime;

    if (this.starField) {
      this.starField.rotation.y += dt * 0.01;
    }

    this.inputSystem.update();
    this.gamepadInputSystem?.update();

    const playerPos = this.playerSystem.update(dt);
    const extents = this.regionStageSystem.getWorldExtents();

    playerPos.x = clamp(playerPos.x, extents.minX, extents.maxX);
    playerPos.z = clamp(playerPos.z, extents.minZ, extents.maxZ);

    this.playerMesh.position.copy(playerPos);

    const pulseState = this.playerSystem.updatePulse(dt, this.pulseRing, playerPos);
    this.regionStageSystem.update(dt, elapsed);
    this.orbiterSystem?.update(dt, elapsed, playerPos);
    this.chemistrySystem?.update(dt, elapsed, playerPos);
    this.recipeSystem?.update(dt, elapsed);
    this.spawnSystem?.update(dt, elapsed);
    this.playerSystem.applyCoreProfile();

    this.cameraSystem.update(playerPos);
    this.updateFrameOverlay();

    const s = this.state.get();
    s.runtime.player.x = playerPos.x;
    s.runtime.player.y = playerPos.y;
    s.runtime.player.z = playerPos.z;
    s.runtime.pulseState = pulseState.active ? pulseState.mode || "active" : "idle";
    s.runtime.pulseProgress = Number(pulseState.progress ?? 0);

    this.renderer.render(this.scene, this.cameraSystem.camera);
    requestAnimationFrame(this.animate);
  };
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function getLetterboxHeightForAspect(aspectPreset) {
  if (aspectPreset === "21:9") return 46;
  if (aspectPreset === "4:3") return 18;
  if (aspectPreset === "1:1") return 28;
  return 24;
}

function applyAspectPresetToFrame(frameEl, aspectPreset, mountEl) {
  const bounds = mountEl.getBoundingClientRect();
  const width = bounds.width || 1280;
  const height = bounds.height || 720;

  let targetAspect = 16 / 9;
  if (aspectPreset === "21:9") targetAspect = 21 / 9;
  if (aspectPreset === "4:3") targetAspect = 4 / 3;
  if (aspectPreset === "1:1") targetAspect = 1;

  let frameWidth = width * 0.82;
  let frameHeight = frameWidth / targetAspect;

  if (frameHeight > height * 0.76) {
    frameHeight = height * 0.76;
    frameWidth = frameHeight * targetAspect;
  }

  frameEl.style.width = `${frameWidth}px`;
  frameEl.style.height = `${frameHeight}px`;
}
