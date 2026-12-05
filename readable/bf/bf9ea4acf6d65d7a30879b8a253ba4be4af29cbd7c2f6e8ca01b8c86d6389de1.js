import * as THREE from "three";
import { FinalIntegrationRouteRegistry } from "../../../authored/world/FinalIntegrationRouteRegistry.js";
import { FinalIntegrationRouteFlowRegistry } from "../../../authored/flow/FinalIntegrationRouteFlowRegistry.js";
import { FinalIntegrationRouteTextRegistry } from "../../../authored/text/FinalIntegrationRouteTextRegistry.js";

export class FinalIntegrationRouteSystem {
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
      FinalIntegrationRouteTextRegistry.stageName,
      FinalIntegrationRouteTextRegistry.hint
    );
    this.game.hud.setObjective(
      FinalIntegrationRouteTextRegistry.objectiveTitle,
      FinalIntegrationRouteTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < FinalIntegrationRouteRegistry.integrationNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = FinalIntegrationRouteRegistry.integrationNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Integration node ${this.touched.size}/${FinalIntegrationRouteFlowRegistry.requiredIntegrationCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(FinalIntegrationRouteTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= FinalIntegrationRouteFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= FinalIntegrationRouteFlowRegistry.requiredIntegrationCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        FinalIntegrationRouteTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(FinalIntegrationRouteTextRegistry.completionHint);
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