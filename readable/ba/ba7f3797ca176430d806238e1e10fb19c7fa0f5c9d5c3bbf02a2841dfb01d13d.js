import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../authored/world/TutorialSurfaceRegistry.js";
import { RebirthSurfaceSystem } from "../runtime/systems/rebirth/RebirthSurfaceSystem.js";

export class WorldBootstrap {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.rebirthSurfaceSystem = null;
  }

  buildSurfaceArena() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(420, 80),
      new THREE.MeshStandardMaterial({
        color: this.game.rebirthStateSystem?.isReborn?.() ? 0x241d33 : 0x152533,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(280, 6, 12, 80),
      new THREE.MeshStandardMaterial({
        color: this.game.rebirthStateSystem?.isReborn?.() ? 0x5a4b74 : 0x24485a,
        transparent: true,
        opacity: 0.32
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2;
    this.group.add(ring);

    const tease = TutorialSurfaceRegistry.thresholdTease;
    const teaseGroup = new THREE.Group();
    teaseGroup.position.set(tease.x, 10, tease.z);
    teaseGroup.name = "threshold_tease";

    const teaseRing = new THREE.Mesh(
      new THREE.TorusGeometry(tease.r, 4, 12, 48),
      new THREE.MeshStandardMaterial({
        color: tease.color,
        emissive: tease.color,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.85
      })
    );
    teaseRing.rotation.x = Math.PI * 0.5;
    teaseGroup.add(teaseRing);

    const teaseCrown = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 12),
      new THREE.MeshStandardMaterial({
        color: tease.color,
        emissive: tease.color,
        emissiveIntensity: 1
      })
    );
    teaseCrown.position.y = 32;
    teaseGroup.add(teaseCrown);

    this.group.add(teaseGroup);

    const light = new THREE.HemisphereLight(0xaedfff, 0x071019, 1.2);
    light.name = "surface_hemi";
    this.group.add(light);

    this.game.scene.add(this.group);

    this.rebirthSurfaceSystem = new RebirthSurfaceSystem(this.game);
    this.rebirthSurfaceSystem.build(this.group);
  }

  update(dt, elapsed, player = null) {
    const tease = this.group.getObjectByName("threshold_tease");
    if (tease) {
      tease.rotation.y += dt * 0.8;
      if (tease.children[1]) {
        tease.children[1].position.y = 32 + Math.sin(elapsed * 2.2) * 4;
      }
    }

    this.rebirthSurfaceSystem?.update?.(player, elapsed);
  }

  dispose() {
    this.rebirthSurfaceSystem?.clear?.(this.group);
    this.game.scene.remove(this.group);
  }
}