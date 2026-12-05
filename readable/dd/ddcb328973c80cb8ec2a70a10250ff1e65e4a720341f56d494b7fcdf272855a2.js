import * as THREE from "three";
import { BeyondShellRegistry } from "../../../authored/world/BeyondShellRegistry.js";
import { BeyondShellFlowRegistry } from "../../../authored/flow/BeyondShellFlowRegistry.js";
import { BeyondShellTextRegistry } from "../../../authored/text/BeyondShellTextRegistry.js";

export class BeyondShellSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.touched = new Set();
    this.completed = false;
    this.relicCollected = false;
  }

  begin(player, world, nutrientSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.touched.clear();
    this.completed = false;
    this.relicCollected = false;

    this.game.hud.setStage(
      BeyondShellTextRegistry.stageName,
      BeyondShellTextRegistry.hint
    );
    this.game.hud.setObjective(
      BeyondShellTextRegistry.objectiveTitle,
      BeyondShellTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < BeyondShellRegistry.shellBreakNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = BeyondShellRegistry.shellBreakNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Shell-break node ${this.touched.size}/${BeyondShellFlowRegistry.requiredBreakCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(BeyondShellTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= BeyondShellFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= BeyondShellFlowRegistry.requiredBreakCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        BeyondShellTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(BeyondShellTextRegistry.completionHint);
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.touched.clear();
    this.completed = false;
    this.relicCollected = false;
  }
}
