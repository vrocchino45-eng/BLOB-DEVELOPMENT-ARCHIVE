import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class CameraSystem {
  constructor(mountEl, sandboxState) {
    this.mountEl = mountEl;
    this.state = sandboxState;

    this.camera = new THREE.PerspectiveCamera(
      50,
      mountEl.clientWidth / Math.max(1, mountEl.clientHeight),
      0.1,
      2000
    );

    this.lookTarget = new THREE.Vector3(0, 0, 0);
    this.currentPosition = new THREE.Vector3(0, 0, 0);
    this.currentTarget = new THREE.Vector3(0, 0, 0);
    this.initialized = false;
  }

  onResize(width, height) {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  update(playerPos) {
    const cam = this.state.get().camera || {};
    const mode = cam.mode || "world_manual";
    const zoom = clamp(Number(cam.worldZoom ?? 72), 18, 160);

    let desiredPosition;
    let desiredTarget;
    let fov = 50;

    if (mode === "third_person" || mode === "shoulder" || mode === "orbit") {
      const yaw = Number(cam.manualYaw ?? 0.8);
      const pitch = clamp(Number(cam.manualPitch ?? 0.58), 0.15, 1.25);
      const distance = clamp(zoom * (mode === "shoulder" ? 0.18 : 0.22), 8, 42);
      const shoulderBias = mode === "shoulder" ? 2.8 : 0;

      const offset = sphericalOffset(distance, yaw, pitch);
      desiredPosition = new THREE.Vector3(
        playerPos.x + offset.x + shoulderBias,
        playerPos.y + offset.y + 2.5,
        playerPos.z + offset.z
      );
      desiredTarget = new THREE.Vector3(playerPos.x, playerPos.y + 1.2, playerPos.z);
      fov = lensToFov(cam.lensPreset || "standard_35");
    } else {
      const yaw = Number(cam.manualYaw ?? 0.8);
      const pitch = clamp(Number(cam.manualPitch ?? 0.58), 0.15, 1.2);
      const distance = zoom;

      const offset = sphericalOffset(distance, yaw, pitch);
      desiredPosition = new THREE.Vector3(
        playerPos.x + offset.x,
        playerPos.y + offset.y + 12,
        playerPos.z + offset.z
      );
      desiredTarget = new THREE.Vector3(
        playerPos.x + Number(cam.manualLookX ?? 0),
        playerPos.y + Number(cam.manualLookY ?? 0),
        playerPos.z + Number(cam.manualLookZ ?? 0)
      );
      fov = lensToFov(cam.lensPreset || "standard_35");
    }

    if (!this.initialized) {
      this.currentPosition.copy(desiredPosition);
      this.currentTarget.copy(desiredTarget);
      this.initialized = true;
    } else {
      this.currentPosition.lerp(desiredPosition, 0.12);
      this.currentTarget.lerp(desiredTarget, 0.14);
    }

    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentTarget);
  }
}

function sphericalOffset(distance, yaw, pitch) {
  const cp = Math.cos(pitch);
  return {
    x: Math.sin(yaw) * cp * distance,
    y: Math.sin(pitch) * distance,
    z: Math.cos(yaw) * cp * distance
  };
}

function lensToFov(lensPreset) {
  const map = {
    wide_18: 78,
    standard_35: 50,
    portrait_50: 35,
    tele_85: 24
  };
  return map[lensPreset] || 50;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
