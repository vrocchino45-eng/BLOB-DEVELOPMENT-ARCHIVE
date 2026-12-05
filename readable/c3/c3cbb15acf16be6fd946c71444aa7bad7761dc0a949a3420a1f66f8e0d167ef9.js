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
        a.clone(),
        b.clone()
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

    this.group.add(this.exitGroup);

    const hemi = new THREE.HemisphereLight(0xf6efff, 0x0d0b12, 1.08);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeTouched(index) {
    const group = this.nodeGroups[index];
    if (!group) return;

    group.userData.touched = true;

    const ring = group.children[0];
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

      const ring = group.children[0];
      const crown = group.children[1];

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

    if (ring?.material) {
      ring.material.emissiveIntensity = 1.3;
      ring.material.opacity = 0.95;
    }

    if (core?.material) {
      core.material.emissiveIntensity = 1.1;
      core.material.opacity = 0.72;
    }
  }

  update(dt, elapsed) {
    for (let i = 0; i < this.nodeGroups.length; i += 1) {
      const group = this.nodeGroups[i];
      group.rotation.y += dt * 0.42;

      if (group.children[1]) {
        const boost = group.userData.active ? 8 : 4;
        group.children[1].position.y =
          24 + Math.sin(elapsed * 2 + group.position.x * 0.01) * boost;
      }
    }

    for (let i = 0; i < this.remains.length; i += 1) {
      const remains = this.remains[i];
      remains.rotation.y += dt * 0.12;
      remains.position.y += Math.sin(elapsed * 0.8 + i) * 0.02;
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.8;
      this.relicMesh.position.y = 28 + Math.sin(elapsed * 1.8) * 2.2;
    }

    if (this.exitGroup && this.exitGroup.userData?.unlocked) {
      const ring = this.exitGroup.children[0];
      const core = this.exitGroup.children[1];

      if (ring) {
        ring.rotation.z += dt * 0.8;
      }

      if (core) {
        core.position.y = 6 + Math.sin(elapsed * 2.4) * 1.5;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}

export { GraveyardWorld as GraveyardRouteWorld };