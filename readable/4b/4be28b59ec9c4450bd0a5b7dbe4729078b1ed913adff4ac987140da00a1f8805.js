import * as THREE from "three";
import { MembraneRidgesRegistry } from "../../../authored/world/MembraneRidgesRegistry.js";
import { MembraneRidgesFlowRegistry } from "../../../authored/flow/MembraneRidgesFlowRegistry.js";
import { MembraneRidgesTextRegistry } from "../../../authored/text/MembraneRidgesTextRegistry.js";

export class MembraneRidgesSystem {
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
      MembraneRidgesTextRegistry.stageName,
      MembraneRidgesTextRegistry.hint
    );
    this.game.hud.setObjective(
      MembraneRidgesTextRegistry.objectiveTitle,
      MembraneRidgesTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < MembraneRidgesRegistry.ridgeNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = MembraneRidgesRegistry.ridgeNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Ridge node ${this.touched.size}/${MembraneRidgesFlowRegistry.requiredRidgeCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(MembraneRidgesTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= MembraneRidgesFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= MembraneRidgesFlowRegistry.requiredRidgeCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        MembraneRidgesTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(MembraneRidgesTextRegistry.completionHint);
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