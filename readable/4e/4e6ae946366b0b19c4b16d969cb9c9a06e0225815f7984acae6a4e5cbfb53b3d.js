import * as THREE from "three";
import { FinalIntegrationRouteRegistry } from "../authored/world/FinalIntegrationRouteRegistry.js";
import { FinalIntegrationRouteCameraRegistry } from "../authored/camera/FinalIntegrationRouteCameraRegistry.js";
import { FinalIntegrationRouteEntityRegistry } from "../authored/entities/FinalIntegrationRouteEntityRegistry.js";
import { FinalIntegrationRouteTextRegistry } from "../authored/text/FinalIntegrationRouteTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { FinalIntegrationRouteWorld } from "../world/FinalIntegrationRouteWorld.js";
import { FinalIntegrationRouteSystem } from "../runtime/systems/integration/FinalIntegrationRouteSystem.js";

export class FinalIntegrationRouteState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.finalIntegrationRouteSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new FinalIntegrationRouteWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(FinalIntegrationRouteRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("finalWitness", FinalIntegrationRouteEntityRegistry.finalWitness);
    this.entities.spawnFromRegistry("routeBearer", FinalIntegrationRouteEntityRegistry.routeBearer);
    this.entities.spawnFromRegistry("integrationKeeper", FinalIntegrationRouteEntityRegistry.integrationKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of FinalIntegrationRouteRegistry.nutrientNodes) {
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

    this.finalIntegrationRouteSystem = new FinalIntegrationRouteSystem(this.game);
    this.finalIntegrationRouteSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = FinalIntegrationRouteCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      FinalIntegrationRouteTextRegistry.stageName,
      FinalIntegrationRouteTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.finalIntegrationRouteSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.finalIntegrationRouteSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}
