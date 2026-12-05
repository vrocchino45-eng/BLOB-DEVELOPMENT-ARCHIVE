import * as THREE from "three";
import { GraveyardRegistry } from "../authored/world/GraveyardRegistry.js";

export class GraveyardWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.relicMesh = null;
    this.remains = [];
    this.memoryLines = [];
    this.activeNodeIndex = -1;
    this.exitGroup = null;
    this.fogColumns = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(GraveyardRegistry.graveyardRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x211c27,
        roughness: 0.96
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(300, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x5f556d,
        transparent: true,
        opacity: 0.18
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = 2;
    this.group.add(ring);

    for (let i = 0; i < 6; i += 1) {
      const remains = new THREE.Mesh(
        new THREE.BoxGeometry(14, 8, 10),
        new THREE.MeshStandardMaterial({
          color: 0xd9d0e4,
          transparent: true,
          opacity: 0.42
        })
      );
      remains.position.set(
        Math.sin(i * 0.95) * 110,
        10 + i * 4,
        -70 + i * 40
      );
      remains.rotation.z = i * 0.3;
      this.group.add(remains);
      this.remains.push(remains);
    }

    for (let i = 0; i < 5; i += 1) {
      const fog = new THREE.Mesh(
        new THREE.CylinderGeometry(18, 28, 90, 12, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xb9a8d8,
          emissive: 0x7d6ca4,
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      fog.position.set(
        Math.cos(i * 1.1) * 150,
        40,
        Math.sin(i * 1.1) * 110 - 40
      );
      this.group.add(fog);
      this.fogColumns.push(fog);
    }

    for (const node of GraveyardRegistry.memoryNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "memory_node",
        nodeId: node.id,
        radius: node.r,
        touched: false,
        active: false
      };

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(node.r * 0.34, node.r * 0.46, 10, 18),
        new THREE.MeshStandardMaterial({
          color: 0x382d46,
          emissive: node.color,
          emissiveIntensity: 0.12
        })
      );
      pedestal.position.y = 5;
      group.add(pedestal);

      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.84,
          transparent: true,
          opacity: 0.84
        })
      );
      ringMesh.rotation.x = Math.PI * 0.5;
      ringMesh.position.y = 2;
      group.add(ringMesh);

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
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(a.x, 8, a.z),
        new THREE.Vector3(b.x, 8, b.z)
      ]);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: 0xeee7f5,
          transparent: true,
          opacity: 0.28
        })
      );
      this.group.add(line);
      this.memoryLines.push(line);
    }

    const relic = GraveyardRegistry.remainsRelic;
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

    const exitSpec = GraveyardRegistry.exitMarker;
    this.exitGroup = new THREE.Group();
    this.exitGroup.position.set(exitSpec.x, exitSpec.y, exitSpec.z);
    this.exitGroup.userData = {
      kind: "route_exit",
      unlocked: false,
      radius: exitSpec.r
    };

    const exitRing = new THREE.Mesh(
      new THREE.TorusGeometry(exitSpec.r, 3, 12, 48),
      new THREE.MeshStandardMaterial({
        color: exitSpec.color,
        emissive: exitSpec.color,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.28
      })
    );
    exitRing.rotation.x = Math.PI * 0.5;
    this.exitGroup.add(exitRing);

    const exitCore = new THREE.Mesh(
      new THREE.CylinderGeometry(exitSpec.r * 0.35, exitSpec.r * 0.35, 10, 24),
      new THREE.MeshStandardMaterial({
        color: exitSpec.color,
        emissive: exitSpec.color,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.18
      })
    );
    exitCore.position.y = 6;
    this.exitGroup.add(exitCore);

    const exitCrown = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 12),
      new THREE.MeshStandardMaterial({
        color: exitSpec.color,
        emissive: exitSpec.color,
        emissiveIntensity: 0.7
      })
    );
    exitCrown.position.y = 26;
    this.exitGroup.add(exitCrown);

    this.group.add(this.exitGroup);

    const hemi = new THREE.HemisphereLight(0xf6efff, 0x0d0b12, 1.08);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;

    group.userData.touched = true;

    const pedestal = group.children[0];
    const ring = group.children[1];

    if (pedestal?.material) {
      pedestal.material.emissiveIntensity = 0.34;
    }

    if (ring?.material) {
      ring.material.emissiveIntensity = 1.25;
      ring.material.opacity = 1;
    }

    if (this.memoryLines[index]) {
      this.memoryLines[index].material.opacity = 0.82;
    }

    if (index > 0 && this.memoryLines[index - 1]) {
      this.memoryLines[index - 1].material.opacity = 0.82;
    }
  }

  setNodeActive(index) {
    this.activeNodeIndex = index;

    for (let i = 0; i < this.nodeGroups.length; i += 1) {
      const group = this.nodeGroups[i];
      const isActive = i === index;
      group.userData.active = isActive;

      const pedestal = group.children[0];
      const ring = group.children[1];
      const crown = group.children[2];

      if (pedestal?.material) {
        pedestal.material.emissiveIntensity = isActive ? 0.52 : (group.userData.touched ? 0.34 : 0.12);
      }

      if (ring?.material) {
        ring.material.emissiveIntensity = isActive ? 1.5 : (group.userData.touched ? 1.25 : 0.84);
        ring.material.opacity = isActive ? 1 : (group.userData.touched ? 1 : 0.84);
      }

      if (crown?.material) {
        crown.material.emissiveIntensity = isActive ? 1.4 : 0.96;
      }
    }
  }

  unlockExit() {
    if (!this.exitGroup) return;

    this.exitGroup.userData.unlocked = true;

    const ring = this.exitGroup.children[0];
    const core = this.exitGroup.children[1];
    const crown = this.exitGroup.children[2];

    if (ring?.material) {
      ring.material.opacity = 0.95;
      ring.material.emissiveIntensity = 1.2;
    }

    if (core?.material) {
      core.material.opacity = 0.42;
      core.material.emissiveIntensity = 0.9;
    }

    if (crown?.material) {
      crown.material.emissiveIntensity = 1.25;
    }
  }

  update(dt, elapsed) {
    for (let i = 0; i < this.remains.length; i += 1) {
      const remains = this.remains[i];
      remains.rotation.y += dt * 0.12 * (i % 2 === 0 ? 1 : -1);
      remains.position.y = 10 + i * 4 + Math.sin(elapsed * 0.9 + i * 0.8) * 0.45;
    }

    for (let i = 0; i < this.fogColumns.length; i += 1) {
      const fog = this.fogColumns[i];
      fog.rotation.y += dt * 0.08;
      fog.material.opacity = 0.08 + (Math.sin(elapsed * 0.7 + i) + 1) * 0.03;
    }

    for (let i = 0; i < this.nodeGroups.length; i += 1) {
      const group = this.nodeGroups[i];
      group.rotation.y += dt * 0.45;
      const crown = group.children[2];
      if (crown) {
        crown.position.y = 24 + Math.sin(elapsed * 1.9 + i * 0.75) * 3;
      }
    }

    for (let i = 0; i < this.memoryLines.length; i += 1) {
      const line = this.memoryLines[i];
      if (line.material.opacity < 0.8) {
        line.material.opacity = 0.22 + (Math.sin(elapsed * 1.4 + i) + 1) * 0.06;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = GraveyardRegistry.remainsRelic.y + Math.sin(elapsed * 1.8) * 2.2;
    }

    if (this.exitGroup) {
      this.exitGroup.rotation.y += dt * 0.38;
      const crown = this.exitGroup.children[2];
      if (crown) {
        crown.position.y = 26 + Math.sin(elapsed * 1.6) * 3;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
