import { loadSandboxData } from "./SandboxLoader.js";
import { SandboxState } from "./SandboxState.js";
import { SandboxWorld } from "./SandboxWorld.js";
import { SandboxShell } from "./SandboxShell.js";

export class SandboxApp {
  constructor(root) {
    this.root = root;
    this.state = null;
    this.world = null;
    this.shell = null;
  }

  async init() {
    const data = await loadSandboxData();

    console.log("[SandboxApp] loaded data", data);
    console.log("[SandboxApp] acts", data?.acts?.length || 0);
    console.log("[SandboxApp] regions", data?.regions?.length || 0);
    console.log("[SandboxApp] chambers", data?.chambers?.length || 0);

    this.state = new SandboxState(data);

    console.log("[SandboxApp] state.data exists", !!this.state.data);
    console.log("[SandboxApp] state.data acts", this.state.data?.acts?.length || 0);
    console.log("[SandboxApp] state.data regions", this.state.data?.regions?.length || 0);
    console.log("[SandboxApp] state.data chambers", this.state.data?.chambers?.length || 0);

    this.root.innerHTML = `
      <div class="sandbox-app">
        <div id="sandbox-world-root" class="sandbox-world-root"></div>
        <div id="sandbox-shell-root" class="sandbox-shell-root"></div>
      </div>
    `;

    const worldRoot = this.root.querySelector("#sandbox-world-root");
    const shellRoot = this.root.querySelector("#sandbox-shell-root");

    this.world = new SandboxWorld(worldRoot, this.state);
    this.shell = new SandboxShell(shellRoot, this.state, this.world);

    this.state.subscribe(() => {
      this.world.applyState?.();
      this.shell.render();
    });

    this.world.init();
    this.shell.render();
  }
}