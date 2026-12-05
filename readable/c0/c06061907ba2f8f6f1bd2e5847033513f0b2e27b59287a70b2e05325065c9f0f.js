import * as THREE from "three";
import { BeyondShellRegistry } from "../authored/world/BeyondShellRegistry.js";
import { BeyondShellCameraRegistry } from "../authored/camera/BeyondShellCameraRegistry.js";
import { BeyondShellEntityRegistry } from "../authored/entities/BeyondShellEntityRegistry.js";
import { BeyondShellTextRegistry } from "../authored/text/BeyondShellTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { BeyondShellWorld } from "../world/BeyondShellWorld.js";
import { BeyondShellSystem } from "../runtime/systems/integration/BeyondShellSystem.js";

export class BeyondShellState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.beyondShellSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new BeyondShellWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(BeyondShellRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("shellWitness", BeyondShellEntityRegistry.shellWitness);
    this.entities.spawnFromRegistry("veilBearer", BeyondShellEntityRegistry.veilBearer);
    this.entities.spawnFromRegistry("passageKeeper", BeyondShellEntityRegistry.passageKeeper);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of BeyondShellRegistry.nutrientNodes) {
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

    this.beyondShellSystem = new BeyondShellSystem(this.game);
    this.beyondShellSystem.begin(this.player, this.world, this.nutrientSystem);

    const cam = BeyondShellCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.game.hud.setStage(
      BeyondShellTextRegistry.stageName,
      BeyondShellTextRegistry.guideLine
    );
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.beyondShellSystem.update(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.beyondShellSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}