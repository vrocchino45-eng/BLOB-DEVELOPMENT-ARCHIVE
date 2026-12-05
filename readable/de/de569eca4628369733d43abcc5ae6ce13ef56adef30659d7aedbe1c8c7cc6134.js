import { BloomPocketRegistry } from "../../../authored/world/BloomPocketRegistry.js";
import { BloomPocketFlowRegistry } from "../../../authored/flow/BloomPocketFlowRegistry.js";
import { BloomPocketTextRegistry } from "../../../authored/text/BloomPocketTextRegistry.js";

export class BloomPocketSystem {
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
      BloomPocketTextRegistry.stageName,
      BloomPocketTextRegistry.hint
    );
    this.game.hud.setObjective(
      BloomPocketTextRegistry.objectiveTitle,
      BloomPocketTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    const current = BloomPocketRegistry.bloomNodes[this.index];
    if (current) {
      const dist = nodeDistance(current, this.player.mesh.position);
      if (dist <= current.r + 16) {
        this.world.setNodeActive(current.id, true);
        this.index += 1;

        if (this.index < BloomPocketFlowRegistry.requiredBloomCount) {
          this.game.hud.setHint(
            `Bloom ${this.index}/${BloomPocketFlowRegistry.requiredBloomCount}`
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
        this.game.hud.setHint(BloomPocketTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= BloomPocketFlowRegistry.nutrientTarget;
    const bloomReady = this.index >= BloomPocketFlowRegistry.requiredBloomCount;

    if (nutrientsReady && bloomReady && BloomPocketFlowRegistry.unlockExitOnCompletion) {
      this.world.unlockExit();
      this.game.hud.setObjective(
        BloomPocketTextRegistry.objectiveTitle,
        "Reach the exit"
      );
    }

    if (!this.completed && this.world.exitGroup?.userData?.unlocked) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);
      if (dist < BloomPocketRegistry.exitMarker.r + 18) {
        this.completed = true;
        this.game.hud.setObjective(
          BloomPocketTextRegistry.objectiveTitle,
          "Complete"
        );
        this.game.hud.setHint(BloomPocketTextRegistry.completionHint);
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

function nodeDistance(node, pos) {
  const dx = node.x - pos.x;
  const dy = node.y - pos.y;
  const dz = node.z - pos.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}