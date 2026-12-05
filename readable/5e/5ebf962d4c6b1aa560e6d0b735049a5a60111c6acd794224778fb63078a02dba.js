import * as THREE from "three";
import { GuideThresholdRegistry } from "../authored/world/GuideThresholdRegistry.js";
import { ThresholdTextRegistry } from "../authored/text/ThresholdTextRegistry.js";
import { ThresholdCameraRegistry } from "../authored/camera/ThresholdCameraRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { GuideThresholdWorld } from "../world/GuideThresholdWorld.js";
import { GuideThresholdExitSystem } from "../runtime/systems/threshold/GuideThresholdExitSystem.js";

export class GuideThresholdState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.exitSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new GuideThresholdWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(GuideThresholdRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    const cam = ThresholdCameraRegistry.guideThreshold;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.exitSystem = new GuideThresholdExitSystem(this.game);
    this.exitSystem.begin(this.player);

    this.game.hud.setStage(
      ThresholdTextRegistry.guideThreshold.stageName,
      ThresholdTextRegistry.guideThreshold.hint
    );
    this.game.hud.setObjective("Cross the Threshold", "Move through the passage");
  }

  update(dt, elapsed) {
    if (!this.player?.mesh) return;

    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.exitSystem.update(dt);

    if (this.game.stateManager.current !== this) return;
    if (!this.player?.mesh) return;

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z - 50
    );

    const exitPos = new THREE.Vector3(
      GuideThresholdRegistry.exitMarker.x,
      10,
      GuideThresholdRegistry.exitMarker.z
    );
    const dist = exitPos.distanceTo(this.player.mesh.position);

    if (dist < GuideThresholdRegistry.exitMarker.r + 18) {
      this.game.hud.setHint(ThresholdTextRegistry.guideThreshold.completionHint);
      this.game.hud.setObjective("Cross the Threshold", "Complete");
    }
  }

  exit() {
    this.exitSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.exitSystem = null;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.cameraOffset = null;
  }
}