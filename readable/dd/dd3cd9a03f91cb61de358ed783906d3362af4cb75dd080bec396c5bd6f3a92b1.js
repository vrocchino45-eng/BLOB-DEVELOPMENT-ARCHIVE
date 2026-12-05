import * as THREE from "three";
import { CombThresholdRegistry } from "../authored/world/CombThresholdRegistry.js";

export class CombThresholdWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.nodeGroups = [];
    this.gateGroup = null;
    this.ribs = [];
    this.bands = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(280, 520),
      new THREE.MeshStandardMaterial({
        color: 0x1a1723,
        roughness: 0.94
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.z = -40;
    this.group.add(floor);

    for (let i = 0; i < 8; i += 1) {
      const band = new THREE.Mesh(
        new THREE.PlaneGeometry(220, 10),
        new THREE.MeshStandardMaterial({
          color: 0x3f315f,
          emissive: 0x3f315f,
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.24
        })
      );
      band.rotation.x = -Math.PI * 0.5;
      band.position.set(0, 1.5, 120 - i * 52);
      this.group.add(band);
      this.bands.push(band);
    }

    for (let i = 0; i < 6; i += 1) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(72 + i * 16, 2.4, 12, 72, Math.PI),
        new THREE.MeshStandardMaterial({
          color: 0x5a4d77,
          emissive: 0x2f2644,
          emissiveIntensity: 0.16,
          transparent: true,
          opacity: 0.22
        })
      );
      rib.rotation.x = Math.PI * 0.5;
      rib.rotation.z = Math.PI;
      rib.position.set(0, 8 + i * 5, 86 - i * 42);
      this.group.add(rib);
      this.ribs.push(rib);
    }

    for (const node of CombThresholdRegistry.ceremonyNodes) {
      const group = new THREE.Group();
      group.position.set(node.x, node.y, node.z);
      group.userData = {
        kind: "comb_node",
        nodeId: node.id,
        radius: node.r,
        active: false
      };

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(node.r * 0.34, node.r * 0.46, 10, 18),
        new THREE.MeshStandardMaterial({
          color: 0x312742,
          emissive: node.color,
          emissiveIntensity: 0.12
        })
      );
      pedestal.position.y = 5;
      group.add(pedestal);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(node.r, 3.2, 12, 48),
        new THREE.MeshStandardMaterial({
          color: node.color,
          emissive: node.color,
          emissiveIntensity: 0.82,
          transparent: true,
          opacity: 0.82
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
          emissiveIntensity: 0.94
        })
      );
      crown.position.y = 22;
      group.add(crown);

      this.group.add(group);
      this.nodeGroups.push(group);
    }

    const gate = CombThresholdRegistry.apertureGate;
    this.gateGroup = new THREE.Group();
    this.gateGroup.position.set(gate.x, gate.y, gate.z);
    this.gateGroup.userData = {
      kind: "aperture_gate",
      radius: gate.r,
      unlocked: false
    };

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(gate.r, 5, 16, 72),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.44
      })
    );
    outerRing.rotation.x = Math.PI * 0.5;
    this.gateGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(gate.r * 0.62, 2.8, 12, 56),
      new THREE.MeshStandardMaterial({
        color: 0xdaf7ff,
        emissive: 0xdaf7ff,
        emissiveIntensity: 0.44,
        transparent: true,
        opacity: 0.2
      })
    );
    innerRing.rotation.x = Math.PI * 0.5;
    innerRing.position.y = 2;
    this.gateGroup.add(innerRing);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(8, 14, 14),
      new THREE.MeshStandardMaterial({
        color: gate.color,
        emissive: gate.color,
        emissiveIntensity: 0.85
      })
    );
    crown.position.y = 34;
    this.gateGroup.add(crown);

    this.group.add(this.gateGroup);

    const hemi = new THREE.HemisphereLight(0xe8ebff, 0x0c0a12, 1.1);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setNodeActive(nodeId, active) {
    const group = this.nodeGroups.find((g) => g.userData.nodeId === nodeId);
    if (!group) return;

    group.userData.active = active;

    const pedestal = group.children[0];
    const ring = group.children[1];
    const crown = group.children[2];

    if (pedestal?.material) {
      pedestal.material.emissiveIntensity = active ? 0.42 : 0.12;
    }

    if (ring?.material) {
      ring.material.emissiveIntensity = active ? 1.35 : 0.82;
      ring.material.opacity = active ? 1 : 0.82;
    }

    if (crown?.material) {
      crown.material.emissiveIntensity = active ? 1.25 : 0.94;
    }
  }

  unlockGate() {
    if (!this.gateGroup) return;
    this.gateGroup.userData.unlocked = true;

    const outerRing = this.gateGroup.children[0];
    const innerRing = this.gateGroup.children[1];
    const crown = this.gateGroup.children[2];

    if (outerRing?.material) {
      outerRing.material.opacity = 0.95;
      outerRing.material.emissiveIntensity = 1.25;
    }

    if (innerRing?.material) {
      innerRing.material.opacity = 0.6;
      innerRing.material.emissiveIntensity = 1;
    }

    if (crown?.material) {
      crown.material.emissiveIntensity = 1.3;
    }
  }

  update(dt, elapsed) {
    for (let i = 0; i < this.bands.length; i += 1) {
      const band = this.bands[i];
      band.material.opacity = 0.16 + (Math.sin(elapsed * 1.4 + i * 0.7) + 1) * 0.06;
    }

    for (let i = 0; i < this.ribs.length; i += 1) {
      const rib = this.ribs[i];
      rib.rotation.z = Math.PI + Math.sin(elapsed * 0.45 + i * 0.35) * 0.04;
    }

    for (let i = 0; i < this.nodeGroups.length; i += 1) {
      const group = this.nodeGroups[i];
      group.rotation.y += dt * 0.55;
      const crown = group.children[2];
      if (crown) {
        crown.position.y = 22 + Math.sin(elapsed * 2 + i * 0.8) * 3;
      }
    }

    if (this.gateGroup) {
      this.gateGroup.rotation.y += dt * 0.3;
      const crown = this.gateGroup.children[2];
      if (crown) {
        crown.position.y = 34 + Math.sin(elapsed * 1.8) * 4;
      }
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}