import { WorldBootstrap } from "../world/WorldBootstrap.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { CameraRig } from "../camera/CameraRig.js";
import { EntityManager } from "../entities/EntityManager.js";
import { StartupSequenceSystem } from "../runtime/systems/startup/StartupSequenceSystem.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { TutorialObjectiveSystem } from "../runtime/systems/tutorial/TutorialObjectiveSystem.js";
import { TutorialPromptSystem } from "../runtime/systems/tutorial/TutorialPromptSystem.js";
import { TutorialThresholdSystem } from "../runtime/systems/tutorial/TutorialThresholdSystem.js";

export class TutorialSurfaceState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.cameraRig = null;
    this.entities = null;
    this.startupSequence = null;
    this.nutrientSystem = null;
    this.objectiveSystem = null;
    this.promptSystem = null;
    this.thresholdSystem = null;
  }

  enter() {
    this.world = new WorldBootstrap(this.game);
    this.world.buildSurfaceArena();

    this.player = new PlayerCore(this.game);
    this.player.spawn();

    this.movement = new PlayerMovementSystem(this.game, this.player);
    this.cameraRig = new CameraRig(this.game, this.player);
    this.entities = new EntityManager(this.game);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);

    this.startupSequence = new StartupSequenceSystem(this.game);
    this.startupSequence.beginTutorialSurface(this.entities);

    this.objectiveSystem = new TutorialObjectiveSystem(this.game);
    this.objectiveSystem.begin(this.player, this.entities, this.nutrientSystem);

    this.promptSystem = new TutorialPromptSystem(this.game);
    this.promptSystem.begin(this.player, this.entities);

    this.thresholdSystem = new TutorialThresholdSystem(this.game);
    this.thresholdSystem.begin(this.player, this.objectiveSystem);
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed, this.player);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.startupSequence.update(dt);
    this.objectiveSystem.update(dt);
    this.promptSystem.update(dt);
    this.thresholdSystem.update(dt);
    this.cameraRig.update(dt);
  }

  exit() {
    this.startupSequence?.clear?.();
    this.promptSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.thresholdSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}