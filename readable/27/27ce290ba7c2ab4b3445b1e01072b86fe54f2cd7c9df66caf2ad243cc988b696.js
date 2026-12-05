import * as THREE from "three";
import { InvertedShelfRegistry } from "../../../authored/world/InvertedShelfRegistry.js";
import { InvertedShelfFlowRegistry } from "../../../authored/flow/InvertedShelfFlowRegistry.js";
import { InvertedShelfTextRegistry } from "../../../authored/text/InvertedShelfTextRegistry.js";

export class InvertedShelfSystem {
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
      InvertedShelfTextRegistry.stageName,
      InvertedShelfTextRegistry.hint
    );
    this.game.hud.setObjective(
      InvertedShelfTextRegistry.objectiveTitle,
      InvertedShelfTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < InvertedShelfRegistry.mirroredNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = InvertedShelfRegistry.mirroredNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Mirrored node ${this.touched.size}/${InvertedShelfFlowRegistry.requiredNodeCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(InvertedShelfTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= InvertedShelfFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= InvertedShelfFlowRegistry.requiredNodeCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        InvertedShelfTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(InvertedShelfTextRegistry.completionHint);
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