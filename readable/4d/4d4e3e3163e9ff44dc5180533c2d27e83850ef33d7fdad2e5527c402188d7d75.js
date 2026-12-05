import * as THREE from "three";
import { InorganicOceanStringsRegistry } from "../authored/world/InorganicOceanStringsRegistry.js";

export class InorganicOceanStringsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.stringLines = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(InorganicOceanStringsRegistry.oceanRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x1b2233,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const oceanRing = new THREE.Mesh(
      new THREE.TorusGeometry(315, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x47557a,
        transparent: true,
        opacity: 0.2
      })
    );
    oceanRing.rotation.x = Math.PI * 0.5;
    oceanRing.position.y = 2;
    this.group.add(oceanRing);

    for (const node of InorganicOceanStringsRegistry.stringNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "ocean_string_node",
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
      crown.position.y = 24;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    for (let i = 0; i < this.nodeGroups.length - 1; i += 1) {
      const a = this.nodeGroups[i].position;
      const b = this.nodeGroups[i + 1].position;
      const geometry = new THREE.BufferGeometry().setFromPoints([a.clone(), b.clone()]);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: 0xe8f3ff,
          transparent: true,
          opacity: 0.3
        })
      );
      this.group.add(line);
      this.stringLines.push(line);
    }

    const relic = InorganicOceanStringsRegistry.oceanRelic;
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

    const hemi = new THREE.HemisphereLight(0xf2f6ff, 0x0b0f1a, 1.15);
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

    if (this.stringLines[index]) this.stringLines[index].material.opacity = 0.82;
    if (index > 0 && this.stringLines[index - 1]) {
      this.stringLines[index - 1].material.opacity = 0.82;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.55;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2.0 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = 92 + Math.sin(elapsed * 1.8) * 2.6;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
