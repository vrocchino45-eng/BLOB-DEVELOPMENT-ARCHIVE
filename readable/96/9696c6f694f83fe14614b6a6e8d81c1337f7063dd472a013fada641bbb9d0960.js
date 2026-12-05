import * as THREE from "three";
import { BStrandThresholdRegistry } from "../../../authored/world/BStrandThresholdRegistry.js";
import { BStrandThresholdFlowRegistry } from "../../../authored/flow/BStrandThresholdFlowRegistry.js";
import { BStrandThresholdTextRegistry } from "../../../authored/text/BStrandThresholdTextRegistry.js";

export class BStrandThresholdSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.touched = new Set();
    this.completed = false;
    this.relicCollected = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.touched.clear();
    this.completed = false;
    this.relicCollected = false;

    this.game.hud.setStage(
      BStrandThresholdTextRegistry.stageName,
      BStrandThresholdTextRegistry.hint
    );
    this.game.hud.setObjective(
      BStrandThresholdTextRegistry.objectiveTitle,
      BStrandThresholdTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < BStrandThresholdRegistry.thresholdNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = BStrandThresholdRegistry.thresholdNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Threshold node ${this.touched.size}/${BStrandThresholdFlowRegistry.requiredThresholdCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(BStrandThresholdTextRegistry.relicLine);
      }
    }

    if (!this.completed &&
        this.touched.size >= BStrandThresholdFlowRegistry.requiredThresholdCount) {
      this.completed = true;
      this.game.hud.setObjective(
        BStrandThresholdTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(BStrandThresholdTextRegistry.completionHint);
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.touched.clear();
    this.completed = false;
    this.relicCollected = false;
  }
}