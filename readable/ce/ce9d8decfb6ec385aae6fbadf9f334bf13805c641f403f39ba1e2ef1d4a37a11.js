import { RebirthFlowRegistry } from "../../../authored/flow/RebirthFlowRegistry.js";

export class RebirthStateSystem {
  constructor(game) {
    this.game = game;
    this.flags = {
      rebirthReady: false,
      reborn: false
    };
  }

  checkReady() {
    const remembered = this.game.routeMemorySystem?.getRememberedCount?.() || 0;
    const fieldDone = !!this.game.apertureFieldCompleted;

    if (
      remembered >= RebirthFlowRegistry.rebirthReadyAfter.rememberedRoutes &&
      fieldDone
    ) {
      this.flags.rebirthReady = true;
    }
  }

  isRebirthReady() {
    return !!this.flags.rebirthReady;
  }

  triggerRebirth() {
    if (!this.flags.rebirthReady) return false;
    this.flags.reborn = true;
    return true;
  }

  isReborn() {
    return !!this.flags.reborn;
  }
}