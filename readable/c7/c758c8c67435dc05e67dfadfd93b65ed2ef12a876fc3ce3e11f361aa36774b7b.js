import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../../../authored/world/TutorialSurfaceRegistry.js";

export class TutorialNutrientSystem {
  constructor(game) {
    this.game = game;
    this.group = new THREE.Group();
    this.absorbedCount = 0;
    this.nutrients = [];
    this.player = null;
  }

  begin(player, nutrientSpecs = null) {
    this.player = player;
    this.absorbedCount = 0;
    this.nutrients = [];

    const specs =
      Array.isArray(nutrientSpecs) && nutrientSpecs.length
        ? nutrientSpecs
        : TutorialSurfaceRegistry.nutrients;

    for (const spec of specs) {
      const radius = spec.r ?? 8;
      const color = spec.color ?? 0xb8ffff;

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 18, 18),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.8,
          roughness: 0.35
        })
      );

      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.userData = {
        id: spec.id,
        phase: Math.random() * Math.PI * 2,
        baseY: spec.y,
        absorbed: false,
        radius
      };

      this.group.add(mesh);
      this.nutrients.push(mesh);
    }

    this.game.scene.add(this.group);
  }

  applyPulse(center, radius) {
    for (const mesh of this.nutrients) {
      if (mesh.userData.absorbed) continue;
      const dist = mesh.position.distanceTo(center);
      if (dist <= radius) {
        mesh.material.emissiveIntensity = 1.35;
      }
    }
  }

  applyVacuum(center, radius, strength = 6) {
    for (const mesh of this.nutrients) {
      if (mesh.userData.absorbed) continue;
      const dist = mesh.position.distanceTo(center);
      if (dist > radius) continue;

      const dir = center.clone().sub(mesh.position);
      if (dir.lengthSq() === 0) continue;
      dir.normalize();
      mesh.position.addScaledVector(dir, strength);
    }
  }

  update(dt, elapsed) {
    if (!this.player?.mesh) return;

    for (const mesh of this.nutrients) {
      if (mesh.userData.absorbed) continue;

      mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 2 + mesh.userData.phase) * 2;
      mesh.rotation.y += dt * 0.8;

      const dist = mesh.position.distanceTo(this.player.mesh.position);
      if (dist < (mesh.userData.radius || 8) + 12) {
        mesh.userData.absorbed = true;
        mesh.visible = false;
        this.absorbedCount += 1;
        this.game.hud.setHint("Nutrient absorbed.");
      }
    }
  }

  clear() {
    this.game.scene.remove(this.group);
    this.group.clear();
    this.nutrients = [];
    this.player = null;
    this.absorbedCount = 0;
  }
}