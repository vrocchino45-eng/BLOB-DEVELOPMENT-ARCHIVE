import * as THREE from "three";
import { SignalPlainsRegistry } from "../../../authored/world/SignalPlainsRegistry.js";
import { SignalPlainsFlowRegistry } from "../../../authored/flow/SignalPlainsFlowRegistry.js";
import { SignalPlainsTextRegistry } from "../../../authored/text/SignalPlainsTextRegistry.js";

export class SignalPlainsSystem {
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
      SignalPlainsTextRegistry.stageName,
      SignalPlainsTextRegistry.hint
    );
    this.game.hud.setObjective(
      SignalPlainsTextRegistry.objectiveTitle,
      SignalPlainsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    for (let i = 0; i < SignalPlainsRegistry.relaySignals.length; i += 1) {
      if (this.touched.has(i)) continue;

      const signal = SignalPlainsRegistry.relaySignals[i];
      const pos = new THREE.Vector3(signal.x, signal.y, signal.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= signal.r + 18) {
        this.touched.add(i);
        this.world.setSignalTouched(i);
        this.game.hud.setHint(`Relay ${this.touched.size}/${SignalPlainsFlowRegistry.requiredSignalCount}`);
      }
    }

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(SignalPlainsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= SignalPlainsFlowRegistry.nutrientTarget;

    if (!this.completed &&
        this.touched.size >= SignalPlainsFlowRegistry.requiredSignalCount &&
        nutrientsReady) {
      this.completed = true;
      this.game.hud.setObjective(
        SignalPlainsTextRegistry.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint(SignalPlainsTextRegistry.completionHint);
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