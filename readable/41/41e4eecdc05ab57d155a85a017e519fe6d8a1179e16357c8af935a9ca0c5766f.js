import * as THREE from "three";
import { InorganicOceanStringsRegistry } from "../../../authored/world/InorganicOceanStringsRegistry.js";
import { InorganicOceanStringsFlowRegistry } from "../../../authored/flow/InorganicOceanStringsFlowRegistry.js";
import { InorganicOceanStringsTextRegistry } from "../../../authored/text/InorganicOceanStringsTextRegistry.js";

export class InorganicOceanStringsSystem {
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
      InorganicOceanStringsTextRegistry.stageName,
      InorganicOceanStringsTextRegistry.hint
    );
    this.game.hud.setObjective(
      InorganicOceanStringsTextRegistry.objectiveTitle,
      InorganicOceanStringsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < InorganicOceanStringsRegistry.stringNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = InorganicOceanStringsRegistry.stringNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`String node ${this.touched.size}/${InorganicOceanStringsFlowRegistry.requiredStringCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(InorganicOceanStringsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= InorganicOceanStringsFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= InorganicOceanStringsFlowRegistry.requiredStringCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        InorganicOceanStringsTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(InorganicOceanStringsTextRegistry.completionHint);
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