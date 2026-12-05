import * as THREE from "three";

export class GuideEntity {
  constructor(game, pos) {
    this.game = game;
    this.pos = pos;
    this.mesh = null;
  }

  spawn() {
    this.mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(12, 0),
      new THREE.MeshStandardMaterial({
        color: 0xcff6ff,
        emissive: 0x9de7ff,
        emissiveIntensity: 0.7
      })
    );
    this.mesh.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.game.scene.add(this.mesh);
  }

  update(dt, elapsed) {
    if (!this.mesh) return;
    this.mesh.position.y = this.pos.y + Math.sin(elapsed * 1.5) * 5;
    this.mesh.rotation.y += dt * 0.8;
  }

  dispose() {
    if (this.mesh) this.game.scene.remove(this.mesh);
  }
}
