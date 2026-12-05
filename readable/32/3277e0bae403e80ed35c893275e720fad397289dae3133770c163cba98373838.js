import * as THREE from "three";

export class VfxSystem {
  constructor(app) {
    this.app = app;
    this.group = new THREE.Group();
    this.app.scene.add(this.group);
  }

  spawnPulse() {
    if (!this.app.player) return;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(26, 3, 12, 56),
      new THREE.MeshStandardMaterial({
        color: 0x8feaff,
        emissive: 0x8feaff,
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0.72
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.copy(this.app.player.position);
    ring.position.y = 16;
    ring.userData.life = 0.36;
    ring.userData.kind = "pulse";
    this.group.add(ring);
  }

  spawnBlade() {
    if (!this.app.player) return;
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(42, 4.2, 12, 40, Math.PI * 1.15),
      new THREE.MeshStandardMaterial({
        color: 0xbff8ff,
        emissive: 0xbff8ff,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.76
      })
    );
    arc.rotation.x = Math.PI * 0.5;
    arc.position.copy(this.app.player.position);
    arc.position.y = 22;
    arc.userData.life = 0.22;
    arc.userData.kind = "blade";
    this.group.add(arc);
  }

  update(dt) {
    const remove = [];
    for (const child of this.group.children) {
      child.userData.life -= dt;
      const t = Math.max(0, child.userData.life / (child.userData.kind === "pulse" ? 0.36 : 0.22));
      if (child.userData.kind === "pulse") child.scale.setScalar(1 + (1 - t) * 4.4);
      else child.rotation.y += dt * 6;
      child.material.opacity = t * 0.75;
      if (child.userData.life <= 0) remove.push(child);
    }
    for (const child of remove) {
      this.group.remove(child);
      child.geometry.dispose?.();
      child.material.dispose?.();
    }
  }
}
