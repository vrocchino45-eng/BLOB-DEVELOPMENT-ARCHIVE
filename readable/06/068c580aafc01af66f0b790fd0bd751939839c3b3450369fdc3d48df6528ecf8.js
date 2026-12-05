import * as THREE from "three";
import { VascularRouteRegistry } from "../authored/world/VascularRouteRegistry.js";

export class VascularRouteWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.exitGroup = null;
    this.relicMesh = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        VascularRouteRegistry.corridorWidth,
        VascularRouteRegistry.corridorLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x142534,
        roughness: 0.92
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -40;
    this.group.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x23394c,
      transparent: true,
      opacity: 0.28
    });

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(10, 72, VascularRouteRegistry.corridorLength),
      wallMat
    );
    leftWall.position.set(-VascularRouteRegistry.corridorWidth * 0.5, 36, -40);
    this.group.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.x = VascularRouteRegistry.corridorWidth * 0.5;
    this.group.add(rightWall);

    for (const node of VascularRouteRegistry.resonanceNodes) {
      const group = new THREE.Group();
      group.name = node.id;
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "resonance_node",
        nodeId: node.id,
        radius: node.r,
        activated: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 3, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.95
        })
      );
      crown.position.y = 18;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const relic = VascularRouteRegistry.relicSeed;
    this.relicMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(relic.r, 0),
      new THREE.MeshStandardMaterial({
        color: relic.color,
        emissive: relic.color,
        emissiveIntensity: 0.9
      })
    );
    this.relicMesh.name = relic.id;
    this.relicMesh.position.set(relic.x, relic.y, relic.z);
    this.relicMesh.userData = { kind: "relic_seed", collected: false };
    this.group.add(this.relicMesh);

    const exit = VascularRouteRegistry.exitMarker;
    this.exitGroup = new THREE.Group();
    this.exitGroup.name = "vascular_exit";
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
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.55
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
    crown.position.y = 28;
    this.exitGroup.add(crown);

    this.group.add(this.exitGroup);

    const hemi = new THREE.HemisphereLight(0xdff7ff, 0x071019, 1.15);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeActive(nodeId, active) {
    const group = this.nodeGroups.find((g) => g.userData.nodeId === nodeId);
    if (!group) return;

    group.userData.activated = active;
    const ring = group.children[0];
    if (ring?.material?.emissiveIntensity !== undefined) {
      ring.material.emissiveIntensity = active ? 1.3 : 0.85;
      ring.material.opacity = active ? 1 : 0.9;
    }
  }

  unlockExit() {
    if (!this.exitGroup) return;
    this.exitGroup.userData.unlocked = true;

    const ring = this.exitGroup.children[0];
    if (ring?.material) {
      ring.material.opacity = 0.95;
      ring.material.emissiveIntensity = 1.2;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.9;
      if (group.children[1]) {
        group.children[1].position.y = 18 + Math.sin(elapsed * 2.5 + group.position.z * 0.01) * 3;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 1.2;
      this.relicMesh.position.y = 16 + Math.sin(elapsed * 2.1) * 2.5;
    }

    if (this.exitGroup) {
      this.exitGroup.rotation.y += dt * 0.8;
      if (this.exitGroup.children[1]) {
        this.exitGroup.children[1].position.y = 28 + Math.sin(elapsed * 2.1) * 4;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}