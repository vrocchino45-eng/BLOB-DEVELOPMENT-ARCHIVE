import * as THREE from "three";
import { CombThresholdRegistry } from "../authored/world/CombThresholdRegistry.js";
import { CombThresholdCameraRegistry } from "../authored/camera/CombThresholdCameraRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CombThresholdWorld } from "../world/CombThresholdWorld.js";
import { CombThresholdSystem } from "../runtime/systems/threshold/CombThresholdSystem.js";
import { ApertureFieldsState } from "./ApertureFieldsState.js";

export class CombThresholdState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.thresholdSystem = null;
    this.cameraOffset = null;
    this.nodeIndex = 0;
    this.gateReady = false;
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

    this.nodeIndex = 0;
    this.gateReady = false;
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.thresholdSystem.update(dt);

    const current = CombThresholdRegistry.ceremonyNodes[this.nodeIndex];
    if (current) {
      const pos = new THREE.Vector3(current.x, current.y, current.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist < 72) {
        this.world.setNodeActive(current.id, true);
        this.nodeIndex += 1;

        if (this.nodeIndex >= CombThresholdRegistry.ceremonyNodes.length) {
          this.gateReady = true;
          this.world.unlockGate();
          this.game.hud.setHint("Aperture gate opened.");
        }
      }
    }

    if (this.gateReady && this.world?.gateGroup) {
      const dist = this.world.gateGroup.position.distanceTo(this.player.mesh.position);
      if (dist < 96) {
        this.game.stateManager.change(new ApertureFieldsState(this.game));
        return;
      }
    }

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