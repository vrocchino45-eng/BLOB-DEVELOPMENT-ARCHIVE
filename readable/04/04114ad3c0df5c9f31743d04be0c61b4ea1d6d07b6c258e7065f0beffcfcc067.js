import * as THREE from "three";
import { HelixVistaRegistry } from "../authored/world/HelixVistaRegistry.js";

export class HelixVistaWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.spineGroup = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(HelixVistaRegistry.vistaRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x162730,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(320, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x2f5563,
        transparent: true,
        opacity: 0.2
      })
    );
    outerRing.rotation.x = Math.PI * 0.5;
    outerRing.position.y = 2;
    this.group.add(outerRing);

    this.spineGroup = new THREE.Group();
    this.spineGroup.name = "helix_spine";

    for (let i = 0; i < 8; i += 1) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(5, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0xe7f7ff,
          emissive: 0xe7f7ff,
          emissiveIntensity: 0.8
        })
      );
      bead.position.set(
        Math.sin(i * 0.8) * 36,
        22 + i * 12,
        -180 + i * 26
      );
      this.spineGroup.add(bead);
    }

    this.group.add(this.spineGroup);

    for (const node of HelixVistaRegistry.vistaNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "vista_node",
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

    const relic = HelixVistaRegistry.vistaRelic;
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

    const hemi = new THREE.HemisphereLight(0xebfbff, 0x081016, 1.2);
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
      group.rotation.y += dt * 0.6;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = 26 + Math.sin(elapsed * 1.9) * 2.4;
    }

    if (this.spineGroup) {
      this.spineGroup.rotation.y += dt * 0.18;
      for (let i = 0; i < this.spineGroup.children.length; i += 1) {
        const bead = this.spineGroup.children[i];
        bead.position.x = Math.sin(elapsed * 0.8 + i * 0.7) * 36;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}