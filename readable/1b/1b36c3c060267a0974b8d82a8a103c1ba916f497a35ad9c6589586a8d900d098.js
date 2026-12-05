import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
import { InfluenceFieldSystem } from "./systems/InfluenceFieldSystem.js";
import { PlayerCoreSystem } from "./systems/PlayerCoreSystem.js";
import { CameraSystem } from "./systems/CameraSystem.js";
import { MaterialBlendSystem } from "./systems/MaterialBlendSystem.js";
import { LightingBlendSystem } from "./systems/LightingBlendSystem.js";
import { RenderSystem } from "./systems/RenderSystem.js";
import { SpawnSystem } from "./systems/SpawnSystem.js";
import { OrbiterSystem } from "./systems/OrbiterSystem.js";
import { RegionShellSystem } from "./systems/RegionShellSystem.js";
import { SocketAttachmentSystem } from "./systems/SocketAttachmentSystem.js";
import { InputSystem } from "./InputSystem.js";

export class SandboxWorld {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;

    this.scene = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    this.influenceSystem = null;
    this.playerSystem = null;
    this.cameraSystem = null;
    this.materialBlendSystem = null;
    this.lightingBlendSystem = null;
    this.renderSystem = null;
    this.spawnSystem = null;
    this.orbiterSystem = null;
    this.regionShellSystem = null;
    this.socketAttachmentSystem = null;
    this.inputSystem = null;

    this.lastWeights = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };

    this.pulseRing = null;
    this.spawnMarker = null;
this.starField = null;
this.frameOverlay = null;

    this.elapsed = 0;
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040915);
    this.scene.fog = new THREE.Fog(0x040915, 70, 240);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.mountEl.clientWidth, this.mountEl.clientHeight);
    this.mountEl.appendChild(this.renderer.domElement);

    this.influenceSystem = new InfluenceFieldSystem(this.state);
    this.playerSystem = new PlayerCoreSystem(this.state, this.scene);
    this.cameraSystem = new CameraSystem(this.mountEl, this.state);
    this.materialBlendSystem = new MaterialBlendSystem(this.state);
    this.lightingBlendSystem = new LightingBlendSystem(this.scene, this.state);
    this.renderSystem = new RenderSystem(
      this.scene,
      this.renderer,
      this.cameraSystem.camera
    );
    this.spawnSystem = new SpawnSystem(this.scene, this.state);
    this.orbiterSystem = new OrbiterSystem(this.scene, this.state);
    this.regionShellSystem = new RegionShellSystem(this.scene, this.state);
    this.socketAttachmentSystem = new SocketAttachmentSystem(this.scene, this.state);
    this.inputSystem = new InputSystem(
      this.mountEl,
      this.state,
      this.playerSystem,
      this.cameraSystem
    );

    this.setupWorldMeshes();
    this.applyState();
    this.animate();
    this.ensureFrameOverlay();

    window.addEventListener("resize", () => this.onResize());
  }

  setupWorldMeshes() {
    this.createStarField();

    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(1.2, 1.5, 64),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    );
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.scene.add(this.pulseRing);

    this.spawnMarker = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.08, 12, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5
      })
    );
    this.spawnMarker.rotation.x = -Math.PI / 2;
    this.spawnMarker.position.y = 0.08;
    this.scene.add(this.spawnMarker);
  }

  createStarField() {
    const count = 900;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const radius = 180 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.65;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0xbfdcff,
      size: 0.85,
      transparent: true,
      opacity: 0.55,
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

  applyState() {
    const s = this.state.get();

    this.playerSystem.applyCoreProfile();
    this.playerSystem.setPosition(s.player.x, s.player.y, s.player.z);

    this.regionShellSystem.rebuildIfNeeded();
    this.socketAttachmentSystem.rebuildIfNeeded();
    this.spawnSystem.rebuildIfNeeded();
    this.orbiterSystem.rebuildIfNeeded();

    this.updateSpawnMarker();
    this.applyPreviewVisibility();
    this.updateFrameOverlay();
  }

  getVisibleRegionIds() {
    const preview = this.state.get().preview || {};
    return new Set(preview.visibleQuadrantIds || []);
  }

  applyPreviewVisibility() {
    const s = this.state.get();
    const visibleIds = this.getVisibleRegionIds();
    const preview = s.preview || {};

    if (this.spawnMarker) {
      this.spawnMarker.visible = !!preview.showSpawnMarker;
    }

    if (this.spawnSystem?.setVisible) {
      this.spawnSystem.setVisible(!!preview.showEntities, visibleIds);
    }

    if (this.orbiterSystem?.setVisible) {
      this.orbiterSystem.setVisible(!!preview.showOrbiters);
    }

    if (this.socketAttachmentSystem?.setVisible) {
      this.socketAttachmentSystem.setVisible(!!preview.showRegionCenters, visibleIds);
    }

    if (this.regionShellSystem?.update) {
      this.regionShellSystem.update(0, this.elapsed, visibleIds, preview);
    }
  }

  updateSpawnMarker() {
    const spawn = this.state.get().world.playerSpawn || { x: 0, z: 0 };
    this.spawnMarker.position.x = spawn.x;
    this.spawnMarker.position.z = spawn.z;
  }

  updateFrameOverlay() {
    if (!this.frameOverlay) return;

    const cam = this.state.get().cameraState || {};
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
      applyAspectPresetToFrame(guide, cam.aspectRatioPreset || "16:9");
    }

    if (safe) {
  safe.style.display = showSafeFrame ? "block" : "none";
  applyAspectPresetToFrame(safe, cam.aspectRatioPreset || "16:9");
  safe.style.transform = "translate(-50%, -50%) scale(0.84)";
}

    const letterboxHeight = getLetterboxHeightForAspect(cam.aspectRatioPreset || "16:9");

    if (topBar) {
      topBar.style.display = showLetterbox ? "block" : "none";
      topBar.style.height = `${letterboxHeight}px`;
    }

    if (bottomBar) {
      bottomBar.style.display = showLetterbox ? "block" : "none";
      bottomBar.style.height = `${letterboxHeight}px`;
    }
  }


  onResize() {
    this.renderer.setSize(this.mountEl.clientWidth, this.mountEl.clientHeight);
    this.cameraSystem.onResize(this.mountEl.clientWidth, this.mountEl.clientHeight);
  }

  getLastWeights() {
    return this.lastWeights;
  }

  getEntityCount() {
    return this.spawnSystem?.getEntityCount?.() ?? 0;
  }

  getOrbiterCount() {
    return this.orbiterSystem?.getCount?.() ?? 0;
  }

  getSocketCounts() {
    return this.socketAttachmentSystem?.getCounts?.() ?? {
      orbiter: 0,
      relic: 0,
      entrance: 0
    };
  }

  getOrbiterDockAnchors() {
    const s = this.state.get();
    const quadId = s.preview.focusQuadrantId || s.selectedQuadrantId;
    const visibleIds = this.getVisibleRegionIds();

    if (!visibleIds.has(quadId)) return [];
    if (s.preview.mode !== "focus") return [];

    return this.socketAttachmentSystem?.getDockAnchorsForQuadrant?.(quadId) ?? [];
  }

  animate = () => {
    const dt = Math.min(this.clock.getDelta(), 0.033);
    this.elapsed += dt;

    const s = this.state.get();

    this.inputSystem.update(dt);

    const playerPos = this.playerSystem.update(dt);
    s.player.x = playerPos.x;
    s.player.z = playerPos.z;

    this.lastWeights = this.influenceSystem.compute(playerPos.x, playerPos.z);

    const worldLook = this.materialBlendSystem.blend(
      this.lastWeights,
      s.world.quadrants
    );

    this.scene.background.copy(worldLook.fogColor);
    if (this.scene.fog) {
      this.scene.fog.color.copy(worldLook.fogColor);
    }

    if (this.starField) {
      this.starField.rotation.y += dt * 0.01;
    }

    this.lightingBlendSystem.apply(this.lastWeights, s.world.quadrants);

    const pulseState = this.playerSystem.updatePulse(dt, this.pulseRing, playerPos);

    this.regionShellSystem.rebuildIfNeeded();
    this.regionShellSystem.update(
      dt,
      this.elapsed,
      this.getVisibleRegionIds(),
      s.preview || {}
    );

    this.socketAttachmentSystem.rebuildIfNeeded();
    this.socketAttachmentSystem.update(dt, this.elapsed);

    this.spawnSystem.rebuildIfNeeded();
    this.spawnSystem.update(dt, this.elapsed, playerPos, pulseState);

    this.orbiterSystem.rebuildIfNeeded();
    this.orbiterSystem.update(
      dt,
      this.playerSystem.mesh,
      pulseState,
      this.getOrbiterDockAnchors()
    );

    this.applyPreviewVisibility();

    this.cameraSystem.update(playerPos);
    this.updateFrameOverlay();
    this.renderSystem.render();
    requestAnimationFrame(this.animate);

  };
  
}

function applyAspectPresetToFrame(el, preset) {
  const ratios = {
    "16:9": 16 / 9,
    "21:9": 21 / 9,
    "4:3": 4 / 3,
    "1:1": 1,
    "9:16": 9 / 16
  };

  const ratio = ratios[preset] || 16 / 9;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let width = viewportWidth * 0.9;
  let height = width / ratio;

  if (height > viewportHeight * 0.9) {
    height = viewportHeight * 0.9;
    width = height * ratio;
  }

  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
}

function getLetterboxHeightForAspect(preset) {
  const map = {
    "21:9": 36,
    "16:9": 0,
    "4:3": 54,
    "1:1": 82,
    "9:16": 120
  };

  return map[preset] ?? 0;
}