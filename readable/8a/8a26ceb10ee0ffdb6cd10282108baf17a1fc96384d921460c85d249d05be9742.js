import * as THREE from "three";

export class GathererEntity {
  constructor(game, pos) {
    this.game = game;
    this.pos = pos;
    this.mesh = null;
    this.base = new THREE.Vector3(pos.x, pos.y, pos.z);
    this.phase = Math.random() * Math.PI * 2;
    this.dead = false;
    this.pulseTimer = 0;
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
    this.mesh.position.copy(this.base);
    this.game.scene.add(this.mesh);
  }

  getPosition() {
    return this.mesh?.position || null;
  }

  pulse() {
    this.pulseTimer = 0.3;
  }

  blade() {
    this.dead = true;
    if (this.mesh) {
      this.mesh.visible = false;
    }
  }

  shieldAway(from, strength = 10) {
    if (!this.mesh || this.dead) return;
    const dir = this.mesh.position.clone().sub(from);
    if (dir.lengthSq() === 0) return;
    dir.normalize();
    this.mesh.position.addScaledVector(dir, strength);
    this.base.copy(this.mesh.position);
  }

  vacuumToward(target, strength = 4) {
    if (!this.mesh || this.dead) return;
    const dir = target.clone().sub(this.mesh.position);
    if (dir.lengthSq() === 0) return;
    dir.normalize();
    this.mesh.position.addScaledVector(dir, strength);
    this.base.lerp(this.mesh.position, 0.45);
  }

  update(dt, elapsed) {
    if (!this.mesh || this.dead) return;
    this.mesh.position.x = this.base.x + Math.sin(elapsed + this.phase) * 18;
    this.mesh.rotation.x += dt * 0.9;

    this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    this.mesh.material.emissiveIntensity = this.pulseTimer > 0 ? 1.1 : 0.5;
  }

  dispose() {
    if (this.mesh) this.game.scene.remove(this.mesh);
  }
}