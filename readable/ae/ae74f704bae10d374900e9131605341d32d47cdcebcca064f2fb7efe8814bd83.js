import * as THREE from "three";
import { FilamentNestRegistry } from "../authored/world/FilamentNestRegistry.js";
import { FilamentNestCameraRegistry } from "../authored/camera/FilamentNestCameraRegistry.js";
import { FilamentNestEntityRegistry } from "../authored/entities/FilamentNestEntityRegistry.js";
import { FilamentNestTextRegistry } from "../authored/text/FilamentNestTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { FilamentNestWorld } from "../world/FilamentNestWorld.js";
import { FilamentNestSystem } from "../runtime/systems/field/FilamentNestSystem.js";

export class FilamentNestState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.filamentNestSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new FilamentNestWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(FilamentNestRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("nestTender", FilamentNestEntityRegistry.nestTender);
    this.entities.spawnFromRegistry("lineCarrier", FilamentNestEntityRegistry.lineCarrier);
    this.entities.spawnFromRegistry("signalKeeper", FilamentNestEntityRegistry.signalKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of FilamentNestRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.78,
          roughness: 0.36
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

    this.filamentNestSystem = new FilamentNestSystem(this.game);
    this.filamentNestSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = FilamentNestCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      FilamentNestTextRegistry.stageName,
      FilamentNestTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.filamentNestSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.filamentNestSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}
