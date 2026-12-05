import * as THREE from "three";
import { BStrandThresholdRegistry } from "../authored/world/BStrandThresholdRegistry.js";
import { BStrandThresholdCameraRegistry } from "../authored/camera/BStrandThresholdCameraRegistry.js";
import { BStrandThresholdEntityRegistry } from "../authored/entities/BStrandThresholdEntityRegistry.js";
import { BStrandThresholdTextRegistry } from "../authored/text/BStrandThresholdTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { BStrandThresholdWorld } from "../world/BStrandThresholdWorld.js";
import { BStrandThresholdSystem } from "../runtime/systems/inversion/BStrandThresholdSystem.js";

export class BStrandThresholdState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.bStrandThresholdSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new BStrandThresholdWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(BStrandThresholdRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("thresholdFerrier", BStrandThresholdEntityRegistry.thresholdFerrier);

    this.bStrandThresholdSystem = new BStrandThresholdSystem(this.game);
    this.bStrandThresholdSystem.begin(this.player, this.world);

    const cam = BStrandThresholdCameraRegistry.threshold;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    this.game.hud.setStage(
      BStrandThresholdTextRegistry.stageName,
      BStrandThresholdTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.bStrandThresholdSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + BStrandThresholdCameraRegistry.threshold.lookAhead.z
    );
  }

  exit() {
    this.bStrandThresholdSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}
