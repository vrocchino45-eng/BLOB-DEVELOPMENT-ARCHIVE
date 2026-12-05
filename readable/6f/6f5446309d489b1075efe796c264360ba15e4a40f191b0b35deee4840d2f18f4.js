import { loadSandboxData } from './SandboxLoader.js';
import { SandboxState } from './SandboxState.js';
import { SandboxWorld } from './SandboxWorld.js';
import { SandboxShell } from './SandboxShell.js';

export class SandboxApp {
  constructor(root) {
    this.root = root;
    this.state = null;
    this.world = null;
    this.shell = null;
    this._isApplying = false;
    this._needsApply = false;
  }

  async init() {
    const data = await loadSandboxData();

    this.state = new SandboxState(data);

    const worldRoot = document.createElement('div');
    worldRoot.className = 'sandbox-world-root';

    const shellRoot = document.createElement('div');
    shellRoot.className = 'sandbox-shell-root';

    this.root.innerHTML = '';
    this.root.className = 'sandbox-app';
    this.root.append(worldRoot, shellRoot);

    this.world = new SandboxWorld(worldRoot, this.state);
    this.shell = new SandboxShell(shellRoot, this.state, this.world);

    this.state.shell = this.shell;

    this.state.subscribe(() => {
      if (this._isApplying) {
        this._needsApply = true;
        return;
      }

      this._isApplying = true;

      try {
        this.world.applyState();
        this.shell.render();
      } finally {
        this._isApplying = false;

        if (this._needsApply) {
          this._needsApply = false;
          this.world.applyState();
          this.shell.render();
        }
      }
    });

    this.world.init();
    this.shell.render();
  }
}
