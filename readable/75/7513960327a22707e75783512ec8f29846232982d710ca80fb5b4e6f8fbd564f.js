import * as THREE from "three";
import { SignalPlainsRegistry } from "../authored/world/SignalPlainsRegistry.js";
import { SignalPlainsCameraRegistry } from "../authored/camera/SignalPlainsCameraRegistry.js";
import { SignalPlainsEntityRegistry } from "../authored/entities/SignalPlainsEntityRegistry.js";
import { SignalPlainsTextRegistry } from "../authored/text/SignalPlainsTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { SignalPlainsWorld } from "../world/SignalPlainsWorld.js";
import { SignalPlainsSystem } from "../runtime/systems/field/SignalPlainsSystem.js";

export class SignalPlainsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.signalPlainsSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new SignalPlainsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(SignalPlainsRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("relayWatcher", SignalPlainsEntityRegistry.relayWatcher);
    this.entities.spawnFromRegistry("fieldCourier", SignalPlainsEntityRegistry.fieldCourier);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of SignalPlainsRegistry.nutrientNodes) {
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

    this.signalPlainsSystem = new SignalPlainsSystem(this.game);
    this.signalPlainsSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = SignalPlainsCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      SignalPlainsTextRegistry.stageName,
      SignalPlainsTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.signalPlainsSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.signalPlainsSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}