import { SiltBurrowsWorld } from "../world/SiltBurrowsWorld.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CameraRig } from "../camera/CameraRig.js";
import { EntityManager } from "../entities/EntityManager.js";
import { SiltBurrowsRegistry } from "../authored/world/SiltBurrowsRegistry.js";
import { SiltBurrowsEntityRegistry } from "../authored/entities/SiltBurrowsEntityRegistry.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { SiltPressureSystem } from "../runtime/systems/route/SiltPressureSystem.js";
import { SiltObjectiveSystem } from "../runtime/systems/route/SiltObjectiveSystem.js";
import { RebornSiltSystem } from "../runtime/systems/route/RebornSiltSystem.js";
import { CombThresholdState } from "./CombThresholdState.js";

export class SiltBurrowsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.cameraRig = null;
    this.entityManager = null;
    this.nutrientSystem = null;
    this.pressureSystem = null;
    this.objectiveSystem = null;
    this.rebornSystem = null;
    this.forceExitReady = false;
  }

  enter() {
    this.world = new SiltBurrowsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawn(SiltBurrowsRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);
    this.cameraRig = new CameraRig(this.game, this.player);

    this.entityManager = new EntityManager(this.game);
    for (const [key, spec] of Object.entries(SiltBurrowsEntityRegistry || {})) {
      this.entityManager.spawnFromRegistry(key, spec);
    }

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player, SiltBurrowsRegistry.nutrientNodes || []);

    this.pressureSystem = new SiltPressureSystem(this.game);
    this.pressureSystem.begin(this.player, this.world);

    this.objectiveSystem = new SiltObjectiveSystem(this.game);
    this.objectiveSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem,
      this.pressureSystem
    );

    this.rebornSystem = new RebornSiltSystem(this.game);
    this.rebornSystem.begin?.(this.player, this.world);

    this.forceExitReady = false;
  }

  update(dt, elapsed) {
    this.movement?.update(dt);
    this.world?.update(dt, elapsed);
    this.cameraRig?.update(dt);
    this.entityManager?.update(dt, elapsed);
    this.nutrientSystem?.update(dt, elapsed);
    this.pressureSystem?.update(dt, elapsed);
    this.objectiveSystem?.update(dt, elapsed);
    this.rebornSystem?.update?.(dt, elapsed);

    const activatedCount =
      this.world?.nodeGroups?.filter((group) => !!group.userData.activated).length || 0;
    const nutrients = this.nutrientSystem?.absorbedCount || 0;
    const relicCollected = !!this.world?.relicMesh?.userData?.collected;

    if (!this.forceExitReady && activatedCount >= 4 && nutrients >= 3 && relicCollected) {
      this.forceExitReady = true;
      this.world?.unlockExit?.();
      this.game.hud.setHint("Threshold opened.");
    }

    if (this.forceExitReady && this.world?.exitGroup && this.player?.mesh) {
      const dist = this.world.exitGroup.position.distanceTo(this.player.mesh.position);
      if (dist < 72) {
        this.game.routeMemorySystem?.markRouteComplete?.("route_silt");
        this.game.routeConsequenceSystem?.onRouteCompleted?.("route_silt");
        this.game.stateManager.change(new CombThresholdState(this.game));
      }
    }
  }

  render() {}

  exit() {
    this.rebornSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.pressureSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.entityManager?.dispose?.();
    this.player?.dispose?.();
    this.world?.dispose?.();

    this.rebornSystem = null;
    this.objectiveSystem = null;
    this.pressureSystem = null;
    this.nutrientSystem = null;
    this.entityManager = null;
    this.cameraRig = null;
    this.movement = null;
    this.player = null;
    this.world = null;
    this.forceExitReady = false;
  }
}
