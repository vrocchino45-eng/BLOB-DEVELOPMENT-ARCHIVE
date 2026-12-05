import * as THREE from "three";
import { ShellPocketRegistry } from "../authored/world/ShellPocketRegistry.js";
import { ShellPocketCameraRegistry } from "../authored/camera/ShellPocketCameraRegistry.js";
import { ShellPocketEntityRegistry } from "../authored/entities/ShellPocketEntityRegistry.js";
import { ShellPocketTextRegistry } from "../authored/text/ShellPocketTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { ShellPocketWorld } from "../world/ShellPocketWorld.js";
import { ShellPocketSystem } from "../runtime/systems/pocket/ShellPocketSystem.js";

export class ShellPocketState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.shellPocketSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new ShellPocketWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(ShellPocketRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("shellKeeper", ShellPocketEntityRegistry.shellKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of ShellPocketRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.76,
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

    this.shellPocketSystem = new ShellPocketSystem(this.game);
    this.shellPocketSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem
    );

    const cam = ShellPocketCameraRegistry.route;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    this.game.hud.setStage(
      ShellPocketTextRegistry.stageName,
      ShellPocketTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.shellPocketSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + ShellPocketCameraRegistry.route.lookAhead.z
    );
  }

  exit() {
    this.shellPocketSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}