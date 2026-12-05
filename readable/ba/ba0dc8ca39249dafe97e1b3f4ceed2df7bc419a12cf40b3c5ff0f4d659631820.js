import * as THREE from "three";
import { OctaveLatticeRegistry } from "../../../authored/world/OctaveLatticeRegistry.js";
import { OctaveLatticeFlowRegistry } from "../../../authored/flow/OctaveLatticeFlowRegistry.js";
import { OctaveLatticeTextRegistry } from "../../../authored/text/OctaveLatticeTextRegistry.js";

export class OctaveLatticeSystem {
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
      OctaveLatticeTextRegistry.stageName,
      OctaveLatticeTextRegistry.hint
    );
    this.game.hud.setObjective(
      OctaveLatticeTextRegistry.objectiveTitle,
      OctaveLatticeTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < OctaveLatticeRegistry.latticeNodes.length; i += 1) {
      if (this.touched.has(i)) continue;

      const node = OctaveLatticeRegistry.latticeNodes[i];
      const pos = new THREE.Vector3(node.x, node.y, node.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= node.r + 18) {
        this.touched.add(i);
        this.world.setNodeTouched(i);
        this.game.hud.setHint(`Lattice node ${this.touched.size}/${OctaveLatticeFlowRegistry.requiredLatticeCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(OctaveLatticeTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= OctaveLatticeFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= OctaveLatticeFlowRegistry.requiredLatticeCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        OctaveLatticeTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(OctaveLatticeTextRegistry.completionHint);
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