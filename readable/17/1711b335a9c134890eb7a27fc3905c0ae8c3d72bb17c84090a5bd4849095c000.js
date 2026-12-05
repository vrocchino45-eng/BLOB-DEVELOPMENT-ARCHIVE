import { SandboxWorld } from "./SandboxWorld.js";
import { SandboxShell } from "./SandboxShell.js";

export class SandboxApp {
  constructor(worldRoot, builderRoot, hudRoot, state) {
    this.worldRoot = worldRoot;
    this.builderRoot = builderRoot;
    this.hudRoot = hudRoot;
    this.state = state;
    this.world = null;
    this.shell = null;
  }

  init() {
    this.world = new SandboxWorld(this.worldRoot, this.state);
    this.shell = new SandboxShell(
      this.builderRoot,
      this.hudRoot,
      this.state,
      this.world
    );

    this.world.init();
    this.shell.render();

    this.state.subscribe(() => {
      this.world.applyState();
      this.shell.render();
    });
  }
}
