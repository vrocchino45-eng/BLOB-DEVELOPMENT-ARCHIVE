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

        if (dist <= current.r + 16) {
          this.world.setNodeActive(current.id, true);
          this.index += 1;

          if (this.index >= CombThresholdFlowRegistry.requiredNodeCount) {
            this.completed = true;
            if (CombThresholdFlowRegistry.unlockGateOnCompletion) {
              this.world.unlockGate();
            }
            this.readyForExit = true;
            this.game.hud.setObjective(
              CombThresholdTextRegistry.objectiveTitle,
              "Reach the aperture gate"
            );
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

    if (dist < CombThresholdRegistry.apertureGate.r + 20) {
      this.game.hud.setObjective(CombThresholdTextRegistry.objectiveTitle, "Complete");
      this.game.hud.setHint(CombThresholdTextRegistry.completionHint);

      if (this.game.input.wasPressed("KeyE")) {
        this.game.stateManager.change(new ApertureFieldsState(this.game));
      }
    } else {
      this.game.hud.setHint("Press E at the gate to enter Aperture Fields.");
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
