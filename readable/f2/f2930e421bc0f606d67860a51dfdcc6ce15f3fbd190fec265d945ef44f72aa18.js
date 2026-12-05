import * as THREE from "three";
import { ChargePocketRegistry } from "../authored/world/ChargePocketRegistry.js";
import { ChargePocketCameraRegistry } from "../authored/camera/ChargePocketCameraRegistry.js";
import { ChargePocketEntityRegistry } from "../authored/entities/ChargePocketEntityRegistry.js";
import { ChargePocketTextRegistry } from "../authored/text/ChargePocketTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { ChargePocketWorld } from "../world/ChargePocketWorld.js";
import { ChargePocketSystem } from "../runtime/systems/pocket/ChargePocketSystem.js";

export class ChargePocketState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.chargePocketSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new ChargePocketWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(ChargePocketRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("chargeReader", ChargePocketEntityRegistry.chargeReader);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of ChargePocketRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.8,
          roughness: 0.34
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

    this.chargePocketSystem = new ChargePocketSystem(this.game);
    this.chargePocketSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem
    );

    const cam = ChargePocketCameraRegistry.route;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    this.game.hud.setStage(
      ChargePocketTextRegistry.stageName,
      ChargePocketTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.chargePocketSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + ChargePocketCameraRegistry.route.lookAhead.z
    );
  }

  exit() {
    this.chargePocketSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}