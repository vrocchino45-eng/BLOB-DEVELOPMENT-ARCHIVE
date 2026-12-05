import * as THREE from "three";
import { TutorialSurfaceState } from "./TutorialSurfaceState.js";
import { StartupFlowRegistry } from "../authored/flow/StartupFlowRegistry.js";
import { StartupCameraRegistry } from "../authored/camera/StartupCameraRegistry.js";
import { StartupTextRegistry } from "../authored/text/StartupTextRegistry.js";

export class IntroFallState {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.core = null;
  }

  enter() {
    const cam = StartupCameraRegistry.introFall;

    this.game.camera.position.set(
      cam.start.x,
      cam.start.y,
      cam.start.z
    );
    this.game.camera.lookAt(
      cam.lookAt.x,
      cam.lookAt.y,
      cam.lookAt.z
    );

    this.core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(10, 1),
      new THREE.MeshStandardMaterial({
        color: 0xcdefff,
        emissive: 0x88ddff,
        emissiveIntensity: 0.7,
        flatShading: true
      })
    );
    this.core.position.set(0, 240, 0);
    this.game.scene.add(this.core);

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(100, 180, 120);
    light.name = "intro_light";
    this.game.scene.add(light);

    this.game.hud.setStage("Reseeding", StartupTextRegistry.intro.line);
  }

  exit() {
    if (this.core) this.game.scene.remove(this.core);
    const introLight = this.game.scene.getObjectByName("intro_light");
    if (introLight) this.game.scene.remove(introLight);
  }

  update(dt) {
    this.timer += dt;

    const cam = StartupCameraRegistry.introFall;
    const duration = StartupFlowRegistry.introFall.duration;
    const t = Math.min(this.timer / duration, 1);

    this.game.camera.position.set(
      THREE.MathUtils.lerp(cam.start.x, cam.end.x, t),
      THREE.MathUtils.lerp(cam.start.y, cam.end.y, t),
      THREE.MathUtils.lerp(cam.start.z, cam.end.z, t)
    );
    this.game.camera.lookAt(
      cam.lookAt.x,
      cam.lookAt.y,
      cam.lookAt.z
    );

    if (this.core) {
      this.core.position.y -= 70 * dt;
      this.core.rotation.x += dt * 1.4;
      this.core.rotation.y += dt * 1.8;
    }

    if (this.timer > duration) {
      this.game.stateManager.change(new TutorialSurfaceState(this.game));
    }
  }
}