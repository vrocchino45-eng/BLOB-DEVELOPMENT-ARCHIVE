import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../../../authored/world/TutorialSurfaceRegistry.js";

export class TutorialPromptSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.entityManager = null;
  }

  begin(player, entityManager) {
    this.player = player;
    this.entityManager = entityManager;
  }

  update() {
    if (!this.player?.mesh) return;

    const guide = this.entityManager?.getEntityByType?.("guide");
    if (guide?.mesh) {
      const dist = guide.mesh.position.distanceTo(this.player.mesh.position);
      if (dist < TutorialSurfaceRegistry.guideApproachRadius + 30) {
        this.game.hud.setHint("Approach the Guide.");
        return;
      }
    }

    const threshold = TutorialSurfaceRegistry.thresholdTease;
    const thresholdPos = new THREE.Vector3(threshold.x, 0, threshold.z);
    const dist = thresholdPos.distanceTo(this.player.mesh.position);

    if (dist < 90) {
      this.game.hud.setHint("A threshold waits farther ahead.");
    }
  }

  clear() {
    this.player = null;
    this.entityManager = null;
  }
}