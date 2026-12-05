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
    this.exitUnlocked = false;
  }

  begin(player, world, nutrientSystem, resonanceSystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.resonanceSystem = resonanceSystem;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;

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
      if (dist < 40) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(VascularTextRegistry.relicLine);
      }
    }

    const nutrientsReady =
      (this.nutrientSystem?.absorbedCount || 0) >= (VascularFlowRegistry.nutrientTarget || 0);
    const resonanceReady = !!this.resonanceSystem?.getProgress?.().completed;

    if (!this.exitUnlocked && nutrientsReady && resonanceReady) {
      this.exitUnlocked = true;
      this.world.unlockExit();
      this.game.hud.setObjective(VascularTextRegistry.objectiveTitle, "Reach the threshold");
      this.game.hud.setHint("Threshold opened.");
    }

    if (!this.completed && this.exitUnlocked && this.world.exitGroup) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);

      if (dist < 72) {
        this.completed = true;
        this.game.routeMemorySystem?.markRouteComplete?.("route_vascular");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_vascular");
        this.game.stateManager.change(new CombThresholdState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.resonanceSystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
    this.game.rebirthStateSystem?.checkReady?.();
  }
}
