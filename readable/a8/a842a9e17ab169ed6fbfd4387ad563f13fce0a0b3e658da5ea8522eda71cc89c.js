import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class CameraSystem {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.camera = new THREE.PerspectiveCamera(
      60,
      mountEl.clientWidth / Math.max(mountEl.clientHeight, 1),
      0.1,
      2000
    );
    this.target = new THREE.Vector3();
    this._tempVec3 = new THREE.Vector3();
  }

  onResize(width, height) {
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
  }

  update(playerPos) {
    const s = this.state.get();
    const cam = s.cameraState || {};
    applyLensPreset(this.camera, cam.lensPreset ?? "standard_35");

    const mode = cam.mode ?? "world_manual";
    const targetLock = cam.targetLock ?? "manual_look";
    const lookX = targetLock === "player" ? playerPos.x : Number(cam.manualLookX ?? 0);
    const lookY = targetLock === "player" ? playerPos.y + 1 : Number(cam.manualLookY ?? 0);
    const lookZ = targetLock === "player" ? playerPos.z : Number(cam.manualLookZ ?? 0);

    this.target.set(lookX, lookY, lookZ);

    if (mode === "world_manual") {
      const yaw = Number(cam.manualYaw ?? 0.8);
      const pitch = Number(cam.manualPitch ?? 0.72);
      const radius = Math.max(8, Number(cam.worldZoom ?? 72));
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

    this.camera.position.set(playerPos.x + 16, playerPos.y + 9, playerPos.z + 16);
    this.camera.lookAt(playerPos.x, playerPos.y, playerPos.z);
  }
}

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
