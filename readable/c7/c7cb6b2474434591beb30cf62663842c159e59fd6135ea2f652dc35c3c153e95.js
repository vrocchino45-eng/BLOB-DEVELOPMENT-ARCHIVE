import * as THREE from "three";
import { StartupCameraRegistry } from "../authored/camera/StartupCameraRegistry.js";

export class CameraRig {
  constructor(game, player) {
    this.game = game;
    this.player = player;

    const offset = StartupCameraRegistry.tutorialSurface.offset;
    this.offset = new THREE.Vector3(offset.x, offset.y, offset.z);
  }

  update() {
    if (!this.player.mesh) return;

    const target = this.player.mesh.position.clone().add(this.offset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(this.player.mesh.position);
  }
}