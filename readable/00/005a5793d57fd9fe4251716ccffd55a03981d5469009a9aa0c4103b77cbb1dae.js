import * as THREE from "three";
import { CombThresholdRegistry } from "../authored/world/CombThresholdRegistry.js";
import { CombThresholdCameraRegistry } from "../authored/camera/CombThresholdCameraRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CombThresholdWorld } from "../world/CombThresholdWorld.js";
import { CombThresholdSystem } from "../runtime/systems/threshold/CombThresholdSystem.js";

export class CombThresholdState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.thresholdSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new CombThresholdWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(CombThresholdRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.thresholdSystem = new CombThresholdSystem(this.game);
    this.thresholdSystem.begin(this.player, this.world);

    const cam = CombThresholdCameraRegistry.threshold;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.thresholdSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(this.player.mesh.position.x, this.player.mesh.position.y, this.player.mesh.position.z - 70);
  }

  exit() {
    this.thresholdSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
  }
}
