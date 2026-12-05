import * as THREE from "three";
import { StaticMarshRegistry } from "../authored/world/StaticMarshRegistry.js";

export class StaticMarshWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.arcLines = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(StaticMarshRegistry.marshRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x17262d,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const marshRing = new THREE.Mesh(
      new THREE.TorusGeometry(310, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x33525e,
        transparent: true,
        opacity: 0.2
      })
    );
    marshRing.rotation.x = Math.PI * 0.5;
    marshRing.position.y = 2;
    this.group.add(marshRing);

    for (const node of StaticMarshRegistry.staticNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "static_node",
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
          color: 0xdff9ff,
          transparent: true,
          opacity: 0.28
        })
      );
      this.group.add(line);
      this.arcLines.push(line);
    }

    const relic = StaticMarshRegistry.overloadRelic;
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

    const hemi = new THREE.HemisphereLight(0xebfbff, 0x081018, 1.2);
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

    if (this.arcLines[index]) {
      this.arcLines[index].material.opacity = 0.82;
    }
    if (index > 0 && this.arcLines[index - 1]) {
      this.arcLines[index - 1].material.opacity = 0.82;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.7;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2.1 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.96;
      this.relicMesh.position.y = 26 + Math.sin(elapsed * 1.9) * 2.5;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
