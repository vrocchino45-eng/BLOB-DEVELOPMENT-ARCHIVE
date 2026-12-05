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

  begin(player) {
    this.player = player;
    this.absorbedCount = 0;
    this.nutrients = [];

    for (const spec of TutorialSurfaceRegistry.nutrients) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.r, 18, 18),
        new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.8,
          roughness: 0.35
        })
      );

      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.userData = {
        id: spec.id,
        phase: Math.random() * Math.PI * 2,
        baseY: spec.y,
        absorbed: false
      };

      this.group.add(mesh);
      this.nutrients.push(mesh);
    }

    this.game.scene.add(this.group);
  }

  update(dt, elapsed) {
    if (!this.player?.mesh) return;

    for (const mesh of this.nutrients) {
      if (mesh.userData.absorbed) continue;

      mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 2 + mesh.userData.phase) * 2;
      mesh.rotation.y += dt * 0.8;

      const dist = mesh.position.distanceTo(this.player.mesh.position);
      if (dist < 20) {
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