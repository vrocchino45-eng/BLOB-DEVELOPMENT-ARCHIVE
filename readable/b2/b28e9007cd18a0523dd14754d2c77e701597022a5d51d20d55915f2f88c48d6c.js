import * as THREE from "three";
import { SeedExchangeChamberRegistry } from "../authored/world/SeedExchangeChamberRegistry.js";
import { SeedExchangeChamberCameraRegistry } from "../authored/camera/SeedExchangeChamberCameraRegistry.js";
import { SeedExchangeChamberEntityRegistry } from "../authored/entities/SeedExchangeChamberEntityRegistry.js";
import { SeedExchangeChamberTextRegistry } from "../authored/text/SeedExchangeChamberTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { SeedExchangeChamberWorld } from "../world/SeedExchangeChamberWorld.js";
import { SeedExchangeChamberSystem } from "../runtime/systems/inversion/SeedExchangeChamberSystem.js";

export class SeedExchangeChamberState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.seedExchangeChamberSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new SeedExchangeChamberWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(SeedExchangeChamberRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("exchangeFerrier", SeedExchangeChamberEntityRegistry.exchangeFerrier);
    this.entities.spawnFromRegistry("pairedWitness", SeedExchangeChamberEntityRegistry.pairedWitness);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of SeedExchangeChamberRegistry.nutrientNodes) {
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

    this.seedExchangeChamberSystem = new SeedExchangeChamberSystem(this.game);
    this.seedExchangeChamberSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = SeedExchangeChamberCameraRegistry.chamber;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      SeedExchangeChamberTextRegistry.stageName,
      SeedExchangeChamberTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.seedExchangeChamberSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + SeedExchangeChamberCameraRegistry.chamber.lookAhead.z
    );
  }

  exit() {
    this.seedExchangeChamberSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}
