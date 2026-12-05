import * as THREE from "three";

export class GathererEntity {
  constructor(game, pos) {
    this.game = game;
    this.pos = pos;
    this.mesh = null;
  }

  spawn() {
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(10, 0),
      new THREE.MeshStandardMaterial({
        color: 0xdfffcf,
        emissive: 0xa9ff9d,
        emissiveIntensity: 0.5
      })
    );
    this.mesh.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.game.scene.add(this.mesh);
  }

  update(dt, elapsed) {
    if (!this.mesh) return;
    this.mesh.position.x = this.pos.x + Math.sin(elapsed) * 18;
    this.mesh.rotation.x += dt * 0.9;
  }

  dispose() {
    if (this.mesh) this.game.scene.remove(this.mesh);
  }
}
