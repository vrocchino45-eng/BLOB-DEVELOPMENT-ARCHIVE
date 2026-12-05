import * as THREE from "three";
import { SignalPlainsRegistry } from "../authored/world/SignalPlainsRegistry.js";

export class SignalPlainsWorld {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.signalGroups = [];
    this.relicMesh = null;
  }

  build() {
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(SignalPlainsRegistry.fieldRadius, 96),
      new THREE.MeshStandardMaterial({
        color: 0x163029,
        roughness: 0.96
      })
    );
    floor.rotation.x = -Math.PI * 0.5;
    this.group.add(floor);

    const relayRing = new THREE.Mesh(
      new THREE.TorusGeometry(320, 6, 12, 84),
      new THREE.MeshStandardMaterial({
        color: 0x2c6156,
        transparent: true,
        opacity: 0.18
      })
    );
    relayRing.rotation.x = Math.PI * 0.5;
    relayRing.position.y = 2;
    this.group.add(relayRing);

    for (const signal of SignalPlainsRegistry.relaySignals) {
      const group = new THREE.Group();
      group.position.set(signal.x, signal.y, signal.z);
      group.userData = {
        kind: "plain_signal",
        signalId: signal.id,
        radius: signal.r,
        touched: false
      };

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(signal.r, 4, 12, 48),
        new THREE.MeshStandardMaterial({
          color: signal.color,
          emissive: signal.color,
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.84
        })
      );
      ring.rotation.x = Math.PI * 0.5;
      group.add(ring);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(6, 12, 12),
        new THREE.MeshStandardMaterial({
          color: signal.color,
          emissive: signal.color,
          emissiveIntensity: 0.96
        })
      );
      crown.position.y = 24;
      group.add(crown);

      this.group.add(group);
      this.signalGroups.push(group);
    }

    const relic = SignalPlainsRegistry.signalRelic;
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

    const hemi = new THREE.HemisphereLight(0xebfff5, 0x08100d, 1.2);
    this.group.add(hemi);

    this.game.scene.add(this.group);
  }

  setSignalTouched(index) {
    const group = this.signalGroups[index];
    if (!group) return;

    group.userData.touched = true;
    const ring = group.children[0];
    if (ring?.material) {
      ring.material.emissiveIntensity = 1.28;
      ring.material.opacity = 1;
    }
  }

  update(dt, elapsed) {
    for (const group of this.signalGroups) {
      group.rotation.y += dt * 0.7;
      if (group.children[1]) {
        group.children[1].position.y = 24 + Math.sin(elapsed * 2.1 + group.position.x * 0.01) * 4;
      }
    }

    if (this.relicMesh && !this.relicMesh.userData.collected) {
      this.relicMesh.rotation.y += dt * 0.95;
      this.relicMesh.position.y = 18 + Math.sin(elapsed * 1.9) * 2.2;
    }
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}