import * as THREE from "three";
import { ApertureFieldsRegistry } from "../../../authored/world/ApertureFieldsRegistry.js";
import { CombThresholdFlowRegistry } from "../../../authored/flow/CombThresholdFlowRegistry.js";
import { ApertureFieldsTextRegistry } from "../../../authored/text/ApertureFieldsTextRegistry.js";

export class ApertureFieldReadSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.touched = new Set();
    this.completed = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.touched.clear();
    this.completed = false;

    this.game.hud.setStage(
      ApertureFieldsTextRegistry.stageName,
      ApertureFieldsTextRegistry.hint
    );
    this.game.hud.setObjective(
      ApertureFieldsTextRegistry.objectiveTitle,
      ApertureFieldsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world || this.completed) return;

    for (let i = 0; i < ApertureFieldsRegistry.signalPoints.length; i += 1) {
      if (this.touched.has(i)) continue;

      const signal = ApertureFieldsRegistry.signalPoints[i];
      const pos = new THREE.Vector3(signal.x, 10, signal.z);
      const dist = pos.distanceTo(this.player.mesh.position);

      if (dist <= signal.r + 18) {
        this.touched.add(i);
        this.world.setSignalTouched(i);
        this.game.hud.setHint(`Field signal ${this.touched.size}/${CombThresholdFlowRegistry.apertureSignalTarget}`);
      }
    }

    if (this.touched.size >= CombThresholdFlowRegistry.apertureSignalTarget) {
      this.completed = true;
      this.game.apertureFieldCompleted = true;
      this.game.rebirthStateSystem?.checkReady?.();

      this.game.hud.setObjective(ApertureFieldsTextRegistry.objectiveTitle, "Complete");
      this.game.hud.setHint(ApertureFieldsTextRegistry.completionHint);
   
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.touched.clear();
    this.completed = false;
  
    this.game.rebirthStateSystem?.checkReady?.();
}
}
