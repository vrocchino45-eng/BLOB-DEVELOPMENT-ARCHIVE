import * as THREE from "three";
import { VascularRouteRegistry } from "../authored/world/VascularRouteRegistry.js";
import { VascularCameraRegistry } from "../authored/camera/VascularCameraRegistry.js";
import { VascularEntityRegistry } from "../authored/entities/VascularEntityRegistry.js";
import { VascularTextRegistry } from "../authored/text/VascularTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { VascularRouteWorld } from "../world/VascularRouteWorld.js";
import { VascularResonanceSystem } from "../runtime/systems/route/VascularResonanceSystem.js";
import { VascularObjectiveSystem } from "../runtime/systems/route/VascularObjectiveSystem.js";
import { RebornVascularSystem } from "../runtime/systems/route/RebornVascularSystem.js";

export class VascularRouteState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.resonanceSystem = null;
    this.objectiveSystem = null;
    this.rebornVascularSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new VascularRouteWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(VascularRouteRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    this.entities.spawnFromRegistry("pulseTender", VascularEntityRegistry.pulseTender);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of VascularRouteRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.8,
          roughness: 0.35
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

    this.resonanceSystem = new VascularResonanceSystem(this.game);
    this.resonanceSystem.begin(this.player, this.world);

    this.objectiveSystem = new VascularObjectiveSystem(this.game);
    this.objectiveSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem,
      this.resonanceSystem
    );

    this.rebornVascularSystem = new RebornVascularSystem(this.game);
    this.rebornVascularSystem.begin(this.player, this.world);

    const cam = VascularCameraRegistry.route;
    this.cameraOffset = new THREE.Vector3(
      cam.offset.x,
      cam.offset.y,
      cam.offset.z
    );

    if (!this.game.rebirthStateSystem?.isReborn?.()) {
      this.game.hud.setStage(VascularTextRegistry.stageName, VascularTextRegistry.guideLine);
    }
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.entities.update(dt, elapsed);
    this.resonanceSystem.update(dt);
    this.objectiveSystem.update(dt);
    this.rebornVascularSystem.update(dt, elapsed);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(
      this.player.mesh.position.x,
      this.player.mesh.position.y,
      this.player.mesh.position.z + VascularCameraRegistry.route.lookAhead.z
    );
  }

  exit() {
    this.rebornVascularSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.resonanceSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}