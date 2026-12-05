import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../authored/world/TutorialSurfaceRegistry.js";

export class PlayerCore {
  constructor(game) {
    this.game = game;
    this.mesh = null;

    this.pulseRing = null;
    this.bladeArc = null;
    this.shieldShell = null;
    this.vacuumRing = null;

    this.pulseTimer = 0;
    this.bladeTimer = 0;
    this.shieldTimer = 0;
    this.vacuumTimer = 0;
    this.burstTimer = 0;
  }

  spawn(spawn = null) {
    const resolvedSpawn = spawn || TutorialSurfaceRegistry.playerSpawn;
    this.spawnAt(resolvedSpawn);
  }

  spawnAt(spawn) {
    this.mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(14, 1),
      new THREE.MeshStandardMaterial({
        color: 0xc7f1ff,
        emissive: 0x7cdfff,
        emissiveIntensity: 0.7,
        flatShading: true
      })
    );

    this.pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(18, 2.2, 12, 42),
      new THREE.MeshStandardMaterial({
        color: 0x8ffcff,
        emissive: 0x8ffcff,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0
      })
    );
    this.pulseRing.rotation.x = Math.PI * 0.5;
    this.mesh.add(this.pulseRing);

    this.bladeArc = new THREE.Mesh(
      new THREE.TorusGeometry(24, 2.6, 12, 28, Math.PI * 0.65),
      new THREE.MeshStandardMaterial({
        color: 0xffb36e,
        emissive: 0xffb36e,
        emissiveIntensity: 1.1,
        transparent: true,
        opacity: 0
      })
    );
    this.bladeArc.rotation.y = Math.PI * 0.5;
    this.bladeArc.position.z = -10;
    this.mesh.add(this.bladeArc);

    this.shieldShell = new THREE.Mesh(
      new THREE.SphereGeometry(24, 16, 14),
      new THREE.MeshStandardMaterial({
        color: 0x7aa6ff,
        emissive: 0x7aa6ff,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0,
        wireframe: true
      })
    );
    this.mesh.add(this.shieldShell);

    this.vacuumRing = new THREE.Mesh(
      new THREE.TorusGeometry(34, 2.8, 12, 52),
      new THREE.MeshStandardMaterial({
        color: 0xd4c1ff,
        emissive: 0xd4c1ff,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0
      })
    );
    this.vacuumRing.rotation.x = Math.PI * 0.5;
    this.mesh.add(this.vacuumRing);

    this.mesh.position.set(spawn.x, spawn.y, spawn.z);
    this.game.scene.add(this.mesh);
  }

  activatePulse() {
    this.pulseTimer = 0.45;
  }

  activateBlade() {
    this.bladeTimer = 0.28;
  }

  activateShield() {
    this.shieldTimer = 0.2;
  }

  activateVacuum() {
    this.vacuumTimer = 0.18;
  }

  activateBurst() {
    this.burstTimer = 0.18;
  }

  update(dt) {
    if (!this.mesh) return;

    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
      const p = 1 - this.pulseTimer / 0.45;
      this.pulseRing.scale.setScalar(1 + p * 2.8);
      this.pulseRing.material.opacity = Math.max(0, 0.95 - p);
    } else {
      this.pulseRing.material.opacity = 0;
    }

    if (this.bladeTimer > 0) {
      this.bladeTimer = Math.max(0, this.bladeTimer - dt);
      const p = 1 - this.bladeTimer / 0.28;
      this.bladeArc.rotation.z += dt * 14;
      this.bladeArc.material.opacity = Math.max(0, 1 - p);
    } else {
      this.bladeArc.material.opacity = 0;
    }

    if (this.shieldTimer > 0) {
      this.shieldTimer = Math.max(0, this.shieldTimer - dt);
      this.shieldShell.rotation.y += dt * 1.6;
      this.shieldShell.material.opacity = 0.55;
    } else {
      this.shieldShell.material.opacity = 0;
    }

    if (this.vacuumTimer > 0) {
      this.vacuumTimer = Math.max(0, this.vacuumTimer - dt);
      const p = 1 - this.vacuumTimer / 0.18;
      this.vacuumRing.scale.setScalar(1.8 - p * 0.9);
      this.vacuumRing.material.opacity = Math.max(0, 0.72 - p * 0.5);
    } else {
      this.vacuumRing.material.opacity = 0;
    }

    this.mesh.material.emissiveIntensity = this.burstTimer > 0 ? 1.4 : 0.7;
    this.burstTimer = Math.max(0, this.burstTimer - dt);
  }

  dispose() {
    if (this.mesh) this.game.scene.remove(this.mesh);
    this.mesh = null;
  }
}