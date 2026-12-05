import * as THREE from "three";
import { CoreChoirFieldsRegistry } from "../../../authored/world/CoreChoirFieldsRegistry.js";
import { CoreChoirFieldsFlowRegistry } from "../../../authored/flow/CoreChoirFieldsFlowRegistry.js";
import { CoreChoirFieldsTextRegistry } from "../../../authored/text/CoreChoirFieldsTextRegistry.js";

export class CoreChoirFieldsSystem {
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
      CoreChoirFieldsTextRegistry.stageName,
      CoreChoirFieldsTextRegistry.hint
    );
    this.game.hud.setObjective(
      CoreChoirFieldsTextRegistry.objectiveTitle,
      CoreChoirFieldsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < CoreChoirFieldsRegistry.choirNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = CoreChoirFieldsRegistry.choirNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Choir node ${this.touched.size}/${CoreChoirFieldsFlowRegistry.requiredChoirCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(CoreChoirFieldsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= CoreChoirFieldsFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= CoreChoirFieldsFlowRegistry.requiredChoirCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        CoreChoirFieldsTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(CoreChoirFieldsTextRegistry.completionHint);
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