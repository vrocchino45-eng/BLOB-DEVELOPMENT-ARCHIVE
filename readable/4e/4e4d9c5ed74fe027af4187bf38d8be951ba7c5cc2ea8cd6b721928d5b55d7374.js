import * as THREE from "three";
import { RebirthSurfaceRegistry } from "../../../authored/world/RebirthSurfaceRegistry.js";
import { RebirthTextRegistry } from "../../../authored/text/RebirthTextRegistry.js";

export class RebirthSurfaceSystem {
  constructor(game) {
    this.game = game;
    this.group = null;
    this.completed = false;
  }

  build(surfaceWorldGroup) {
    if (!this.game.rebirthStateSystem?.isReborn?.()) return;

    this.group = new THREE.Group();
    const marker = RebirthSurfaceRegistry.alteredMarker;

    this.group.position.set(marker.x, marker.y, marker.z);
    this.group.userData = {
      kind: "rebirth_marker",
      radius: marker.r,
      label: marker.label
    };

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(marker.r, 4, 12, 56),
      new THREE.MeshStandardMaterial({
        color: marker.color,
        emissive: marker.color,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.9
      })
    );
    ring.rotation.x = Math.PI * 0.5;
    this.group.add(ring);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(7, 12, 12),
      new THREE.MeshStandardMaterial({
        color: marker.color,
        emissive: marker.color,
        emissiveIntensity: 1
      })
    );
    crown.position.y = 26;
    this.group.add(crown);

    surfaceWorldGroup.add(this.group);

    this.game.hud.setStage(
      RebirthTextRegistry.surfaceChanged.stageName,
      RebirthTextRegistry.surfaceChanged.hint
    );
    this.game.hud.setObjective(
      RebirthTextRegistry.surfaceChanged.objectiveTitle,
      RebirthTextRegistry.surfaceChanged.objectiveStep
    );
  }

  update(player, elapsed) {
    if (!this.group || !player?.mesh) return;

    this.group.rotation.y += 0.01;
    if (this.group.children[1]) {
      this.group.children[1].position.y = 26 + Math.sin(elapsed * 2) * 4;
    }

    const dist = this.group.position.distanceTo(player.mesh.position);
    if (dist < this.group.userData.radius + 20 && !this.completed) {
      this.completed = true;
      this.game.hud.setObjective(
        RebirthTextRegistry.surfaceChanged.objectiveTitle,
        "Complete"
      );
      this.game.hud.setHint("The cycle has returned with memory.");
    }
  }

  clear(parentGroup) {
    if (this.group && parentGroup) {
      parentGroup.remove(this.group);
    }
    this.group = null;
    this.completed = false;
  }
}
