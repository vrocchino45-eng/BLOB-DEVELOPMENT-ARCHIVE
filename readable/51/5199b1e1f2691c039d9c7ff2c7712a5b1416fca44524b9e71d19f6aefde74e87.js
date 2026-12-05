export class SandboxDebugOverlaySystem {
  constructor({ stateManager } = {}) {
    this.stateManager = stateManager;
    this.visible = false;
  }

  toggleOverlay() {
    this.visible = !this.visible;
    return this.visible;
  }

  pushWarning(msg) {
    this.stateManager?.pushWarning(msg);
  }
}
