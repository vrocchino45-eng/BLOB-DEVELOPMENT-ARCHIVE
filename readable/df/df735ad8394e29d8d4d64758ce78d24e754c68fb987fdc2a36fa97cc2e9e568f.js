import { SandboxHUDRegistry } from "../../authored/registries/SandboxHUDRegistry.js";

export class SandboxHUDSystem {
  constructor({ stateManager } = {}) {
    this.stateManager = stateManager;
    this.mode = "minimal";
  }

  setHUDMode(mode) {
    this.mode = mode;
    if (this.stateManager) this.stateManager.getState().session.hudMode = mode;
  }

  getVisibleModules() {
    return SandboxHUDRegistry.filter(m => (m.modeRules || []).includes(this.mode));
  }
}
