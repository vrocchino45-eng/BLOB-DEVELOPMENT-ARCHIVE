import * as THREE from "three";
import { ArrivalShelfFieldsRegistry } from "../../../authored/world/ArrivalShelfFieldsRegistry.js";
import { ArrivalShelfFieldsFlowRegistry } from "../../../authored/flow/ArrivalShelfFieldsFlowRegistry.js";
import { ArrivalShelfFieldsTextRegistry } from "../../../authored/text/ArrivalShelfFieldsTextRegistry.js";

export class ArrivalShelfFieldSystem {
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
      ArrivalShelfFieldsTextRegistry.stageName,
      ArrivalShelfFieldsTextRegistry.hint
    );
    this.game.hud.setObjective(
      ArrivalShelfFieldsTextRegistry.objectiveTitle,
      ArrivalShelfFieldsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < ArrivalShelfFieldsRegistry.fieldSignals.length; i += 1) {
      if (this.touched.has(i)) continue;
      const signal = ArrivalShelfFieldsRegistry.fieldSignals[i];
      const pos = new THREE.Vector3(signal.x, signal.y, signal.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= signal.r + 18) {
        this.touched.add(i);
        this.world.setSignalTouched(i);
        this.game.hud.setHint(`Shelf signal ${this.touched.size}/${ArrivalShelfFieldsFlowRegistry.requiredSignalCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(ArrivalShelfFieldsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= ArrivalShelfFieldsFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= ArrivalShelfFieldsFlowRegistry.requiredSignalCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        ArrivalShelfFieldsTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(ArrivalShelfFieldsTextRegistry.completionHint);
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