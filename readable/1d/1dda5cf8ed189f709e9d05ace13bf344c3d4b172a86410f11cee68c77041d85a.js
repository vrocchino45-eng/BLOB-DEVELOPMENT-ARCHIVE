import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../../../authored/world/TutorialSurfaceRegistry.js";
import { ThresholdFlowRegistry } from "../../../authored/flow/ThresholdFlowRegistry.js";
import { ThresholdTextRegistry } from "../../../authored/text/ThresholdTextRegistry.js";
import { GuideThresholdTransitionState } from "../../../states/GuideThresholdTransitionState.js";

export class TutorialThresholdSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.objectiveSystem = null;
    this.isUnlocked = false;
    this.triggered = false;
  }

  begin(player, objectiveSystem) {
    this.player = player;
    this.objectiveSystem = objectiveSystem;
    this.isUnlocked = false;
    this.triggered = false;
  }

  update() {
    if (!this.player?.mesh || !this.objectiveSystem?.state) return;

    const tease = TutorialSurfaceRegistry.thresholdTease;
    const pos = new THREE.Vector3(tease.x, 10, tease.z);
    const dist = pos.distanceTo(this.player.mesh.position);

    const complete = this.objectiveSystem.state.completed;

    if (complete && !this.isUnlocked) {
      this.isUnlocked = true;
      this.game.hud.setHint(ThresholdTextRegistry.tutorialSurface.thresholdReady);
    }

    if (!this.isUnlocked || this.triggered) return;

    if (dist <= ThresholdFlowRegistry.tutorialSurfaceExit.triggerRadius + tease.r) {
      this.triggered = true;
      this.game.stateManager.change(new GuideThresholdTransitionState(this.game));
    }
  }

  clear() {
    this.player = null;
    this.objectiveSystem = null;
    this.isUnlocked = false;
    this.triggered = false;
  }
}