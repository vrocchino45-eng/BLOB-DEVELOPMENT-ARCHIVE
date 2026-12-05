import * as THREE from "three";
import { OctaveSpineRegistry } from "../authored/world/OctaveSpineRegistry.js";
import { OctaveSpineCameraRegistry } from "../authored/camera/OctaveSpineCameraRegistry.js";
import { OctaveSpineEntityRegistry } from "../authored/entities/OctaveSpineEntityRegistry.js";
import { OctaveSpineTextRegistry } from "../authored/text/OctaveSpineTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { OctaveSpineWorld } from "../world/OctaveSpineWorld.js";
import { OctaveSpineSystem } from "../runtime/systems/inversion/OctaveSpineSystem.js";

export class OctaveSpineState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.octaveSpineSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new OctaveSpineWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(OctaveSpineRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("spineWitness", OctaveSpineEntityRegistry.spineWitness);
    this.entities.spawnFromRegistry("octaveCarrier", OctaveSpineEntityRegistry.octaveCarrier);
    this.entities.spawnFromRegistry("recurrenceKeeper", OctaveSpineEntityRegistry.recurrenceKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of OctaveSpineRegistry.nutrientNodes) {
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

    this.octaveSpineSystem = new OctaveSpineSystem(this.game);
    this.octaveSpineSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = OctaveSpineCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      OctaveSpineTextRegistry.stageName,
      OctaveSpineTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.octaveSpineSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.octaveSpineSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}