import * as THREE from "three";
import { CoreChoirFieldsRegistry } from "../authored/world/CoreChoirFieldsRegistry.js";
import { CoreChoirFieldsCameraRegistry } from "../authored/camera/CoreChoirFieldsCameraRegistry.js";
import { CoreChoirFieldsEntityRegistry } from "../authored/entities/CoreChoirFieldsEntityRegistry.js";
import { CoreChoirFieldsTextRegistry } from "../authored/text/CoreChoirFieldsTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { CoreChoirFieldsWorld } from "../world/CoreChoirFieldsWorld.js";
import { CoreChoirFieldsSystem } from "../runtime/systems/integration/CoreChoirFieldsSystem.js";

export class CoreChoirFieldsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.coreChoirFieldsSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new CoreChoirFieldsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(CoreChoirFieldsRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("choirWitness", CoreChoirFieldsEntityRegistry.choirWitness);
    this.entities.spawnFromRegistry("resonanceBearer", CoreChoirFieldsEntityRegistry.resonanceBearer);
    this.entities.spawnFromRegistry("harmonyKeeper", CoreChoirFieldsEntityRegistry.harmonyKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of CoreChoirFieldsRegistry.nutrientNodes) {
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

    this.coreChoirFieldsSystem = new CoreChoirFieldsSystem(this.game);
    this.coreChoirFieldsSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = CoreChoirFieldsCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      CoreChoirFieldsTextRegistry.stageName,
      CoreChoirFieldsTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.coreChoirFieldsSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.coreChoirFieldsSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}