import * as THREE from "three";
import { FilamentNestRegistry } from "../authored/world/FilamentNestRegistry.js";

export class FilamentNestWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.filamentLines = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(FilamentNestRegistry.nestRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x14252b,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(300, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x2e5660,
        transparent: true,
        opacity: 0.2
      })
    );
    hubRing.rotation.x = Math.PI * 0.5;
    hubRing.position.y = 2;
    this.group.add(hubRing);

    for (const node of FilamentNestRegistry.filamentNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "filament_node",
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

    for (let i = 0; i < this.nodeGroups.length - 1; i += 1) {
      const a = this.nodeGroups[i].position;
      const b = this.nodeGroups[i + 1].position;
      const points = [a.clone(), b.clone()];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: 0xdaf9ff,
          transparent: true,
          opacity: 0.35
        })
      );
      this.group.add(line);
      this.filamentLines.push(line);
    }

    const relic = FilamentNestRegistry.nestRelic;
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

    const hemi = new THREE.HemisphereLight(0xecfdff, 0x081018, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;

    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.28;
      ring.material.opacity = 1;
    }

    if (index < this.filamentLines.length) {
      this.filamentLines[index].material.opacity = 0.8;
    }
    if (index > 0 && this.filamentLines[index - 1]) {
      this.filamentLines[index - 1].material.opacity = 0.8;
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
      this.relicMesh.position.y = 86 + Math.sin(elapsed * 1.8) * 2.6;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
