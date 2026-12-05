import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class CameraSystem {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.camera = new THREE.PerspectiveCamera(60, mountEl.clientWidth / mountEl.clientHeight, 0.1, 1000);
    this.yaw = 0.8;
    this.pitch = 0.9;
    this.distance = 34;
    this.target = new THREE.Vector3(0, 0, 0);
    this._tempVec3 = new THREE.Vector3();

    let dragging = false;
    let lastX = 0, lastY = 0;
    mountEl.addEventListener("mousedown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      this.yaw -= dx * 0.005;
      this.pitch = clamp(this.pitch + dy * 0.005, 0.35, 1.35);
    });
    mountEl.addEventListener("wheel", (e) => {
      this.distance = clamp(this.distance + e.deltaY * 0.02, 10, 80);
    }, { passive: true });
  }

  update(playerPos) {
  const s = this.state.get();
  const cam = s.cameraState || {};
  const target = this.target;

  applyLensPreset(this.camera, cam.lensPreset ?? "standard_35");

  const behavior = cam.behavior ?? "dynamic";
  const mode = cam.mode ?? "third_person";
  const targetLock = cam.targetLock ?? "player";

  const lookX = targetLock === "manual_look" ? Number(cam.manualLookX ?? 0) : playerPos.x;
  const lookY = targetLock === "manual_look" ? Number(cam.manualLookY ?? 0) : playerPos.y + 1;
  const lookZ = targetLock === "manual_look" ? Number(cam.manualLookZ ?? 0) : playerPos.z;

  target.set(lookX, lookY, lookZ);

  if (behavior === "manual" || mode === "world_manual") {
    if (mode === "world_manual") {
  const yaw = Number(cam.manualYaw ?? 0.75);
  const pitch = Number(cam.manualPitch ?? 0.55);
  const radius = Math.max(8, Number(cam.worldZoom ?? 42));
  const zoom = Math.max(0.2, Number(cam.zoom ?? 1));

  const x = lookX + Math.cos(yaw) * Math.cos(pitch) * radius;
  const y = lookY + Math.sin(pitch) * radius;
  const z = lookZ + Math.sin(yaw) * Math.cos(pitch) * radius;

  this.camera.position.set(x, y, z);
  this.camera.lookAt(lookX, lookY, lookZ);

  if (this.camera.zoom !== zoom) {
    this.camera.zoom = zoom;
    this.camera.updateProjectionMatrix();
  }

  return;
}

    this.camera.position.set(
      Number(cam.manualX ?? 0),
      Number(cam.manualY ?? 18),
      Number(cam.manualZ ?? 28)
    );

    this.camera.lookAt(lookX, lookY, lookZ);
    return;
  }

  if (mode === "true_first_person") {
    this.camera.position.set(
      playerPos.x,
      playerPos.y + 0.95,
      playerPos.z
    );
    this.camera.lookAt(
      playerPos.x + Math.cos(cam.orbitYaw ?? 0.6) * 8,
      playerPos.y + 0.95 + Math.sin(cam.orbitPitch ?? 0.45) * 2,
      playerPos.z + Math.sin(cam.orbitYaw ?? 0.6) * 8
    );
    return;
  }

  if (mode === "aerial") {
    this._tempVec3.set(
      playerPos.x,
      playerPos.y + Number(cam.worldZoom ?? 42),
      playerPos.z + 0.01
    );
    this.camera.position.lerp(this._tempVec3, Number(cam.followSmoothing ?? 0.12));
    this.camera.lookAt(lookX, lookY, lookZ);
    return;
  }

  if (mode === "cinematic") {
    const preset = cam.cinematicPreset ?? "drift_observe";

    if (preset === "tracking_close") {
      this._tempVec3.set(playerPos.x + 6, playerPos.y + 4, playerPos.z + 8);
      this.camera.position.lerp(this._tempVec3, Number(cam.followSmoothing ?? 0.08));
    } else if (preset === "orbital_reveal") {
      const t = performance.now() * 0.00035;
      this._tempVec3.set(
        playerPos.x + Math.cos(t) * 18,
        playerPos.y + 8,
        playerPos.z + Math.sin(t) * 18
      );
      this.camera.position.lerp(this._tempVec3, 0.08);
    } else if (preset === "high_god") {
      this._tempVec3.set(playerPos.x + 1, playerPos.y + 28, playerPos.z + 1);
      this.camera.position.lerp(this._tempVec3, 0.08);
    } else if (preset === "low_glide") {
      this._tempVec3.set(playerPos.x + 12, playerPos.y + 2, playerPos.z + 5);
      this.camera.position.lerp(this._tempVec3, 0.08);
    } else {
      this._tempVec3.set(playerPos.x + 10, playerPos.y + 7, playerPos.z + 12);
      this.camera.position.lerp(this._tempVec3, 0.08);
    }

    this.camera.lookAt(lookX, lookY, lookZ);
    return;
  }

  const distance = Number(cam.distance ?? 16);
  const height = Number(cam.height ?? 9);
  const yaw = Number(cam.orbitYaw ?? 0.6);
  const smoothing = Number(cam.followSmoothing ?? 0.12);

  this._tempVec3.set(
    playerPos.x + Math.cos(yaw) * distance,
    playerPos.y + height,
    playerPos.z + Math.sin(yaw) * distance
  );

  this.camera.position.lerp(this._tempVec3, smoothing);
  this.camera.lookAt(lookX, lookY, lookZ);
}


  onResize(w, h) {
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

function applyLensPreset(camera, lensPreset) {
  const fovMap = {
    wide_18: 85,
    standard_35: 60,
    portrait_50: 45,
    tele_85: 28,
    macro_100: 22
  };

  const nextFov = fovMap[lensPreset] ?? 60;
  if (camera.fov !== nextFov) {
    camera.fov = nextFov;
    camera.updateProjectionMatrix();
  }
}
