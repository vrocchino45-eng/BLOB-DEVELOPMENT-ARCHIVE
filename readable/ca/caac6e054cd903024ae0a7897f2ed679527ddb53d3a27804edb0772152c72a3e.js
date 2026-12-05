import * as THREE from "three";
import { CombThresholdRegistry } from "../../../authored/world/CombThresholdRegistry.js";
import { CombThresholdFlowRegistry } from "../../../authored/flow/CombThresholdFlowRegistry.js";
import { CombThresholdTextRegistry } from "../../../authored/text/CombThresholdTextRegistry.js";
import { ApertureFieldsState } from "../../../states/ApertureFieldsState.js";

export class CombThresholdSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
    this.readyForExit = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.index = 0;
    this.completed = false;
    this.readyForExit = false;

    this.game.hud.setStage(
      CombThresholdTextRegistry.stageName,
      CombThresholdTextRegistry.hint
    );
    this.game.hud.setObjective(
      CombThresholdTextRegistry.objectiveTitle,
      CombThresholdTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    if (!this.completed) {
      const current = CombThresholdRegistry.ceremonyNodes[this.index];
      if (current) {
        const pos = new THREE.Vector3(current.x, current.y, current.z);
        const dist = pos.distanceTo(this.player.mesh.position);

        if (dist <= current.r + 40) {
          this.world.setNodeActive(current.id, true);
          this.index += 1;

          if (this.index >= (CombThresholdFlowRegistry.requiredNodeCount || 0)) {
            this.completed = true;
            this.world.unlockGate();
            this.readyForExit = true;
            this.game.hud.setObjective(
              CombThresholdTextRegistry.objectiveTitle,
              "Reach the aperture gate"
            );
            this.game.hud.setHint("The gate has opened.");
          } else {
            this.game.hud.setHint(`Comb line ${this.index}/${CombThresholdFlowRegistry.requiredNodeCount}`);
          }
        }
      }
      return;
    }

    if (!this.readyForExit || !this.world.gateGroup?.userData?.unlocked) return;

    const gatePos = this.world.gateGroup.position.clone();
    const dist = gatePos.distanceTo(this.player.mesh.position);

    if (dist < (CombThresholdRegistry.apertureGate?.r || 28) + 48) {
      this.game.stateManager.change(new ApertureFieldsState(this.game));
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
    this.readyForExit = false;
  }
}