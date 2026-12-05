import * as THREE from "three";
import { GreatHostInteriorRegistry } from "../authored/world/GreatHostInteriorRegistry.js";
import { GreatHostInteriorCameraRegistry } from "../authored/camera/GreatHostInteriorCameraRegistry.js";
import { GreatHostInteriorEntityRegistry } from "../authored/entities/GreatHostInteriorEntityRegistry.js";
import { GreatHostInteriorTextRegistry } from "../authored/text/GreatHostInteriorTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { GreatHostInteriorWorld } from "../world/GreatHostInteriorWorld.js";
import { GreatHostInteriorSystem } from "../runtime/systems/integration/GreatHostInteriorSystem.js";

export class GreatHostInteriorState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.greatHostInteriorSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new GreatHostInteriorWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(GreatHostInteriorRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("hostWitness", GreatHostInteriorEntityRegistry.hostWitness);
    this.entities.spawnFromRegistry("interiorBearer", GreatHostInteriorEntityRegistry.interiorBearer);
    this.entities.spawnFromRegistry("chorusKeeper", GreatHostInteriorEntityRegistry.chorusKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of GreatHostInteriorRegistry.nutrientNodes) {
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

    this.greatHostInteriorSystem = new GreatHostInteriorSystem(this.game);
    this.greatHostInteriorSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = GreatHostInteriorCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      GreatHostInteriorTextRegistry.stageName,
      GreatHostInteriorTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.greatHostInteriorSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.greatHostInteriorSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}