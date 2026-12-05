import * as THREE from "three";
import { CombThresholdRegistry } from "../authored/world/CombThresholdRegistry.js";

export class CombThresholdWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.gateGroup = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(
        CombThresholdRegistry.corridorWidth,
        CombThresholdRegistry.corridorLength
      ),
      new THREE.MeshStandardMaterial({
        color: 0x1c1726,
        roughness: 0.95
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -20;
    this.group.add(floor);

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(10, 64, CombThresholdRegistry.corridorLength),
      new THREE.MeshStandardMaterial({
        color: 0x31283f,
        transparent: true,
        opacity: 0.28
      })
    );
    leftWall.position.set(-CombThresholdRegistry.corridorWidth * 0.5, 32, -20);
    this.group.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.x = CombThresholdRegistry.corridorWidth * 0.5;
    this.group.add(rightWall);

    for (const node of CombThresholdRegistry.ceremonyNodes) {
      const group = new THREE.Group();
      group.name = node.id;
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "comb_node",
        nodeId: node.id,
        radius: node.r,
        activated: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 3, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.8,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(5, 12, 12),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 1
        })
      );
      crown.position.y = 18;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const gate = CombThresholdRegistry.apertureGate;
    this.gateGroup = new THREE.Group();
    this.gateGroup.name = "aperture_gate";
    this.gateGroup.position.set(gate.x, gate.y, gate.z);
    this.gateGroup.userData = {
      kind: "aperture_gate",
      radius: gate.r,
      unlocked: false
    };

    const gateRing = new THREE.Mesh(
      new THREE.TorusGeometry(gate.r, 5, 14, 64),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.45
      })
    );
    gateRing.rotation.x = Math.PI * 0.5;
    this.gateGroup.add(gateRing);

    const gateCrown = new THREE.Mesh(
      new THREE.SphereGeometry(8, 12, 12),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 0.9
      })
    );
    gateCrown.position.y = 28;
    this.gateGroup.add(gateCrown);

    this.group.add(this.gateGroup);

    const hemi = new THREE.HemisphereLight(0xf2eaff, 0x09070d, 1.1);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeActive(nodeId, active) {
    const group = this.nodeGroups.find((g) => g.userData.nodeId === nodeId);
    if (!group) return;

    group.userData.activated = active;
    const ring = group.children[0];
    if (ring?.material?.emissiveIntensity !== undefined) {
      ring.material.emissiveIntensity = active ? 1.25 : 0.8;
      ring.material.opacity = active ? 1 : 0.9;
    }
  }

  unlockGate() {
    if (!this.gateGroup) return;
    this.gateGroup.userData.unlocked = true;

    const ring = this.gateGroup.children[0];
    if (ring?.material) {
      ring.material.opacity = 0.95;
      ring.material.emissiveIntensity = 1.25;
    }
  }

  update(dt, elapsed) {
    for (const group of this.nodeGroups) {
      group.rotation.y += dt * 0.7;
      if (group.children[1]) {
        group.children[1].position.y = 18 + Math.sin(elapsed * 2 + group.position.z * 0.02) * 3;
      }
    }

    if (this.gateGroup) {
      this.gateGroup.rotation.y += dt * 0.85;
      if (this.gateGroup.children[1]) {
        this.gateGroup.children[1].position.y = 28 + Math.sin(elapsed * 2.2) * 5;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}