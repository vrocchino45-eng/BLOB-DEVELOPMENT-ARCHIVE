import * as THREE from "three";
import { SeedExchangeChamberRegistry } from "../authored/world/SeedExchangeChamberRegistry.js";

export class SeedExchangeChamberWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.bridgeLines = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        SeedExchangeChamberRegistry.chamberWidth,
        SeedExchangeChamberRegistry.chamberLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x241a30,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -20;
    this.group.add(floor);

    const leftRing = new THREE.Mesh(
      new THREE.TorusGeometry(42, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: 0x7b5ea0,
        transparent: true,
        opacity: 0.2
      })
    );
    leftRing.rotation.x = Math.PI * 0.5;
    leftRing.position.set(-60, 2, 70);
    this.group.add(leftRing);

    const rightRing = leftRing.clone();
    rightRing.position.x = 60;
    this.group.add(rightRing);

    for (const node of SeedExchangeChamberRegistry.exchangeNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "exchange_node",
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

    for (let i = 0; i < this.nodeGroups.length - 1; i += 1) {
      const a = this.nodeGroups[i].position;
      const b = this.nodeGroups[i + 1].position;
      const geometry = new THREE.BufferGeometry().setFromPoints([a.clone(), b.clone()]);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: 0xf3ecff,
          transparent: true,
          opacity: 0.28
        })
      );
      this.group.add(line);
      this.bridgeLines.push(line);
    }

    const relic = SeedExchangeChamberRegistry.exchangeRelic;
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

    const hemi = new THREE.HemisphereLight(0xfff2ff, 0x120818, 1.14);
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

    if (this.bridgeLines[index]) this.bridgeLines[index].material.opacity = 0.82;
    if (index > 0 && this.bridgeLines[index - 1]) {
      this.bridgeLines[index - 1].material.opacity = 0.82;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.5;
      if (group.children[1]) {
        group.children[1].position.y = 22 + Math.sin(elapsed * 2 + group.position.x * 0.01) * 3;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = 28 + Math.sin(elapsed * 1.8) * 2.3;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}