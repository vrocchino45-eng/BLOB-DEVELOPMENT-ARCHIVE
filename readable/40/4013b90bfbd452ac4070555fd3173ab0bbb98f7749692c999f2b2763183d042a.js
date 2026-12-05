import { SiltBurrowsRegistry } from "../../../authored/world/SiltBurrowsRegistry.js";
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
  }

  begin(player, world, nutrientSystem, pressureSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.pressureSystem = pressureSystem;
    this.completed = false;
    this.relicCollected = false;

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
      if (dist < 20) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(SiltBurrowsTextRegistry.relicLine);
      }
    }

    const nutrientsReady = (this.nutrientSystem?.absorbedCount || 0) >= SiltBurrowsFlowRegistry.nutrientTarget;
    const pressureReady = !!this.pressureSystem?.getProgress().completed;

    if (nutrientsReady && pressureReady && SiltBurrowsFlowRegistry.unlockExitOnCompletion) {
      this.world.unlockExit();
      this.game.hud.setObjective(SiltBurrowsTextRegistry.objectiveTitle, "Reach the threshold");
    }

    if (!this.completed && this.world.exitGroup?.userData?.unlocked) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);

      if (dist < SiltBurrowsRegistry.exitMarker.r + 18) {
        this.completed = true;
        this.game.routeMemorySystem?.markRouteComplete?.("route_silt");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_silt");
        this.game.hud.setObjective(SiltBurrowsTextRegistry.objectiveTitle, "Complete");
        this.game.hud.setHint("Press E to enter Comb Threshold.");
      }
    }

    if (this.completed && this.game.input.wasPressed("KeyE")) {
      this.game.stateManager.change(new CombThresholdState(this.game));
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.pressureSystem = null;
    this.completed = false;
    this.relicCollected = false;
  

    this.game.rebirthStateSystem?.checkReady?.();
}
}