import { GraveyardRouteRegistry } from "../../../authored/world/GraveyardRouteRegistry.js";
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
    this.exitReady = false;
  }

  begin(player, world, nutrientSystem, memorySystem) {
    this.player = player;
    this.world = world;
    this.nutrientSystem = nutrientSystem;
    this.memorySystem = memorySystem;
    this.completed = false;
    this.relicCollected = false;
    this.exitUnlocked = false;
    this.exitReady = false;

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

    if (typeof this.memorySystem?.getProgress === "function") {
      const progress = this.memorySystem.getProgress() ?? {};
      return {
        count: progress.count ?? 0,
        total: progress.total ?? total,
        completed: !!progress.completed
      };
    }

    const count =
      typeof this.memorySystem?.getTouchedCount === "function"
        ? this.memorySystem.getTouchedCount()
        : 0;

    const completed =
      typeof this.memorySystem?.isComplete === "function"
        ? this.memorySystem.isComplete()
        : total > 0 && count >= total;

    return {
      count,
      total,
      completed
    };
  }

  update() {
    if (!this.player?.mesh || !this.world) {
      return;
    }

    if (
      !this.relicCollected &&
      this.world.relicMesh &&
      !this.world.relicMesh.userData?.collected
    ) {
      const dist = this.world.relicMesh.position.distanceTo(
        this.player.mesh.position
      );

      if (dist < 24) {
        this.world.relicMesh.userData.collected = true;
        this.world.relicMesh.visible = false;
        this.relicCollected = true;
        this.game.hud.setHint(GraveyardTextRegistry.relicLine);
      }
    }

    const absorbedCount = this.nutrientSystem?.absorbedCount ?? 0;
    const nutrientTarget = GraveyardFlowRegistry.nutrientTarget ?? 0;
    const nutrientsReady = absorbedCount >= nutrientTarget;

    const memoryProgress = this.getMemoryProgress();
    const memoryReady = memoryProgress.count >= memoryProgress.total;

    if (!this.exitUnlocked) {
      this.game.hud.setObjective(
        GraveyardTextRegistry.objectiveTitle,
        `Stabilize memory ${memoryProgress.count}/${memoryProgress.total} and absorb ${absorbedCount}/${nutrientTarget}`
      );
    }

    if (!this.exitUnlocked && nutrientsReady && memoryReady) {
      this.exitUnlocked = true;

      if (typeof this.world.unlockExit === "function") {
        this.world.unlockExit();
      } else if (this.world.exitGroup?.userData) {
        this.world.exitGroup.userData.unlocked = true;
      }

      this.game.hud.setObjective(
        GraveyardTextRegistry.objectiveTitle,
        "Reach the threshold"
      );
      this.game.hud.setHint("The threshold has opened.");
    }

    const exitPos = this.world.exitGroup?.position;
    const exitRadius =
      this.world.exitGroup?.userData?.radius ??
      GraveyardRouteRegistry.exitMarker?.r ??
      18;

    if (this.exitUnlocked && exitPos) {
      const dist = exitPos.distanceTo(this.player.mesh.position);
      this.exitReady = dist <= exitRadius + 32;

      if (this.exitReady) {
        if (!this.completed) {
          this.completed = true;
          this.game.routeMemorySystem?.markRouteComplete?.("route_graveyard");
          this.game.routeConsequenceSystem?.onRouteCompleted?.("route_graveyard");
        }

        this.game.hud.setObjective(
          GraveyardTextRegistry.objectiveTitle,
          "Press E to enter Comb Threshold"
        );
        this.game.hud.setHint("Threshold ready.");
      }
    }

    if (this.exitReady && this.game.input.wasPressed("KeyE")) {
      this.game.stateManager.change(new CombThresholdState(this.game));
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
    this.exitReady = false;

    this.game.rebirthStateSystem?.checkReady?.();
  }
}