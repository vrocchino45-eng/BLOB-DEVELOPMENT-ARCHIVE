import * as THREE from "three";
import { GraveyardRouteRegistry } from "../authored/world/GraveyardRouteRegistry.js";
import { GraveyardCameraRegistry } from "../authored/camera/GraveyardCameraRegistry.js";
import { GraveyardEntityRegistry } from "../authored/entities/GraveyardEntityRegistry.js";
import { GraveyardTextRegistry } from "../authored/text/GraveyardTextRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { EntityManager } from "../entities/EntityManager.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { GraveyardRouteWorld } from "../world/GraveyardWorld.js";
import { GraveyardMemorySystem } from "../runtime/systems/route/GraveyardMemorySystem.js";
import { GraveyardObjectiveSystem } from "../runtime/systems/route/GraveyardObjectiveSystem.js";
import { RebornGraveyardSystem } from "../runtime/systems/route/RebornGraveyardSystem.js";

export class GraveyardRouteState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.entities = null;
    this.nutrientSystem = null;
    this.memorySystem = null;
    this.objectiveSystem = null;
    this.rebornGraveyardSystem = null;
    this.cameraOffset = new THREE.Vector3(0, 42, 92);
    this.lookAhead = new THREE.Vector3(0, 0, -24);
  }

  enter() {
    this.world = new GraveyardRouteWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(GraveyardRouteRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.entities = new EntityManager(this.game);
    if (GraveyardEntityRegistry?.graveListener) {
      this.entities.spawnFromRegistry(
        "graveListener",
        GraveyardEntityRegistry.graveListener
      );
    }

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of GraveyardRouteRegistry.nutrientNodes) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.72,
          roughness: 0.42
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

    this.memorySystem = new GraveyardMemorySystem(this.game);
    this.memorySystem.begin(this.player, this.world);

    this.objectiveSystem = new GraveyardObjectiveSystem(this.game);
    this.objectiveSystem.begin(
      this.player,
      this.world,
      this.nutrientSystem,
      this.memorySystem
    );

    this.rebornGraveyardSystem = new RebornGraveyardSystem(this.game);
    this.rebornGraveyardSystem.begin(this.player, this.world);

    const cam =
      GraveyardCameraRegistry.route ??
      GraveyardCameraRegistry.field ??
      null;

    const offset = cam?.offset ?? { x: 0, y: 42, z: 92 };
    const lookAhead = cam?.lookAhead ?? { x: 0, y: 0, z: -24 };

    this.cameraOffset = new THREE.Vector3(offset.x, offset.y, offset.z);
    this.lookAhead = new THREE.Vector3(lookAhead.x, lookAhead.y, lookAhead.z);

    if (!this.game.rebirthStateSystem?.isReborn?.()) {
      this.game.hud.setStage(
        GraveyardTextRegistry.stageName,
        GraveyardTextRegistry.guideLine
      );
    }
  }

  update(dt, elapsed) {
    this.movement?.update?.(dt);
    this.world?.update?.(dt, elapsed);
    this.nutrientSystem?.update?.(dt, elapsed);
    this.entities?.update?.(dt, elapsed);
    this.memorySystem?.update?.(dt);
    this.objectiveSystem?.update?.(dt);
    this.rebornGraveyardSystem?.update?.(dt, elapsed);

    const playerMesh = this.player?.mesh;
    const camera = this.game?.camera;

    if (!playerMesh || !camera || !this.cameraOffset) {
      return;
    }

    const target = playerMesh.position.clone().add(this.cameraOffset);
    camera.position.lerp(target, 0.08);

    camera.lookAt(
      playerMesh.position.x + this.lookAhead.x,
      playerMesh.position.y + this.lookAhead.y,
      playerMesh.position.z + this.lookAhead.z
    );
  }

  exit() {
    this.rebornGraveyardSystem?.clear?.();
    this.objectiveSystem?.clear?.();
    this.memorySystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
    this.entities?.dispose?.();
  }
}
