import * as THREE from "three";
import { SiltBurrowsRegistry } from "../authored/world/SiltBurrowsRegistry.js";

export class SiltBurrowsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.exitGroup = null;
    this.relicMesh = null;
    this.mounds = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        SiltBurrowsRegistry.chamberWidth,
        SiltBurrowsRegistry.chamberLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x2a2114,
        roughness: 0.97
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -30;
    this.group.add(floor);

    for (let i = 0; i < 8; i += 1) {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(18 + (i % 3) * 6, 14, 12),
        new THREE.MeshStandardMaterial({
          color: 0x564024,
          emissive: 0x2b1d0d,
          emissiveIntensity: 0.08,
          roughness: 1
        })
      );
      mound.scale.y = 0.45 + (i % 2) * 0.2;
      mound.position.set(
        (i % 2 === 0 ? -1 : 1) * (44 + (i % 3) * 16),
        4,
        90 - i * 48
      );
      this.group.add(mound);
      this.mounds.push(mound);
    }

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(14, 54, SiltBurrowsRegistry.chamberLength),
      new THREE.MeshStandardMaterial({
        color: 0x4a3821,
        transparent: true,
        opacity: 0.24
      })
    );
    leftWall.position.set(-SiltBurrowsRegistry.chamberWidth * 0.5, 27, -30);
    this.group.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.x = SiltBurrowsRegistry.chamberWidth * 0.5;
    this.group.add(rightWall);

    for (const node of SiltBurrowsRegistry.pressureNodes) {
      const group = new THREE.Group();
      group.name = node.id;
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "pressure_node",
        nodeId: node.id,
        radius: node.r,
        activated: false
      };

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(node.r * 0.36, node.r * 0.5, 12, 18),
        new THREE.MeshStandardMaterial({
          color: 0x412d14,
          emissive: node.color,
          emissiveIntensity: 0.16
        })
      );
      pedestal.position.y = 6;
      group.add(pedestal);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.75,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 2;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.95
        })
      );
      crown.position.y = 16;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const relic = SiltBurrowsRegistry.relicSeed;
    this.relicMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(relic.r, 0),
      new THREE.MeshStandardMaterial({
        color: relic.color,
        emissive: relic.color,
        emissiveIntensity: 0.82
      })
    );
    this.relicMesh.name = relic.id;
    this.relicMesh.position.set(relic.x, relic.y, relic.z);
    this.relicMesh.userData = { kind: "relic_seed", collected: false };
    this.group.add(this.relicMesh);

    const exit = SiltBurrowsRegistry.exitMarker;
    this.exitGroup = new THREE.Group();
    this.exitGroup.name = "silt_exit";
    this.exitGroup.position.set(exit.x, exit.y, exit.z);
    this.exitGroup.userData = {
      kind: "route_exit",
      radius: exit.r,
      unlocked: false
    };

    const exitRing = new THREE.Mesh(
      new THREE.TorusGeometry(exit.r, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: exit.color,
        emissive: exit.color,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.5
      })
    );
    exitRing.rotation.x = Math.PI * 0.5;
    this.exitGroup.add(exitRing);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 12),
      new THREE.MeshStandardMaterial({
        color: exit.color,
        emissive: exit.color,
        emissiveIntensity: 0.9
      })
    );
    crown.position.y = 24;
    this.exitGroup.add(crown);

    this.group.add(this.exitGroup);

    const hemi = new THREE.HemisphereLight(0xf6ecd8, 0x0f0b08, 1.0);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeActive(nodeId, active) {
    const group = this.nodeGroups.find((g) => g.userData.nodeId === nodeId);
    if (!group) return;

    group.userData.activated = active;
    const pedestal = group.children[0];
    const ring = group.children[1];

    if (pedestal?.material) {
      pedestal.material.emissiveIntensity = active ? 0.38 : 0.16;
    }

    if (ring?.material?.emissiveIntensity !== undefined) {
      ring.material.emissiveIntensity = active ? 1.15 : 0.75;
      ring.material.opacity = active ? 1 : 0.9;
    }
  }

  unlockExit() {
    if (!this.exitGroup) return;
    this.exitGroup.userData.unlocked = true;

    const ring = this.exitGroup.children[0];
    if (ring?.material) {
      ring.material.opacity = 0.95;
      ring.material.emissiveIntensity = 1.15;
    }
  }

  update(dt, elapsed) {
    for (let i = 0; i < this.mounds.length; i += 1) {
      const mound = this.mounds[i];
      mound.position.y = 4 + Math.sin(elapsed * 0.9 + i * 0.8) * 0.5;
    }

    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.55;
      const crown = group.children[2];
      if (crown) {
        crown.position.y = 16 + Math.sin(elapsed * 1.8 + group.position.z * 0.015) * 2.5;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.9;
      this.relicMesh.position.y = 16 + Math.sin(elapsed * 1.7) * 1.8;
    }

    if (this.exitGroup) {
      this.exitGroup.rotation.y += dt * 0.6;
      if (this.exitGroup.children[1]) {
        this.exitGroup.children[1].position.y = 24 + Math.sin(elapsed * 1.9) * 3;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}
