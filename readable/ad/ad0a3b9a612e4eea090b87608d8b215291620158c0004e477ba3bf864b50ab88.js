import * as THREE from "three";
import { SeedExchangeChamberRegistry } from "../../../authored/world/SeedExchangeChamberRegistry.js";
import { SeedExchangeChamberFlowRegistry } from "../../../authored/flow/SeedExchangeChamberFlowRegistry.js";
import { SeedExchangeChamberTextRegistry } from "../../../authored/text/SeedExchangeChamberTextRegistry.js";

export class SeedExchangeChamberSystem {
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
      SeedExchangeChamberTextRegistry.stageName,
      SeedExchangeChamberTextRegistry.hint
    );
    this.game.hud.setObjective(
      SeedExchangeChamberTextRegistry.objectiveTitle,
      SeedExchangeChamberTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < SeedExchangeChamberRegistry.exchangeNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = SeedExchangeChamberRegistry.exchangeNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Exchange node ${this.touched.size}/${SeedExchangeChamberFlowRegistry.requiredExchangeCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(SeedExchangeChamberTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= SeedExchangeChamberFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= SeedExchangeChamberFlowRegistry.requiredExchangeCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        SeedExchangeChamberTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(SeedExchangeChamberTextRegistry.completionHint);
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
