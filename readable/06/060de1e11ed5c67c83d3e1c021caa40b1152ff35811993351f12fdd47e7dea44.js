export class DebugOverlay {
  constructor(game) {
    this.game = game;
    this.el = null;
    this.visible = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  mount() {
    this.el = document.getElementById("debugOverlay");
    document.addEventListener("keydown", this.handleKeyDown);
    this.syncVisibility();
    this.render();
  }

  unmount() {
    document.removeEventListener("keydown", this.handleKeyDown);
  }

  handleKeyDown(event) {
    if (event.code === "Backquote") {
      this.visible = !this.visible;
      this.syncVisibility();
      this.render();
    }
  }

  syncVisibility() {
    document.body.classList.toggle("debug-overlay-on", this.visible);
  }

  update() {
    this.render();
  }

  render() {
    if (!this.el) return;

    const current = this.game.stateManager?.current?.constructor?.name || "UnknownState";
    const slice = this.game.playerRuntimeSpineSlice ? "player_runtime_spine" : "legacy";
    const validation = this.game.validationRunner?.lastResult || "unknown";

    this.el.textContent =
      `state=${current} | slice=${slice} | validation=${validation} | press \` to toggle debug`;
  }
}