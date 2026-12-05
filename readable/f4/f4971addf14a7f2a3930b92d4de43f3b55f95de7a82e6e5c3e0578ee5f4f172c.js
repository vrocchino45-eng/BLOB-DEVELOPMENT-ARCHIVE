import * as THREE from "three";
import { FinalIntegrationRouteRegistry } from "../authored/world/FinalIntegrationRouteRegistry.js";

export class FinalIntegrationRouteWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.routeLines = [];
    this.routeBeads = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(FinalIntegrationRouteRegistry.routeRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x362642,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(420, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x9b86b3,
        transparent: true,
        opacity: 0.18
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2;
    this.group.add(ring);

    const routeSpine = new THREE.Group();

    for (let i = 0; i < 16; i += 1) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(5, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0xfff7ff,
          emissive: 0xfff7ff,
          emissiveIntensity: 0.82
        })
      );
      bead.position.set(
        Math.sin(i * 0.66) * 58,
        30 + i * 12,
        -270 + i * 36
      );
      routeSpine.add(bead);
      this.routeBeads.push(bead);

      if (i > 0) {
        const prev = this.routeBeads[i - 1].position.clone();
        const curr = bead.position.clone();
        const geometry = new THREE.BufferGeometry().setFromPoints([prev, curr]);
        const line = new THREE.Line(
          geometry,
          new THREE.LineBasicMaterial({
            color: 0xfcf3ff,
            transparent: true,
            opacity: 0.3
          })
        );
        routeSpine.add(line);
        this.routeLines.push(line);
      }
    }

    this.group.add(routeSpine);

    for (const node of FinalIntegrationRouteRegistry.integrationNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "final_integration_node",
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

    const relic = FinalIntegrationRouteRegistry.integrationRelic;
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

    const hemi = new THREE.HemisphereLight(0xfff7ff, 0x190b1d, 1.14);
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

    if (this.routeLines[index]) this.routeLines[index].material.opacity = 0.82;
    if (index > 0 && this.routeLines[index - 1]) {
      this.routeLines[index - 1].material.opacity = 0.82;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.34;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2 + group.position.x * 0.01) * 4;
      }
    }

    for (let i = 0; i < this.routeBeads.length; i += 1) {
      const bead = this.routeBeads[i];
      bead.position.x = Math.sin(elapsed * 0.58 + i * 0.46) * 58;
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.76;
      this.relicMesh.position.y = 160 + Math.sin(elapsed * 1.8) * 2.5;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}