import { ShellPocketRegistry } from "../../../authored/world/ShellPocketRegistry.js";
import { ShellPocketFlowRegistry } from "../../../authored/flow/ShellPocketFlowRegistry.js";
import { ShellPocketTextRegistry } from "../../../authored/text/ShellPocketTextRegistry.js";

export class ShellPocketSystem {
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
      ShellPocketTextRegistry.stageName,
      ShellPocketTextRegistry.hint
    );
    this.game.hud.setObjective(
      ShellPocketTextRegistry.objectiveTitle,
      ShellPocketTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    const current = ShellPocketRegistry.shellNodes[this.index];
    if (current) {
      const dist = nodeDistance(current, this.player.mesh.position);
      if (dist <= current.r + 16) {
        this.world.setNodeActive(current.id, true);
        this.index += 1;

        if (this.index < ShellPocketFlowRegistry.requiredShellCount) {
          this.game.hud.setHint(
            `Shell ${this.index}/${ShellPocketFlowRegistry.requiredShellCount}`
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
        this.game.hud.setHint(ShellPocketTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= ShellPocketFlowRegistry.nutrientTarget;
    const shellReady = this.index >= ShellPocketFlowRegistry.requiredShellCount;

    if (nutrientsReady && shellReady && ShellPocketFlowRegistry.unlockExitOnCompletion) {
      this.world.unlockExit();
      this.game.hud.setObjective(
        ShellPocketTextRegistry.objectiveTitle,
        "Reach the exit"
      );
    }

    if (!this.completed && this.world.exitGroup?.userData?.unlocked) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);
      if (dist < ShellPocketRegistry.exitMarker.r + 18) {
        this.completed = true;
        this.game.hud.setObjective(
          ShellPocketTextRegistry.objectiveTitle,
          "Complete"
        );
        this.game.hud.setHint(ShellPocketTextRegistry.completionHint);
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