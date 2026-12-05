import * as THREE from "three";

export class CameraSystem {
  constructor(app) { this.app = app; }

  updateLook(dt) {
    const a = this.app;
    if (a.keys.has("KeyJ")) a.cameraYaw += 2.35 * dt;
    if (a.keys.has("KeyL")) a.cameraYaw -= 2.35 * dt;
    a.cameraYaw -= (a.gamepadLookX || 0) * 2.5 * dt;
    a.cameraPitch += (a.gamepadLookY || 0) * 1.5 * dt;
    a.cameraPitch = THREE.MathUtils.clamp(a.cameraPitch, 0.35, 1.05);
  }

  update(dt) {
    const a = this.app;
    if (!a.player) return;
    const playerPos = a.player.position;
    const forward = new THREE.Vector3(Math.sin(a.cameraYaw), 0, Math.cos(a.cameraYaw)).normalize();
    const right = new THREE.Vector3(-forward.z, 0, forward.x).normalize();

    let desiredPos;
    let desiredLookAt;

    if (a.cameraMode === 0) {
      desiredPos = playerPos.clone()
        .addScaledVector(forward, -a.thirdPersonDistance)
        .add(new THREE.Vector3(0, a.thirdPersonHeightBase + Math.sin(a.cameraPitch) * 72, 0));
      desiredLookAt = playerPos.clone().add(new THREE.Vector3(0, 26, 0));
    } else if (a.cameraMode === 1) {
      desiredPos = playerPos.clone().add(new THREE.Vector3(0, 28, 0));
      desiredLookAt = playerPos.clone().addScaledVector(forward, 120).add(new THREE.Vector3(0, 28, 0));
    } else {
      desiredPos = playerPos.clone()
        .addScaledVector(forward, -a.highAngleDistance)
        .addScaledVector(right, 36)
        .add(new THREE.Vector3(0, a.highAngleHeight, 0));
      desiredLookAt = playerPos.clone();
    }

    a.camera.position.lerp(desiredPos, 1 - Math.pow(0.0001, dt));
    a.camera.lookAt(desiredLookAt);
  }
}
