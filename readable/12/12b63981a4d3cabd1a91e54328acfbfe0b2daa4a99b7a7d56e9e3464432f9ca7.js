import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../authored/world/TutorialSurfaceRegistry.js";

export class PlayerCore {
  constructor(game) {
    this.game = game;
    this.mesh = null;
  }

  spawn() {
    const spawn = TutorialSurfaceRegistry.playerSpawn;
    this.spawnAt(spawn);
  }

  spawnAt(spawn) {
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(14, 1),
      new THREE.MeshStandardMaterial({
        color: 0xc7f1ff,
        emissive: 0x7cdfff,
        emissiveIntensity: 0.7,
        flatShading: true
      })
    );

    this.mesh.position.set(spawn.x, spawn.y, spawn.z);
    this.game.scene.add(this.mesh);
  }

  dispose() {
    if (this.mesh) this.game.scene.remove(this.mesh);
  }
}