import * as THREE from "three";
import { FilamentNestRegistry } from "../../../authored/world/FilamentNestRegistry.js";
import { FilamentNestFlowRegistry } from "../../../authored/flow/FilamentNestFlowRegistry.js";
import { FilamentNestTextRegistry } from "../../../authored/text/FilamentNestTextRegistry.js";

export class FilamentNestSystem {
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
      FilamentNestTextRegistry.stageName,
      FilamentNestTextRegistry.hint
    );
    this.game.hud.setObjective(
      FilamentNestTextRegistry.objectiveTitle,
      FilamentNestTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < FilamentNestRegistry.filamentNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = FilamentNestRegistry.filamentNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Filament node ${this.touched.size}/${FilamentNestFlowRegistry.requiredFilamentCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(FilamentNestTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= FilamentNestFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= FilamentNestFlowRegistry.requiredFilamentCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        FilamentNestTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(FilamentNestTextRegistry.completionHint);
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