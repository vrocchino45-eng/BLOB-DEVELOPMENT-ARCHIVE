import * as THREE from "three";
import { MirroredApertureRegistry } from "../authored/world/MirroredApertureRegistry.js";
import { MirroredApertureCameraRegistry } from "../authored/camera/MirroredApertureCameraRegistry.js";
import { MirroredApertureEntityRegistry } from "../authored/entities/MirroredApertureEntityRegistry.js";
import { MirroredApertureTextRegistry } from "../authored/text/MirroredApertureTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { MirroredApertureWorld } from "../world/MirroredApertureWorld.js";
import { MirroredApertureSystem } from "../runtime/systems/inversion/MirroredApertureSystem.js";

export class MirroredApertureState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.mirroredApertureSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new MirroredApertureWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(MirroredApertureRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("apertureWitness", MirroredApertureEntityRegistry.apertureWitness);
    this.entities.spawnFromRegistry("counterpartBearer", MirroredApertureEntityRegistry.counterpartBearer);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of MirroredApertureRegistry.nutrientNodes) {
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

    this.mirroredApertureSystem = new MirroredApertureSystem(this.game);
    this.mirroredApertureSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = MirroredApertureCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      MirroredApertureTextRegistry.stageName,
      MirroredApertureTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.mirroredApertureSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.mirroredApertureSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}