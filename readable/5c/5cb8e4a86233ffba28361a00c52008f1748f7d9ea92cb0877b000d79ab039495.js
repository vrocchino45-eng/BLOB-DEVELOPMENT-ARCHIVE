import * as THREE from "three";

export class PlayerSystem {
  constructor(app) { this.app = app; }

  createPlayer() {
    const group = new THREE.Group();

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(18, 1),
      new THREE.MeshStandardMaterial({
        color: 0xc8f2ff,
        emissive: 0x7ddfff,
        emissiveIntensity: 0.6,
        flatShading: true
      })
    );
    core.position.y = 18;
    group.add(core);

    const shell = new THREE.Mesh(
      new THREE.TorusGeometry(26, 2.2, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0x8de7ff,
        emissive: 0x8de7ff,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.45
      })
    );
    shell.rotation.x = Math.PI * 0.5;
    shell.position.y = 18;
    group.add(shell);

    group.userData.core = core;
    group.userData.shell = shell;
    return group;
  }

  isSprinting() {
    const a = this.app;
    return a.keys.has("ShiftLeft") || a.keys.has("ShiftRight") || a.gamepadSprintHeld;
  }

  isShieldHeld() {
    const a = this.app;
    return a.keys.has("Digit8") || a.gamepadShieldHeld;
  }

  isVacuumHeld() {
    const a = this.app;
    return a.keys.has("Space") || a.gamepadVacuumHeld;
  }

  getMoveVector() {
    const a = this.app;
    let inputX = 0;
    let inputZ = 0;
    if (a.keys.has("KeyA") || a.keys.has("ArrowLeft")) inputX -= 1;
    if (a.keys.has("KeyD") || a.keys.has("ArrowRight")) inputX += 1;
    if (a.keys.has("KeyW") || a.keys.has("ArrowUp")) inputZ += 1;
    if (a.keys.has("KeyS") || a.keys.has("ArrowDown")) inputZ -= 1;
    inputX += a.gamepadMoveX || 0;
    inputZ += -(a.gamepadMoveY || 0);

    const input = new THREE.Vector3(inputX, 0, inputZ);
    if (input.lengthSq() > 1) input.normalize();

    const forward = new THREE.Vector3(Math.sin(a.cameraYaw), 0, Math.cos(a.cameraYaw)).normalize();
    const right = new THREE.Vector3(-forward.z, 0, forward.x).normalize();

    const move = new THREE.Vector3();
    move.addScaledVector(forward, input.z);
    move.addScaledVector(right, input.x);
    if (move.lengthSq() > 1) move.normalize();
    return move;
  }

  update(dt) {
    const a = this.app;
    if (!a.player) return;

    const move = this.getMoveVector();
    const sprinting = this.isSprinting();
    const maxSpeed = sprinting ? 385 : 255;
    const accel = sprinting ? 10 : 12;
    const decel = 8;

    const targetVX = move.x * maxSpeed;
    const targetVZ = move.z * maxSpeed;

    a.playerVelocity.x = THREE.MathUtils.damp(a.playerVelocity.x, targetVX, move.lengthSq() > 0 ? accel : decel, dt);
    a.playerVelocity.z = THREE.MathUtils.damp(a.playerVelocity.z, targetVZ, move.lengthSq() > 0 ? accel : decel, dt);

    if (move.lengthSq() > 0.0001) {
      a.playerFacing.lerp(move.clone().normalize(), 0.16);
      const yaw = Math.atan2(a.playerFacing.x, a.playerFacing.z);
      a.player.rotation.y = yaw;
    }

    a.player.position.x += a.playerVelocity.x * dt;
    a.player.position.z += a.playerVelocity.z * dt;
    a.clampPlayerToStage();

    const shell = a.player.userData.shell;
    const core = a.player.userData.core;
    const speed = Math.sqrt(a.playerVelocity.x ** 2 + a.playerVelocity.z ** 2);

    if (shell) {
      shell.rotation.z += dt * (1.8 + speed * 0.008);
      shell.material.opacity = sprinting ? 0.58 : 0.45;
    }
    if (core) {
      core.material.emissiveIntensity = sprinting ? 0.82 : 0.6;
    }
  }
}
