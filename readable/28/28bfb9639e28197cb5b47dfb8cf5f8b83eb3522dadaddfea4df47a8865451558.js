import * as THREE from "three";
import { StaticMarshRegistry } from "../../../authored/world/StaticMarshRegistry.js";
import { StaticMarshFlowRegistry } from "../../../authored/flow/StaticMarshFlowRegistry.js";
import { StaticMarshTextRegistry } from "../../../authored/text/StaticMarshTextRegistry.js";

export class StaticMarshSystem {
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
      StaticMarshTextRegistry.stageName,
      StaticMarshTextRegistry.hint
    );
    this.game.hud.setObjective(
      StaticMarshTextRegistry.objectiveTitle,
      StaticMarshTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < StaticMarshRegistry.staticNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = StaticMarshRegistry.staticNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Static node ${this.touched.size}/${StaticMarshFlowRegistry.requiredStaticCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(StaticMarshTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= StaticMarshFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= StaticMarshFlowRegistry.requiredStaticCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        StaticMarshTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(StaticMarshTextRegistry.completionHint);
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