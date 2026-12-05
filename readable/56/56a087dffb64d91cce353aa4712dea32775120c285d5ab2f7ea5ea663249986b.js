import * as THREE from "three";
import { MirroredApertureRegistry } from "../../../authored/world/MirroredApertureRegistry.js";
import { MirroredApertureFlowRegistry } from "../../../authored/flow/MirroredApertureFlowRegistry.js";
import { MirroredApertureTextRegistry } from "../../../authored/text/MirroredApertureTextRegistry.js";

export class MirroredApertureSystem {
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
      MirroredApertureTextRegistry.stageName,
      MirroredApertureTextRegistry.hint
    );
    this.game.hud.setObjective(
      MirroredApertureTextRegistry.objectiveTitle,
      MirroredApertureTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < MirroredApertureRegistry.mirrorNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = MirroredApertureRegistry.mirrorNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Mirrored field node ${this.touched.size}/${MirroredApertureFlowRegistry.requiredMirrorCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(MirroredApertureTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= MirroredApertureFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= MirroredApertureFlowRegistry.requiredMirrorCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        MirroredApertureTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(MirroredApertureTextRegistry.completionHint);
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