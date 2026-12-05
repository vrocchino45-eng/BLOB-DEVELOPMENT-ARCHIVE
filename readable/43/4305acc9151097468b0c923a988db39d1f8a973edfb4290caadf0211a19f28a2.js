import { GraveyardWorld } from "../world/GraveyardWorld.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CameraRig } from "../camera/CameraRig.js";
import { EntityManager } from "../entities/EntityManager.js";
import { GraveyardRouteRegistry } from "../authored/world/GraveyardRouteRegistry.js";
import { GraveyardEntityRegistry } from "../authored/entities/GraveyardEntityRegistry.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { GraveyardMemorySystem } from "../runtime/systems/route/GraveyardMemorySystem.js";
import { GraveyardObjectiveSystem } from "../runtime/systems/route/GraveyardObjectiveSystem.js";
import { RebornGraveyardSystem } from "../runtime/systems/route/RebornGraveyardSystem.js";
import { CombThresholdState } from "./CombThresholdState.js";

export class GraveyardRouteState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.cameraRig = null;
    this.entityManager = null;
    this.nutrientSystem = null;
    this.memorySystem = null;
    this.objectiveSystem = null;
    this.rebornSystem = null;
    this.forceExitReady = false;
  }

  enter() {
    this.world = new GraveyardWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawn(GraveyardRouteRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);
    this.cameraRig = new CameraRig(this.game, this.player);

    this.entityManager = new EntityManager(this.game);
    for (const [key, spec] of Object.entries(GraveyardEntityRegistry || {})) {
      this.entityManager.spawnFromRegistry(key, spec);
    }

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player, GraveyardRouteRegistry.nutrientNodes || []);

    this.memorySystem = new GraveyardMemorySystem(this.game);
    this.memorySystem.begin(this.player, this.world);

    this.objectiveSystem = new GraveyardObjectiveSystem(this.game);
    this.objectiveSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem,
      this.memorySystem
    );

    this.rebornSystem = new RebornGraveyardSystem(this.game);
    this.rebornSystem.begin?.(this.player, this.world);

    this.forceExitReady = false;
  }

  update(dt, elapsed) {
    this.movement?.update(dt);
    this.world?.update(dt, elapsed);
    this.cameraRig?.update(dt);
    this.entityManager?.update(dt, elapsed);
    this.nutrientSystem?.update(dt, elapsed);
    this.memorySystem?.update(dt, elapsed);
    this.objectiveSystem?.update(dt, elapsed);
    this.rebornSystem?.update?.(dt, elapsed);

    const touchedCount =
      this.world?.nodeGroups?.filter((group) => !!group.userData.touched).length || 0;
    const nutrients = this.nutrientSystem?.absorbedCount || 0;
    const relicCollected = !!this.world?.relicMesh?.userData?.collected;

    if (!this.forceExitReady && touchedCount >= 4 && nutrients >= 3 && relicCollected) {
      this.forceExitReady = true;
      this.world?.unlockExit?.();
      this.game.hud.setHint("Threshold opened.");
    }

    if (this.forceExitReady && this.world?.exitGroup && this.player?.mesh) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);
      if (dist < 84) {
        this.game.routeMemorySystem?.markRouteComplete?.("route_graveyard");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_graveyard");
        this.game.stateManager.change(new CombThresholdState(this.game));
      }
    }
  }

  render() {}

  exit() {
    this.rebornSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.memorySystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.entityManager?.dispose?.();
    this.player?.dispose?.();
    this.world?.dispose?.();

    this.rebornSystem = null;
    this.objectiveSystem = null;
    this.memorySystem = null;
    this.nutrientSystem = null;
    this.entityManager = null;
    this.cameraRig = null;
    this.movement = null;
    this.player = null;
    this.world = null;
    this.forceExitReady = false;
  }
}
