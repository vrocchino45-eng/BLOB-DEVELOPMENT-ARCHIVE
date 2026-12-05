import * as THREE from "three";
import { ApertureFieldsRegistry } from "../authored/world/ApertureFieldsRegistry.js";
import { ApertureFieldsCameraRegistry } from "../authored/camera/ApertureFieldsCameraRegistry.js";
import { PlayerCore } from "../player/PlayerCore.js";
import { PlayerMovementSystem } from "../player/PlayerMovementSystem.js";
import { TutorialNutrientSystem } from "../runtime/systems/tutorial/TutorialNutrientSystem.js";
import { ApertureFieldsWorld } from "../world/ApertureFieldsWorld.js";
import { ApertureFieldReadSystem } from "../runtime/systems/field/ApertureFieldReadSystem.js";
import { RebirthTriggerSystem } from "../runtime/systems/rebirth/RebirthTriggerSystem.js";
import { Act2ExpansionScaffoldSystem } from "../runtime/systems/hub/Act2ExpansionScaffoldSystem.js";
import { Act3InversionScaffoldSystem } from "../runtime/systems/hub/Act3InversionScaffoldSystem.js";
import { Act4IntegrationScaffoldSystem } from "../runtime/systems/hub/Act4IntegrationScaffoldSystem.js";

export class ApertureFieldsState {
  constructor(game) {
    this.game = game;
    this.world = null;
    this.player = null;
    this.movement = null;
    this.nutrientSystem = null;
    this.fieldReadSystem = null;
    this.rebirthTriggerSystem = null;
    this.act2ExpansionScaffoldSystem = null;
    this.act3InversionScaffoldSystem = null;
    this.act4IntegrationScaffoldSystem = null;
    this.cameraOffset = null;
  }

  enter() {
    this.world = new ApertureFieldsWorld(this.game);
    this.world.build();

    this.player = new PlayerCore(this.game);
    this.player.spawnAt(ApertureFieldsRegistry.playerSpawn);

    this.movement = new PlayerMovementSystem(this.game, this.player);

    this.nutrientSystem = new TutorialNutrientSystem(this.game);
    this.nutrientSystem.begin(this.player);
    this.nutrientSystem.nutrients = [];
    this.nutrientSystem.group.clear();

    for (const spec of ApertureFieldsRegistry.fieldNutrients) {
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

    this.fieldReadSystem = new ApertureFieldReadSystem(this.game);
    this.fieldReadSystem.begin(this.player, this.world);

    this.rebirthTriggerSystem = new RebirthTriggerSystem(this.game);
    this.rebirthTriggerSystem.begin(this.player, this.world);

    this.act2ExpansionScaffoldSystem = new Act2ExpansionScaffoldSystem(this.game);
    this.act2ExpansionScaffoldSystem.begin(this.player, this.world);

    this.act3InversionScaffoldSystem = new Act3InversionScaffoldSystem(this.game);
    this.act3InversionScaffoldSystem.begin(this.player, this.world);

    this.act4IntegrationScaffoldSystem = new Act4IntegrationScaffoldSystem(this.game);
    this.act4IntegrationScaffoldSystem.begin(this.player, this.world);

    const cam = ApertureFieldsCameraRegistry.field;
    this.cameraOffset = new THREE.Vector3(cam.offset.x, cam.offset.y, cam.offset.z);
  }

  update(dt, elapsed) {
    this.movement.update(dt);
    this.world.update(dt, elapsed);
    this.nutrientSystem.update(dt, elapsed);
    this.fieldReadSystem.update(dt);
    this.rebirthTriggerSystem.update(elapsed);
    this.act2ExpansionScaffoldSystem?.update?.(dt);
    this.act3InversionScaffoldSystem?.update?.(dt);
    this.act4IntegrationScaffoldSystem?.update?.(dt);

    const target = this.player.mesh.position.clone().add(this.cameraOffset);
    this.game.camera.position.lerp(target, 0.06);
    this.game.camera.lookAt(this.player.mesh.position);
  }

  exit() {
    this.act4IntegrationScaffoldSystem?.clear?.();
    this.act3InversionScaffoldSystem?.clear?.();
    this.act2ExpansionScaffoldSystem?.clear?.();
    this.rebirthTriggerSystem?.clear?.();
    this.fieldReadSystem?.clear?.();
    this.nutrientSystem?.clear?.();
    this.world?.dispose?.();
    this.player?.dispose?.();
  }
}