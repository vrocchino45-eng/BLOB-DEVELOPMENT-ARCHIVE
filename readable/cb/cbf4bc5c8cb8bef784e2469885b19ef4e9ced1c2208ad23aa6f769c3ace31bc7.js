import * as THREE from "three";
import { HubChamberRegistry } from "../authored/world/HubChamberRegistry.js";
import { HubTextRegistry } from "../authored/text/HubTextRegistry.js";
import { HubCameraRegistry } from "../authored/camera/HubCameraRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { HubChamberWorld } from "../world/HubChamberWorld.js";
import { HubRouteReadSystem } from "../runtime/systems/hub/HubRouteReadSystem.js";
import { HubReturnStateSystem } from "../runtime/systems/hub/HubReturnStateSystem.js";
import { HubGatekeepingSystem } from "../runtime/systems/hub/HubGatekeepingSystem.js";

export class HubChamberState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.routeReadSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new HubChamberWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(HubChamberRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    const cam = HubCameraRegistry.hubChamber;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);

    this.routeReadSystem = new HubRouteReadSystem(this.game);
    this.routeReadSystem.begin(this.player, this.world);

    this.game.hubReturnStateSystem = new HubReturnStateSystem(this.game);
    this.game.hubReturnStateSystem.begin(this.player, this.world);
    this.game.hubGatekeepingSystem = new HubGatekeepingSystem(this.game);
    this.game.hubGatekeepingSystem.begin(this.player, this.world);
    this.game.routeConsequenceSystem?.beginHub?.(this.world);


   const rememberedCount = this.game.routeMemorySystem.getRememberedCount();
    const biasHint = this.game.routeConsequenceSystem?.getBiasHint?.();

    if (rememberedCount === 0) {
      this.game.hud.setStage(HubTextRegistry.stageName, HubTextRegistry.hint);
      this.game.hud.setObjective(HubTextRegistry.objectiveTitle, HubTextRegistry.objectiveStep);
    } else {
      this.game.hud.setObjective("Read the Shifted Chamber", "Approach a route and feel what changed");
      this.game.hud.setHint(biasHint || "The chamber is no longer neutral.");
    } 
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.routeReadSystem.update(dt);
    this.game.hubGatekeepingSystem?.update?.(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.08);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.game.hubGatekeepingSystem?.clear?.();
    this.game.hubGatekeepingSystem = null;

    this.game.routeConsequenceSystem?.clearHub?.();
    this.game.hubReturnStateSystem?.clear?.();
    this.game.hubReturnStateSystem = null;
    this.routeReadSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
  }
}
