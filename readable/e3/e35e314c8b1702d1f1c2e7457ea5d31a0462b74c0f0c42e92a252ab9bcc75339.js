import * as THREE from "three";
import { HelixVistaRegistry } from "../authored/world/HelixVistaRegistry.js";
import { HelixVistaCameraRegistry } from "../authored/camera/HelixVistaCameraRegistry.js";
import { HelixVistaEntityRegistry } from "../authored/entities/HelixVistaEntityRegistry.js";
import { HelixVistaTextRegistry } from "../authored/text/HelixVistaTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { HelixVistaWorld } from "../world/HelixVistaWorld.js";
import { HelixVistaSystem } from "../runtime/systems/field/HelixVistaSystem.js";

export class HelixVistaState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.helixVistaSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new HelixVistaWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(HelixVistaRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("vistaWitness", HelixVistaEntityRegistry.vistaWitness);
    this.entities.spawnFromRegistry("ridgeCourier", HelixVistaEntityRegistry.ridgeCourier);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of HelixVistaRegistry.nutrientNodes) {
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

    this.helixVistaSystem = new HelixVistaSystem(this.game);
    this.helixVistaSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = HelixVistaCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      HelixVistaTextRegistry.stageName,
      HelixVistaTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.helixVistaSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.helixVistaSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}