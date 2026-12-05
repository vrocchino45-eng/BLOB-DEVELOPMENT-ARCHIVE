import * as THREE from "three";
import { TwinStrandConfluenceRegistry } from "../../../authored/world/TwinStrandConfluenceRegistry.js";
import { TwinStrandConfluenceFlowRegistry } from "../../../authored/flow/TwinStrandConfluenceFlowRegistry.js";
import { TwinStrandConfluenceTextRegistry } from "../../../authored/text/TwinStrandConfluenceTextRegistry.js";

export class TwinStrandConfluenceSystem {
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
      TwinStrandConfluenceTextRegistry.stageName,
      TwinStrandConfluenceTextRegistry.hint
    );
    this.game.hud.setObjective(
      TwinStrandConfluenceTextRegistry.objectiveTitle,
      TwinStrandConfluenceTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < TwinStrandConfluenceRegistry.confluenceNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = TwinStrandConfluenceRegistry.confluenceNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Confluence node ${this.touched.size}/${TwinStrandConfluenceFlowRegistry.requiredConfluenceCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(TwinStrandConfluenceTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= TwinStrandConfluenceFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= TwinStrandConfluenceFlowRegistry.requiredConfluenceCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        TwinStrandConfluenceTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(TwinStrandConfluenceTextRegistry.completionHint);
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
