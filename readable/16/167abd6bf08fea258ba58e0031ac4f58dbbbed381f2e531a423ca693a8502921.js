import * as THREE from "three";
import { HubCameraRegistry } from "../authored/camera/HubCameraRegistry.js";
import { HubTextRegistry } from "../authored/text/HubTextRegistry.js";
import { HubChamberState } from "./HubChamberState.js";

export class HubTransitionState {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.duration = 1.8;
    this.marker = null;
  }

  enter() {
    const cam = HubCameraRegistry.hubTransition;
    this.game.camera.position.set(cam.start.x, cam.start.y, cam.start.z);
    this.game.hud.setStage("Hub Crossing", "Structure is opening.");

    this.marker = new THREE.Mesh(
      new THREE.TorusGeometry(28, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: 0xe4eeff,
        emissive: 0xe4eeff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.92
      })
    );
    this.marker.rotation.x = Math.PI * 0.5;
    this.game.scene.add(this.marker);
  }

  update(dt) {
    this.timer += dt;

    const cam = HubCameraRegistry.hubTransition;
    const t = Math.min(this.timer / this.duration, 1);

    this.game.camera.position.set(
      THREE.MathUtils.lerp(cam.start.x, cam.end.x, t),
      THREE.MathUtils.lerp(cam.start.y, cam.end.y, t),
      THREE.MathUtils.lerp(cam.start.z, cam.end.z, t)
    );
    this.game.camera.lookAt(0, 0, 0);

    if (this.marker) {
      this.marker.rotation.z += dt * 1.8;
      this.marker.scale.setScalar(1 + Math.sin(this.timer * 5.5) * 0.05);
    }

    if (this.timer >= this.duration) {
      this.game.stateManager.change(new HubChamberState(this.game));
    }
  }

  exit() {
    if (this.marker) {
      this.game.scene.remove(this.marker);
    }
  }
}
