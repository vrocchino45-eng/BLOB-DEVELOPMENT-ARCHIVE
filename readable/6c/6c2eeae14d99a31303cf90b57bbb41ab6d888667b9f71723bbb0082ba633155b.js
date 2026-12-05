import * as THREE from "three";
import { ThresholdCameraRegistry } from "../authored/camera/ThresholdCameraRegistry.js";
import { ThresholdTextRegistry } from "../authored/text/ThresholdTextRegistry.js";
import { GuideThresholdState } from "./GuideThresholdState.js";

export class GuideThresholdTransitionState {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.duration = 1.6;
    this.marker = null;
  }

  enter() {
    const cam = ThresholdCameraRegistry.thresholdTransition;
    this.game.camera.position.set(cam.start.x, cam.start.y, cam.start.z);
    this.game.hud.setStage("Threshold Crossing", ThresholdTextRegistry.transition.line);

    this.marker = new THREE.Mesh(
      new THREE.TorusGeometry(22, 4, 12, 48),
      new THREE.MeshStandardMaterial({
        color: 0xe9dfff,
        emissive: 0xe9dfff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.9
      })
    );
    this.marker.rotation.x = Math.PI * 0.5;
    this.marker.position.set(0, 10, 0);
    this.game.scene.add(this.marker);
  }

  update(dt) {
    this.timer += dt;

    const cam = ThresholdCameraRegistry.thresholdTransition;
    const t = Math.min(this.timer / this.duration, 1);

    this.game.camera.position.set(
      THREE.MathUtils.lerp(cam.start.x, cam.end.x, t),
      THREE.MathUtils.lerp(cam.start.y, cam.end.y, t),
      THREE.MathUtils.lerp(cam.start.z, cam.end.z, t)
    );
    this.game.camera.lookAt(0, 0, -40);

    if (this.marker) {
      this.marker.rotation.z += dt * 1.6;
      this.marker.scale.setScalar(1 + Math.sin(this.timer * 6) * 0.05);
    }

    if (this.timer >= this.duration) {
      this.game.stateManager.change(new GuideThresholdState(this.game));
    }
  }

  exit() {
    if (this.marker) {
      this.game.scene.remove(this.marker);
    }
  }
}
