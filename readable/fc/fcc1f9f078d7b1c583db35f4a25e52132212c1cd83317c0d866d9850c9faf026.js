import * as THREE from "three";
import { GatheringGroundsRegistry } from "../authored/world/GatheringGroundsRegistry.js";

export class GatheringGroundsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(GatheringGroundsRegistry.fieldRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x1a2f25,
        roughness: 0.96
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const civicRing = new THREE.Mesh(
      new THREE.TorusGeometry(260, 6, 12, 80),
      new THREE.MeshStandardMaterial({
        color: 0x395f4d,
        transparent: true,
        opacity: 0.2
      })
    );
    civicRing.rotation.x = Math.PI * 0.5;
    civicRing.position.y = 2;
    this.group.add(civicRing);

    for (const node of GatheringGroundsRegistry.gatheringNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "gather_node",
        nodeId: node.id,
        radius: node.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.82,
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

    const relic = GatheringGroundsRegistry.organizingRelic;
    this.relicMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(relic.r, 0),
      new THREE.MeshStandardMaterial({
        color: relic.color,
        emissive: relic.color,
        emissiveIntensity: 0.9
      })
    );
    this.relicMesh.position.set(relic.x, relic.y, relic.z);
    this.relicMesh.userData = { kind: "relic_seed", collected: false };
    this.group.add(this.relicMesh);

    const hemi = new THREE.HemisphereLight(0xeefff5, 0x08100c, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;

    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.24;
      ring.material.opacity = 1;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.62;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2.0 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = 18 + Math.sin(elapsed * 1.8) * 2.2;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}