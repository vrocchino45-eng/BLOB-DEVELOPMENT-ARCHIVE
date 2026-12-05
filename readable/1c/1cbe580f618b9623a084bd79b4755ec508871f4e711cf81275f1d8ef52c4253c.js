import { StartupFlowRegistry } from "../../../authored/flow/StartupFlowRegistry.js";
import { StartupTextRegistry } from "../../../authored/text/StartupTextRegistry.js";
import { StartupEntityRegistry } from "../../../authored/entities/StartupEntityRegistry.js";

export class StartupSequenceSystem {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.guideSpawned = false;
    this.gathererSpawned = false;
    this.firstPromptShown = false;
  }

  reset() {
    this.timer = 0;
    this.guideSpawned = false;
    this.gathererSpawned = false;
    this.firstPromptShown = false;
  }

  beginTutorialSurface(entityManager) {
    this.reset();

    const flow = StartupFlowRegistry.tutorialSurface;
    const text = StartupTextRegistry.tutorialSurface;

    this.game.hud.setStage(
      flow.stageName || text.stageName || "Tutorial Surface",
      flow.initialHint || text.firstHint || ""
    );

    this.entityManager = entityManager;
  }

  update(dt) {
    if (!this.entityManager) return;

    this.timer += dt;

    const flow = StartupFlowRegistry.tutorialSurface;
    const text = StartupTextRegistry.tutorialSurface;

    if (!this.guideSpawned && this.timer >= flow.guideRevealTime) {
      this.guideSpawned = true;
      this.entityManager.spawnFromRegistry("guide", StartupEntityRegistry.guide);
      this.game.hud.setStage(text.stageName, text.guideHint);
    }

    if (!this.gathererSpawned && this.timer >= flow.gathererRevealTime) {
      this.gathererSpawned = true;
      this.entityManager.spawnFromRegistry("gatherer", StartupEntityRegistry.gatherer);
      this.game.hud.setStage(text.stageName, text.gathererHint);
    }

    if (!this.firstPromptShown && this.timer >= flow.firstPromptTime) {
      this.firstPromptShown = true;
      this.game.hud.setStage(text.stageName, text.firstHint);
    }
  }

  clear() {
    this.entityManager = null;
    this.reset();
  }
}