import * as THREE from "three";
import { BloomPocketRegistry } from "../authored/world/BloomPocketRegistry.js";
import { BloomPocketCameraRegistry } from "../authored/camera/BloomPocketCameraRegistry.js";
import { BloomPocketEntityRegistry } from "../authored/entities/BloomPocketEntityRegistry.js";
import { BloomPocketTextRegistry } from "../authored/text/BloomPocketTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { BloomPocketWorld } from "../world/BloomPocketWorld.js";
import { BloomPocketSystem } from "../runtime/systems/pocket/BloomPocketSystem.js";

export class BloomPocketState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.bloomPocketSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new BloomPocketWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(BloomPocketRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("bloomWitness", BloomPocketEntityRegistry.bloomWitness);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of BloomPocketRegistry.nutrientNodes) {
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

    this.bloomPocketSystem = new BloomPocketSystem(this.game);
    this.bloomPocketSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem
    );

    const cam = BloomPocketCameraRegistry.route;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    this.game.hud.setStage(
      BloomPocketTextRegistry.stageName,
      BloomPocketTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.bloomPocketSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + BloomPocketCameraRegistry.route.lookAhead.z
    );
  }

  exit() {
    this.bloomPocketSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}