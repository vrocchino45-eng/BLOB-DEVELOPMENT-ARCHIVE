import * as THREE from "three";
import { ApertureFieldsRegistry } from "../authored/world/ApertureFieldsRegistry.js";

export class ApertureFieldsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.signalGroups = [];
    this.casteGroups = [];
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(ApertureFieldsRegistry.fieldRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x173027,
        roughness: 0.96
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(260, 5, 12, 72),
      new THREE.MeshStandardMaterial({
        color: 0x2e5f4c,
        transparent: true,
        opacity: 0.22
      })
    );
    outerRing.rotation.x = Math.PI * 0.5;
    outerRing.position.y = 2;
    this.group.add(outerRing);

    for (const signal of ApertureFieldsRegistry.signalPoints) {
      const group = new THREE.Group();
      group.position.set(signal.x, 10, signal.z);
      group.userData = {
        kind: "field_signal",
        radius: signal.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(signal.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: 0xcff7ff,
          emissive: 0xcff7ff,
          emissiveIntensity: 0.8,
          transparent: true,
          opacity: 0.78
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0xe9fff3,
          emissive: 0xe9fff3,
          emissiveIntensity: 0.95
        })
      );
      crown.position.y = 24;
      group.add(crown);

      this.group.add(group);
      this.signalGroups.push(group);
    }

    for (const caste of ApertureFieldsRegistry.castes) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(11, 0),
        new THREE.MeshStandardMaterial({
          color: caste.color,
          emissive: caste.color,
          emissiveIntensity: 0.65
        })
      );
      mesh.position.set(caste.x, caste.y, caste.z);
      mesh.userData = {
        kind: "field_caste",
        label: caste.label,
        baseY: caste.y,
        phase: Math.random() * Math.PI * 2
      };
      this.group.add(mesh);
      this.casteGroups.push(mesh);
    }

    const hemi = new THREE.HemisphereLight(0xe8fff2, 0x08110d, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setSignalTouched(index) {
    const group = this.signalGroups[index];
    if (!group) return;

    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.25;
      ring.material.opacity = 1;
    }
  }

  update(dt, elapsed) {
    for (const group of this.signalGroups) {
      group.rotation.y += dt * 0.65;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2 + group.position.x * 0.01) * 4;
      }
    }

    for (const mesh of this.casteGroups) {
      mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 1.6 + mesh.userData.phase) * 4;
      mesh.rotation.y += dt * 0.55;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}