import * as THREE from "three";
import { SiltBurrowsRegistry } from "../authored/world/SiltBurrowsRegistry.js";
import { SiltBurrowsCameraRegistry } from "../authored/camera/SiltBurrowsCameraRegistry.js";
import { SiltBurrowsEntityRegistry } from "../authored/entities/SiltBurrowsEntityRegistry.js";
import { SiltBurrowsTextRegistry } from "../authored/text/SiltBurrowsTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { SiltBurrowsWorld } from "../world/SiltBurrowsWorld.js";
import { SiltPressureSystem } from "../runtime/systems/route/SiltPressureSystem.js";
import { SiltObjectiveSystem } from "../runtime/systems/route/SiltObjectiveSystem.js";
import { RebornSiltSystem } from "../runtime/systems/route/RebornSiltSystem.js";

export class SiltBurrowsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.pressureSystem = null;
    this.objectiveSystem = null;
    this.rebornSiltSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new SiltBurrowsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(SiltBurrowsRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("siltReader", SiltBurrowsEntityRegistry.siltReader);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of SiltBurrowsRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.74,
          roughness: 0.4
        })
      );

      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.userData = {
        id: spec.id,
        phase: Math.random() * Math.PI * 2,
        baseY: spec.y,
        absorbed: false
      };

      this.nutrientSystem.group.add(mesh);
      this.nutrientSystem.nutrients.push(mesh);
    }

    this.pressureSystem = new SiltPressureSystem(this.game);
    this.pressureSystem.begin(this.player, this.world);

    this.objectiveSystem = new SiltObjectiveSystem(this.game);
    this.objectiveSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem,
      this.pressureSystem
    );

    this.rebornSiltSystem = new RebornSiltSystem(this.game);
    this.rebornSiltSystem.begin(this.player, this.world);

    const cam = SiltBurrowsCameraRegistry.route;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    if (!this.game.rebirthStateSystem?.isReborn?.()) {
      this.game.hud.setStage(SiltBurrowsTextRegistry.stageName, SiltBurrowsTextRegistry.guideLine);
    }
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.pressureSystem.update(dt);
    this.objectiveSystem.update(dt);
    this.rebornSiltSystem.update(dt, elapsed);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + SiltBurrowsCameraRegistry.route.lookAhead.z
    );
  }

  exit() {
    this.rebornSiltSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.pressureSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}