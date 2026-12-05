import * as THREE from "three";
import { TutorialSurfaceRegistry } from "../../../authored/world/TutorialSurfaceRegistry.js";

export class TutorialObjectiveSystem {
  constructor(game) {
    this.game = game;
    this.state = null;
  }

  begin(player, entityManager, nutrientSystem) {
    this.player = player;
    this.entityManager = entityManager;
    this.nutrientSystem = nutrientSystem;

    this.state = {
      moved: false,
      nutrientAbsorbed: false,
      approachedGuide: false,
      completed: false
    };

    const objective = TutorialSurfaceRegistry.tutorialObjective;
    this.game.hud.setObjective(objective.title, objective.steps[0]);
  }

  update() {
    if (!this.state || !this.player?.mesh) return;

    const p = this.player.mesh.position;

    if (!this.state.moved) {
      if (Math.abs(p.x) > 4 || Math.abs(p.z) > 4) {
        this.state.moved = true;
        this.game.hud.setObjective("First Contact", "Absorb the nutrient");
      }
    }

    if (!this.state.nutrientAbsorbed && this.nutrientSystem?.absorbedCount > 0) {
      this.state.nutrientAbsorbed = true;
      this.game.hud.setObjective("First Contact", "Approach the Guide");
    }

    if (!this.state.approachedGuide) {
      const guide = this.entityManager?.getEntityByType?.("guide");
      if (guide?.mesh) {
        const guidePos = guide.mesh.position;
        const dist = new THREE.Vector3().copy(guidePos).sub(p).length();

        if (dist <= TutorialSurfaceRegistry.guideApproachRadius) {
          this.state.approachedGuide = true;
          this.game.hud.setObjective("First Contact", "Complete");
          this.game.hud.setHint("You are not alone here.");
        }
      }
    }

    if (
      this.state.moved &&
      this.state.nutrientAbsorbed &&
      this.state.approachedGuide &&
      !this.state.completed
    ) {
      this.state.completed = true;
      this.game.hud.setObjective("First Contact", "Complete");
    }
  }

  clear() {
    this.state = null;
    this.player = null;
    this.entityManager = null;
    this.nutrientSystem = null;
  }
}