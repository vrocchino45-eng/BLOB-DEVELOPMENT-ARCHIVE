import { ChargePocketRegistry } from "../../../authored/world/ChargePocketRegistry.js";
import { ChargePocketFlowRegistry } from "../../../authored/flow/ChargePocketFlowRegistry.js";
import { ChargePocketTextRegistry } from "../../../authored/text/ChargePocketTextRegistry.js";

export class ChargePocketSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.index = 0;
  }

  begin(player, world, nutrientSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.completed = false;
    this.relicCollected = false;
    this.index = 0;

    this.game.hud.setStage(
      ChargePocketTextRegistry.stageName,
      ChargePocketTextRegistry.hint
    );
    this.game.hud.setObjective(
      ChargePocketTextRegistry.objectiveTitle,
      ChargePocketTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    const current = ChargePocketRegistry.chargeNodes[this.index];
    if (current) {
      const dist = this.player.mesh.position.distanceTo(currentPosition(current));
      if (dist <= current.r + 16) {
        this.world.setNodeActive(current.id, true);
        this.index += 1;

        if (this.index < ChargePocketFlowRegistry.requiredChargeCount) {
          this.game.hud.setHint(
            `Charge ${this.index}/${ChargePocketFlowRegistry.requiredChargeCount}`
          );
        }
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(ChargePocketTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= ChargePocketFlowRegistry.nutrientTarget;
    const chargeReady = this.index >= ChargePocketFlowRegistry.requiredChargeCount;

    if (nutrientsReady && chargeReady && ChargePocketFlowRegistry.unlockExitOnCompletion) {
      this.world.unlockExit();
      this.game.hud.setObjective(
        ChargePocketTextRegistry.objectiveTitle,
        "Reach the exit"
      );
    }

    if (!this.completed && this.world.exitGroup?.userData?.unlocked) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);
      if (dist < ChargePocketRegistry.exitMarker.r + 18) {
        this.completed = true;
        this.game.hud.setObjective(
          ChargePocketTextRegistry.objectiveTitle,
          "Complete"
        );
        this.game.hud.setHint(ChargePocketTextRegistry.completionHint);
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.index = 0;
  }
}

function currentPosition(node) {
  return { x: node.x, y: node.y, z: node.z, distanceTo(pos) {
    const dx = this.x - pos.x;
    const dy = this.y - pos.y;
    const dz = this.z - pos.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }};
}