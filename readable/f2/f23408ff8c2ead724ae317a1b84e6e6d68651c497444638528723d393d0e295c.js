import * as THREE from "three";
import { OctaveSpineRegistry } from "../authored/world/OctaveSpineRegistry.js";

export class OctaveSpineWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.spineBeads = [];
    this.spineLines = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(OctaveSpineRegistry.spineRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x281b35,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(340, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x6f5d8c,
        transparent: true,
        opacity: 0.2
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2;
    this.group.add(ring);

    const spineGroup = new THREE.Group();
    spineGroup.name = "octave_spine";

    for (let i = 0; i < 10; i += 1) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(5, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0xf5ecff,
          emissive: 0xf5ecff,
          emissiveIntensity: 0.82
        })
      );
      bead.position.set(
        Math.sin(i * 0.8) * 42,
        24 + i * 12,
        -210 + i * 28
      );
      spineGroup.add(bead);
      this.spineBeads.push(bead);

      if (i > 0) {
        const prev = this.spineBeads[i - 1].position.clone();
        const curr = bead.position.clone();
        const geometry = new THREE.BufferGeometry().setFromPoints([prev, curr]);
        const line = new THREE.Line(
          geometry,
          new THREE.LineBasicMaterial({
            color: 0xf1e8ff,
            transparent: true,
            opacity: 0.3
          })
        );
        spineGroup.add(line);
        this.spineLines.push(line);
      }
    }

    this.group.add(spineGroup);

    for (const node of OctaveSpineRegistry.octaveNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "octave_node",
        nodeId: node.id,
        radius: node.r,
        touched: false
      };

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.86,
          transparent: true,
          opacity: 0.84
        })
      );
      torus.rotation.x = Math.PI * 0.5;
      group.add(torus);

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

    const relic = OctaveSpineRegistry.octaveRelic;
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

    const hemi = new THREE.HemisphereLight(0xfff1ff, 0x14081a, 1.14);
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

    if (this.spineLines[index]) {
      this.spineLines[index].material.opacity = 0.82;
    }
    if (index > 0 && this.spineLines[index - 1]) {
      this.spineLines[index - 1].material.opacity = 0.82;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.46;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2 + group.position.x * 0.01) * 4;
      }
    }

    for (let i = 0; i < this.spineBeads.length; i += 1) {
      const bead = this.spineBeads[i];
      bead.position.x = Math.sin(elapsed * 0.75 + i * 0.6) * 42;
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.88;
      this.relicMesh.position.y = 104 + Math.sin(elapsed * 1.8) * 2.5;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}