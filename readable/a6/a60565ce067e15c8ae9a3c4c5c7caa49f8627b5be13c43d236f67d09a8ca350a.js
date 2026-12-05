import { GraveyardFlowRegistry } from "../../../authored/flow/GraveyardFlowRegistry.js";
import { GraveyardTextRegistry } from "../../../authored/text/GraveyardTextRegistry.js";
import { CombThresholdState } from "../../../states/CombThresholdState.js";

export class GraveyardObjectiveSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.memorySystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
  }

  begin(player, world, nutrientSystem, memorySystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.memorySystem = memorySystem;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;

    this.game.hud.setStage(
      GraveyardTextRegistry.stageName,
      GraveyardTextRegistry.hint
    );
    this.game.hud.setObjective(
      GraveyardTextRegistry.objectiveTitle,
      GraveyardTextRegistry.objectiveStep
    );
  }

  getMemoryProgress() {
    const total =
      GraveyardFlowRegistry.requiredMemoryCount ??
      this.world?.nodeGroups?.length ??
      0;

    const count =
      typeof this.memorySystem?.getTouchedCount === "function"
        ? this.memorySystem.getTouchedCount()
        : 0;

    const completed =
      typeof this.memorySystem?.isComplete === "function"
        ? this.memorySystem.isComplete()
        : total > 0 && count >= total;

    return { count, total, completed };
  }

  update() {
    if (!this.player?.mesh || !this.world) return;

    if (
      !this.relicCollected &&
      this.world.relicMesh &&
      !this.world.relicMesh.userData?.collected
    ) {
      const dist = this.world.relicMesh.position.distanceTo(this.player.mesh.position);
      if (dist < 40) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(GraveyardTextRegistry.relicLine);
      }
    }

    const absorbedCount = this.nutrientSystem?.absorbedCount ?? 0;
    const nutrientTarget = GraveyardFlowRegistry.nutrientTarget ?? 0;
    const nutrientsReady = absorbedCount >= nutrientTarget;
    const memoryReady = this.getMemoryProgress().completed;

    if (!this.exitUnlocked && nutrientsReady && memoryReady) {
      this.exitUnlocked = true;
      this.world.unlockExit?.();
      this.game.hud.setObjective(
        GraveyardTextRegistry.objectiveTitle,
        "Reach the threshold"
      );
      this.game.hud.setHint("Threshold opened.");
    }

    if (!this.completed && this.exitUnlocked && this.world.exitGroup) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);

      if (dist < 80) {
        this.completed = true;
        this.game.routeMemorySystem?.markRouteComplete?.("route_graveyard");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_graveyard");
        this.game.stateManager.change(new CombThresholdState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.nutrientSystem = null;
    this.memorySystem = null;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
    this.game.rebirthStateSystem?.checkReady?.();
  }
}