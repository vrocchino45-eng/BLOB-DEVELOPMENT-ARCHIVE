import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

export class OrbiterSystem {
  constructor(scene, sandboxState) {
    this.scene = scene;
    this.state = sandboxState;
    this.meshes = [];
    this.visible = true;
    this.lastSignature = "";
  }

  clear() {
    this.meshes.forEach((entry) => {
      if (entry.mesh.geometry) entry.mesh.geometry.dispose();
      if (entry.mesh.material) entry.mesh.material.dispose();
      this.scene.remove(entry.mesh);
    });
    this.meshes = [];
    this.lastSignature = "";
  }

  rebuildIfNeeded() {
    const orbiters = this.state.getResolvedOrbiterProfiles();
    const signature = JSON.stringify(
      orbiters.map((o) => ({
        orbiterId: o.orbiterId,
        colorHex: o.colorHex,
        radius: o.radius,
        speed: o.speed
      }))
    );

    if (signature === this.lastSignature) return;

    this.clear();
    this.lastSignature = signature;

    orbiters.forEach((orbiter, index) => {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(Math.max(0.18, orbiter.radius ?? 0.28), 18, 18),
        new THREE.MeshStandardMaterial({
          color: orbiter.colorHex || "#9dd9ff",
          emissive: orbiter.colorHex || "#9dd9ff",
          emissiveIntensity: 0.35,
          roughness: 0.22,
          metalness: 0.08
        })
      );

      mesh.userData = {
        orbiterId: orbiter.orbiterId,
        angle: (Math.PI * 2 * index) / Math.max(orbiters.length, 1),
        seed: index * 0.77,
        speed: Number(orbiter.speed ?? 1),
        radius: Number(orbiter.radius ?? 1.8),
        docked: false
      };

      this.scene.add(mesh);
      this.meshes.push({
        mesh,
        orbiter
      });
    });

    this.setVisible(this.visible);
  }

  setVisible(isVisible) {
    this.visible = !!isVisible;
    this.meshes.forEach((entry) => {
      entry.mesh.visible = this.visible;
    });
  }

  update(dt, playerMesh, pulseState, dockAnchors = []) {
    if (!playerMesh) return;

    const playerPos = playerMesh.position;

    this.meshes.forEach((entry, index) => {
      const { mesh } = entry;
      const data = mesh.userData;
      const dockAnchor = dockAnchors[index] || null;

      if (dockAnchor) {
        data.docked = true;

        const targetX = dockAnchor.x;
        const targetY = dockAnchor.y + Math.sin(performance.now() * 0.002 + data.seed) * 0.15;
        const targetZ = dockAnchor.z;

        mesh.position.x += (targetX - mesh.position.x) * 0.08;
        mesh.position.y += (targetY - mesh.position.y) * 0.08;
        mesh.position.z += (targetZ - mesh.position.z) * 0.08;

        mesh.rotation.y += dt * 1.2;
        mesh.material.emissiveIntensity = 0.55;
        mesh.scale.setScalar(1);
        return;
      }

      data.docked = false;
      data.angle += dt * (0.9 + data.speed * 0.35);

      const orbitRadius = 2 + data.radius * 0.55;
      const heightOffset = 0.55 + Math.sin(data.angle * 2 + data.seed) * 0.22;

      mesh.position.x = playerPos.x + Math.cos(data.angle) * orbitRadius;
      mesh.position.y = playerPos.y + heightOffset;
      mesh.position.z = playerPos.z + Math.sin(data.angle) * orbitRadius;

      mesh.rotation.y += dt * 1.4;

      if (pulseState?.active) {
        mesh.material.emissiveIntensity = 0.45 + Math.sin(data.angle * 3) * 0.1;
        mesh.scale.setScalar(1.06);
      } else {
        mesh.material.emissiveIntensity = 0.35;
        mesh.scale.setScalar(1);
      }
    });
  }

  getCount() {
    return this.meshes.filter((entry) => entry.mesh.visible).length;
  }
}