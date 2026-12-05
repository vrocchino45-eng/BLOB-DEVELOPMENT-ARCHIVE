import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";
import { CameraSystem } from "./systems/CameraSystem.js";
import { RegionStageSystem } from "./systems/RegionStageSystem.js";

export class SandboxWorld {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.scene = null;
    this.renderer = null;
    this.clock = new THREE.Clock();
    this.cameraSystem = null;
    this.regionStageSystem = null;
    this.playerMesh = null;
    this.starField = null;
    this.frameOverlay = null;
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

    this.cameraSystem = new CameraSystem(this.mountEl, this.state);
    this.regionStageSystem = new RegionStageSystem(this.scene, this.state);

    this.createPlayer();
    this.createStarField();
    this.ensureFrameOverlay();
    this.applyState();
    this.animate();

    window.addEventListener("resize", () => this.onResize());
  }

  createPlayer() {
    this.playerMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 20, 18),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x99ddff,
        emissiveIntensity: 0.4,
        roughness: 0.3,
        metalness: 0.08
      })
    );
    this.playerMesh.position.set(0, 1.4, 0);
    this.scene.add(this.playerMesh);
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
    const cam = this.state.get().cameraState || {};
    const showFrameGuide = !!cam.showFrameGuide;
    const showSafeFrame = !!cam.showSafeFrame;
    const showLetterbox = !!cam.showLetterbox;
    this.frameOverlay.style.display = showFrameGuide || showSafeFrame || showLetterbox ? "block" : "none";

    const guide = this.frameOverlay.querySelector(".camera-frame-guide");
    const safe = this.frameOverlay.querySelector(".camera-safe-frame");
    const topBar = this.frameOverlay.querySelector(".camera-letterbox-top");
    const bottomBar = this.frameOverlay.querySelector(".camera-letterbox-bottom");

    if (guide) {
      guide.style.display = showFrameGuide ? "block" : "none";
      applyAspectPresetToFrame(guide, cam.aspectRatioPreset || "16:9", this.mountEl);
      guide.style.transform = "translate(-50%, -50%)";
    }
    if (safe) {
      safe.style.display = showSafeFrame ? "block" : "none";
      applyAspectPresetToFrame(safe, cam.aspectRatioPreset || "16:9", this.mountEl);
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
    const spawn = this.regionStageSystem.getRecommendedSpawn();
    this.playerMesh.position.set(spawn.x, spawn.y, spawn.z);
    this.state.state.player.x = spawn.x;
    this.state.state.player.y = spawn.y;
    this.state.state.player.z = spawn.z;
    this.updateFrameOverlay();
  }

  onResize() {
    this.renderer.setSize(this.mountEl.clientWidth, this.mountEl.clientHeight);
    this.cameraSystem.onResize(this.mountEl.clientWidth, this.mountEl.clientHeight);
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

  getEntityCount() { return 0; }
  getOrbiterCount() { return 0; }
  getSocketCounts() { return { orbiter: 0, relic: 0, entrance: 0 }; }

  animate = () => {
    const dt = Math.min(this.clock.getDelta(), 0.033);
    if (this.starField) this.starField.rotation.y += dt * 0.01;
    this.regionStageSystem.rebuildIfNeeded();
    this.cameraSystem.update(this.playerMesh.position);
    this.updateFrameOverlay();
    this.renderer.render(this.scene, this.cameraSystem.camera);
    requestAnimationFrame(this.animate);
  };
}

function applyAspectPresetToFrame(el, preset, mountEl) {
  const ratios = { "16:9": 16 / 9, "21:9": 21 / 9, "4:3": 4 / 3, "1:1": 1, "9:16": 9 / 16 };
  const ratio = ratios[preset] || 16 / 9;
  const viewportWidth = mountEl.clientWidth;
  const viewportHeight = mountEl.clientHeight;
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
  const map = { "21:9": 36, "16:9": 0, "4:3": 54, "1:1": 82, "9:16": 120 };
  return map[preset] ?? 0;
}
