import * as THREE from "three";
import { ArrivalShelfFieldsRegistry } from "../authored/world/ArrivalShelfFieldsRegistry.js";

export class ArrivalShelfFieldsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.signalGroups = [];
    this.relicMesh = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(ArrivalShelfFieldsRegistry.fieldRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x18302a,
        roughness: 0.96
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const shelfRing = new THREE.Mesh(
      new THREE.TorusGeometry(290, 6, 12, 80),
      new THREE.MeshStandardMaterial({
        color: 0x315b50,
        transparent: true,
        opacity: 0.2
      })
    );
    shelfRing.rotation.x = Math.PI * 0.5;
    shelfRing.position.y = 2;
    this.group.add(shelfRing);

    for (const signal of ArrivalShelfFieldsRegistry.fieldSignals) {
      const group = new THREE.Group();
      group.position.set(signal.x, signal.y, signal.z);
      group.userData = {
        kind: "arrival_signal",
        signalId: signal.id,
        radius: signal.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(signal.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: signal.color,
          emissive: signal.color,
          emissiveIntensity: 0.82,
          transparent: true,
          opacity: 0.82
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: signal.color,
          emissive: signal.color,
          emissiveIntensity: 0.95
        })
      );
      crown.position.y = 24;
      group.add(crown);

      this.group.add(group);
      this.signalGroups.push(group);
    }

    const relic = ArrivalShelfFieldsRegistry.overlookRelic;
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

    const hemi = new THREE.HemisphereLight(0xecfff5, 0x08100d, 1.2);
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

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.95;
      this.relicMesh.position.y = 18 + Math.sin(elapsed * 1.8) * 2.2;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}