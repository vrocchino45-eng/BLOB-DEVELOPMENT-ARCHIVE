import * as THREE from "three";
import { OctaveSpineRegistry } from "../../../authored/world/OctaveSpineRegistry.js";
import { OctaveSpineFlowRegistry } from "../../../authored/flow/OctaveSpineFlowRegistry.js";
import { OctaveSpineTextRegistry } from "../../../authored/text/OctaveSpineTextRegistry.js";

export class OctaveSpineSystem {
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
      OctaveSpineTextRegistry.stageName,
      OctaveSpineTextRegistry.hint
    );
    this.game.hud.setObjective(
      OctaveSpineTextRegistry.objectiveTitle,
      OctaveSpineTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < OctaveSpineRegistry.octaveNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = OctaveSpineRegistry.octaveNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Octave node ${this.touched.size}/${OctaveSpineFlowRegistry.requiredOctaveCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(OctaveSpineTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= OctaveSpineFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= OctaveSpineFlowRegistry.requiredOctaveCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        OctaveSpineTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(OctaveSpineTextRegistry.completionHint);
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
