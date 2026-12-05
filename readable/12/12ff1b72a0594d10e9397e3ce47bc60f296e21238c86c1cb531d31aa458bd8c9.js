import { SandboxLoader } from "./SandboxLoader.js";
import { SandboxState } from "./SandboxState.js";
import { SandboxWorld } from "./SandboxWorld.js";
import { SandboxUI } from "./SandboxUI.js";

export class SandboxApp {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.loader = new SandboxLoader();
    this.data = null;
    this.state = null;
    this.world = null;
    this.ui = null;
  }

  async init() {
    this.rootEl.innerHTML = `
      <div class="shell">
        <div id="sandbox-viewport" class="viewport"></div>
        <div id="sandbox-overlay" class="overlay"></div>
        <div id="sandbox-hud" class="hud"></div>
        <div class="help">WASD move · Q pulse · drag rotate · wheel zoom</div>
      </div>
    `;

    this.data = await this.loader.load();

    this.state = new SandboxState(this.data);

    const viewportEl = document.getElementById("sandbox-viewport");
    const overlayEl = document.getElementById("sandbox-overlay");
    const hudEl = document.getElementById("sandbox-hud");

    this.world = new SandboxWorld(viewportEl, this.state);
    this.ui = new SandboxUI(overlayEl, hudEl, this.state, this.world);

    this.state.subscribe(() => {
      this.world.applyState();
      this.ui.render();
    });

    this.world.init();
    this.ui.render();
  }
}