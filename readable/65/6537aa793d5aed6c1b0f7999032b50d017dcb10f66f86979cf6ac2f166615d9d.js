import * as THREE from "three";
import { RebirthTransitionFlowRegistry } from "../authored/flow/RebirthTransitionFlowRegistry.js";
import { RebirthTransitionCameraRegistry } from "../authored/camera/RebirthTransitionCameraRegistry.js";
import { RebirthTextRegistry } from "../authored/text/RebirthTextRegistry.js";
import { TutorialSurfaceState } from "./TutorialSurfaceState.js";

export class RebirthTransitionState {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.marker = null;
  }

  enter() {
    const cam = RebirthTransitionCameraRegistry.apertureFieldsExit;
    this.game.camera.position.set(cam.start.x, cam.start.y, cam.start.z);
    this.game.camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);

    this.game.hud.setStage("Rebirth", "The cycle folds back into a changed beginning.");

    this.marker = new THREE.Mesh(
      new THREE.TorusGeometry(24, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: 0xf1e6ff,
        emissive: 0xf1e6ff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.94
      })
    );
    this.marker.rotation.x = Math.PI * 0.5;
    this.marker.position.set(0, 8, 0);
    this.game.scene.add(this.marker);
  }

  update(dt) {
    this.timer += dt;

    const cam = RebirthTransitionCameraRegistry.apertureFieldsExit;
    const duration = RebirthTransitionFlowRegistry.transition.duration;
    const t = Math.min(this.timer / duration, 1);

    this.game.camera.position.set(
      THREE.MathUtils.lerp(cam.start.x, cam.end.x, t),
      THREE.MathUtils.lerp(cam.start.y, cam.end.y, t),
      THREE.MathUtils.lerp(cam.start.z, cam.end.z, t)
    );
    this.game.camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);

    if (this.marker) {
      this.marker.rotation.z += dt * 1.8;
      this.marker.scale.setScalar(1 + Math.sin(this.timer * 6) * 0.05);
    }

    if (this.timer >= duration) {
      this.game.rebirthStateSystem?.triggerRebirth?.();
      this.game.stateManager.change(new TutorialSurfaceState(this.game));
    }
  }

  exit() {
    if (this.marker) {
      this.game.scene.remove(this.marker);
    }
  }
}