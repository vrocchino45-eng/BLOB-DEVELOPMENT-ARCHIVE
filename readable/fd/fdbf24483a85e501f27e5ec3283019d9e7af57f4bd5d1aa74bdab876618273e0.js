import * as THREE from "three";
import { BStrandThresholdRegistry } from "../authored/world/BStrandThresholdRegistry.js";

export class BStrandThresholdWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        BStrandThresholdRegistry.thresholdWidth,
        BStrandThresholdRegistry.thresholdLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x25182d,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -20;
    this.group.add(floor);

    for (const node of BStrandThresholdRegistry.thresholdNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "b_threshold_node",
        nodeId: node.id,
        radius: node.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.86,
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
          emissiveIntensity: 0.98
        })
      );
      crown.position.y = 22;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const relic = BStrandThresholdRegistry.thresholdRelic;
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

    const hemi = new THREE.HemisphereLight(0xfff0ff, 0x120816, 1.15);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;
    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.3;
      ring.material.opacity = 1;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.52;
      if (group.children[1]) {
        group.children[1].position.y = 22 + Math.sin(elapsed * 2 + group.position.z * 0.01) * 3;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.88;
      this.relicMesh.position.y = 24 + Math.sin(elapsed * 1.8) * 2.2;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
