import * as THREE from "three";
import { GuideThresholdRegistry } from "../../../authored/world/GuideThresholdRegistry.js";
import { ThresholdFlowRegistry } from "../../../authored/flow/ThresholdFlowRegistry.js";
import { HubTransitionState } from "../../../states/HubTransitionState.js";

export class GuideThresholdExitSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.triggered = false;
  }

  begin(player) {
    this.player = player;
    this.triggered = false;
  }

  update() {
    if (!this.player?.mesh || this.triggered) return;

    const exitPos = new THREE.Vector3(
      GuideThresholdRegistry.exitMarker.x,
      10,
      GuideThresholdRegistry.exitMarker.z
    );

    const dist = exitPos.distanceTo(this.player.mesh.position);
    const radius = GuideThresholdRegistry.exitMarker.r + ThresholdFlowRegistry.guideThresholdExit.triggerRadius;

    if (dist <= radius) {
      this.triggered = true;
      this.game.stateManager.change(new HubTransitionState(this.game));
    }
  }

  clear() {
    this.player = null;
    this.triggered = false;
  }
}