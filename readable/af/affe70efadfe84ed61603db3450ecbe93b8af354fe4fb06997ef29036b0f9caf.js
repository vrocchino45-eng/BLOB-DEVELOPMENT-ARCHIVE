import * as THREE from "three";
import { MembraneRidgesRegistry } from "../authored/world/MembraneRidgesRegistry.js";

export class MembraneRidgesWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.ridgeMeshes = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(MembraneRidgesRegistry.ridgeRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x16242d,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const heights = [
      { x: -180, y: 12, z: 100, w: 90, h: 24, d: 160 },
      { x: 0, y: 28, z: -40, w: 110, h: 36, d: 200 },
      { x: 190, y: 46, z: 70, w: 90, h: 48, d: 150 }
    ];

    for (const ridge of heights) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(ridge.w, ridge.h, ridge.d),
        new THREE.MeshStandardMaterial({
          color: 0x2f4d5a,
          transparent: true,
          opacity: 0.34
        })
      );
      mesh.position.set(ridge.x, ridge.y, ridge.z);
      this.group.add(mesh);
      this.ridgeMeshes.push(mesh);
    }

    for (const node of MembraneRidgesRegistry.ridgeNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "ridge_node",
        nodeId: node.id,
        radius: node.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.84,
          transparent: true,
          opacity: 0.84
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.96
        })
      );
      crown.position.y = 24;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const relic = MembraneRidgesRegistry.edgeRelic;
    this.relicMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(relic.r, 0),
      new THREE.MeshStandardMaterial({
        color: relic.color,
        emissive: relic.color,
        emissiveIntensity: 0.92
      })
    );
    this.relicMesh.position.set(relic.x, relic.y, relic.z);
    this.relicMesh.userData = { kind: "relic_seed", collected: false };
    this.group.add(this.relicMesh);

    const hemi = new THREE.HemisphereLight(0xeafaff, 0x071018, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;

    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.26;
      ring.material.opacity = 1;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.58;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2.0 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.92;
      this.relicMesh.position.y = 72 + Math.sin(elapsed * 1.8) * 2.4;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}