import * as THREE from "three";
import { GatheringGroundsRegistry } from "../../../authored/world/GatheringGroundsRegistry.js";
import { GatheringGroundsFlowRegistry } from "../../../authored/flow/GatheringGroundsFlowRegistry.js";
import { GatheringGroundsTextRegistry } from "../../../authored/text/GatheringGroundsTextRegistry.js";

export class GatheringGroundsSystem {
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
      GatheringGroundsTextRegistry.stageName,
      GatheringGroundsTextRegistry.hint
    );
    this.game.hud.setObjective(
      GatheringGroundsTextRegistry.objectiveTitle,
      GatheringGroundsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < GatheringGroundsRegistry.gatheringNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = GatheringGroundsRegistry.gatheringNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Gathering node ${this.touched.size}/${GatheringGroundsFlowRegistry.requiredNodeCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(GatheringGroundsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= GatheringGroundsFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= GatheringGroundsFlowRegistry.requiredNodeCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        GatheringGroundsTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(GatheringGroundsTextRegistry.completionHint);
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