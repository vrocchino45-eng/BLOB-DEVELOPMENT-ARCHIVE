import { ApertureFieldsWorld } from "../world/ApertureFieldsWorld.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CameraRig } from "../camera/CameraRig.js";
import { ApertureFieldsRegistry } from "../authored/world/ApertureFieldsRegistry.js";
import { ApertureFieldsTextRegistry } from "../authored/text/ApertureFieldsTextRegistry.js";

const FALLBACK_PLAYER_SPAWN = { x: 0, y: 16, z: 140 };

export class ApertureFieldsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.cameraRig = null;
  }

  enter() {
    this.world = new ApertureFieldsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawn(ApertureFieldsRegistry.playerSpawn || FALLBACK_PLAYER_SPAWN);

    if (this.player.mesh) {
      this.player.mesh.scale.setScalar(0.62);

      if (this.player.mesh.material) {
        this.player.mesh.material.color?.set?.(0xa8ffff);
        this.player.mesh.material.emissive?.set?.(0x8defff);
        this.player.mesh.material.emissiveIntensity = 1.05;
      }
    }

    this.movement = new PlayerMovementSystem(this.game, this.player);
    this.cameraRig = new CameraRig(this.game, this.player);

    if (this.cameraRig.offset?.set) {
      this.cameraRig.offset.set(0, 185, 285);
    }

    if (this.cameraRig.lookAtOffset?.set) {
      this.cameraRig.lookAtOffset.set(0, 22, -60);
    }

    if (this.cameraRig.lookOffset?.set) {
      this.cameraRig.lookOffset.set(0, 22, -60);
    }

    if ("followLerp" in this.cameraRig) {
      this.cameraRig.followLerp = 0.08;
    }

    if ("lookLerp" in this.cameraRig) {
      this.cameraRig.lookLerp = 0.1;
    }

    this.game.hud.setStage(
      ApertureFieldsTextRegistry.stageName,
      ApertureFieldsTextRegistry.hint
    );
    this.game.hud.setObjective(
      ApertureFieldsTextRegistry.objectiveTitle,
      ApertureFieldsTextRegistry.objectiveStep
    );
    this.game.hud.setHint("Read the field lines and move into the opening.");
  }

  update(dt, elapsed) {
    this.movement?.update(dt);
    this.world?.update(dt, elapsed);
    this.cameraRig?.update(dt);
  }

  render() {}

  exit() {
    this.player?.dispose?.();
    this.world?.dispose?.();

    this.cameraRig = null;
    this.movement = null;
    this.player = null;
    this.world = null;
  }
}
