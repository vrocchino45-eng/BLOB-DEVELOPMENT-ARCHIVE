import { SiltBurrowsFlowRegistry } from "../../../authored/flow/SiltBurrowsFlowRegistry.js";
import { SiltBurrowsTextRegistry } from "../../../authored/text/SiltBurrowsTextRegistry.js";
import { CombThresholdState } from "../../../states/CombThresholdState.js";

export class SiltObjectiveSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.pressureSystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
  }

  begin(player, world, nutrientSystem, pressureSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.pressureSystem = pressureSystem;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;

    this.game.hud.setStage(SiltBurrowsTextRegistry.stageName, SiltBurrowsTextRegistry.hint);
    this.game.hud.setObjective(
      SiltBurrowsTextRegistry.objectiveTitle,
      SiltBurrowsTextRegistry.objectiveStep
    );
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    if (!this.relicCollected && this.world.relicMesh && !this.world.relicMesh.userData.collected) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 40) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(SiltBurrowsTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= (SiltBurrowsFlowRegistry.nutrientTarget || 0);
    const pressureReady = !!this.pressureSystem?.getProgress?.().completed;

    if (!this.exitUnlocked && nutrientsReady && pressureReady) {
      this.exitUnlocked = true;
      this.world.unlockExit();
      this.game.hud.setObjective(SiltBurrowsTextRegistry.objectiveTitle, "Reach the threshold");
      this.game.hud.setHint("Threshold opened.");
    }

    if (!this.completed && this.exitUnlocked && this.world.exitGroup) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);

      if (dist < 72) {
        this.completed = true;
        this.game.routeMemorySystem?.markRouteComplete?.("route_silt");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_silt");
        this.game.stateManager.change(new CombThresholdState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.pressureSystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
    this.game.rebirthStateSystem?.checkReady?.();
  }
}