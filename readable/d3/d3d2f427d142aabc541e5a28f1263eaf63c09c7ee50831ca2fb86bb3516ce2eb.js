import { VascularRouteRegistry } from "../../../authored/world/VascularRouteRegistry.js";
import { VascularFlowRegistry } from "../../../authored/flow/VascularFlowRegistry.js";
import { VascularTextRegistry } from "../../../authored/text/VascularTextRegistry.js";
import { CombThresholdState } from "../../../states/CombThresholdState.js";

export class VascularObjectiveSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.resonanceSystem = null;
    this.completed = false;
    this.relicCollected = false;
  }

  begin(player, world, nutrientSystem, resonanceSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.resonanceSystem = resonanceSystem;
    this.completed = false;
    this.relicCollected = false;

    this.game.hud.setStage(VascularTextRegistry.stageName, VascularTextRegistry.hint);
    this.game.hud.setObjective(
      VascularTextRegistry.objectiveTitle,
      VascularTextRegistry.objectiveStep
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
        this.game.hud.setHint(VascularTextRegistry.relicLine);
      }
    }

    const nutrientsReady = (this.nutrientSystem?.absorbedCount || 0) >= VascularFlowRegistry.nutrientTarget;
    const resonanceReady = !!this.resonanceSystem?.getProgress().completed;

    if (nutrientsReady && resonanceReady && VascularFlowRegistry.unlockExitOnCompletion) {
      this.world.unlockExit();
      this.game.hud.setObjective(VascularTextRegistry.objectiveTitle, "Reach the threshold");
    }

    if (!this.completed && this.world.exitGroup?.userData?.unlocked) {
      const exitPos = this.world.exitGroup.position.clone();
      const dist = exitPos.distanceTo(this.player.mesh.position);

      if (dist < VascularRouteRegistry.exitMarker.r + 18) {
        this.completed = true;
        this.game.routeMemorySystem?.markRouteComplete?.("route_vascular");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_vascular");
        this.game.hud.setObjective(VascularTextRegistry.objectiveTitle, "Complete");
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
    this.resonanceSystem = null;
    this.completed = false;
    this.relicCollected = false;
  

    this.game.rebirthStateSystem?.checkReady?.();
}
}