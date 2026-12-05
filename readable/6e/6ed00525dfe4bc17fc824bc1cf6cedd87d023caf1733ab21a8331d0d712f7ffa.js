export class InputSystem {
  constructor(mountEl, state, playerSystem, cameraSystem) {
    this.mountEl = mountEl;
    this.state = state;
    this.playerSystem = playerSystem;
    this.cameraSystem = cameraSystem;

    this.keys = new Set();
    this.justPressed = new Set();

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  onKeyDown(event) {
    const code = event.code;

    if (!this.keys.has(code)) {
      this.justPressed.add(code);
    }

    this.keys.add(code);

    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
        'Tab'
      ].includes(code)
    ) {
      event.preventDefault();
    }
  }

  onKeyUp(event) {
    this.keys.delete(event.code);
  }

  update() {
    const moveX =
      (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const moveZ =
      (this.keys.has('KeyS') ? 1 : 0) - (this.keys.has('KeyW') ? 1 : 0);

    const lookYaw =
      (this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('ArrowLeft') ? 1 : 0);

    const lookPitch =
      (this.keys.has('ArrowDown') ? 1 : 0) -
      (this.keys.has('ArrowUp') ? 1 : 0);

    const rise = this.keys.has('KeyR') ? 1 : 0;
    const fall = this.keys.has('KeyF') ? 1 : 0;

    const burst = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    const corkModifier = this.keys.has('AltLeft') || this.keys.has('AltRight');
    const flipModifier =
      this.keys.has('ControlLeft') || this.keys.has('ControlRight');

    const directional = this.resolveDirectionalIntent(moveX, moveZ);

    const inputFrame = {
      source: 'keyboard',
      move: {
        x: moveX,
        y: 0,
        z: moveZ
      },
      look: {
        yaw: lookYaw,
        pitch: lookPitch
      },
      vertical: {
        rise,
        fall
      },
      burst,
      interactPulse: this.consumePress('Space'),
      interact: this.consumePress('KeyE') || this.keys.has('KeyE'),
      vacuum: this.consumePress('KeyB'),
      blade: this.consumePress('KeyX'),
      shield: this.consumePress('KeyY'),
      cork: corkModifier ? directional : null,
      flip: flipModifier ? directional : null
    };

    this.state.setRuntimeFlag?.('inputFrame', inputFrame, { emit: false });

    if (this.consumePress('KeyC')) {
      this.cameraSystem?.cycleMode?.();
    }

    if (this.consumePress('Digit1')) {
      this.cameraSystem?.setModeByName?.('True First');
    }
    if (this.consumePress('Digit2')) {
      this.cameraSystem?.setModeByName?.('Third');
    }
    if (this.consumePress('Digit3')) {
      this.cameraSystem?.setModeByName?.('Aerial');
    }
    if (this.consumePress('Digit4')) {
      this.cameraSystem?.setModeByName?.('World');
    }

    if (this.consumePress('KeyI')) {
      this.openBuilderTab('core', 'profile');
    }
    if (this.consumePress('KeyL')) {
      this.openBuilderTab('orbiters', 'lines');
    }
    if (this.consumePress('KeyK')) {
      this.openBuilderTab('chemistry', 'nutrients');
    }
    if (this.consumePress('KeyJ')) {
      this.openBuilderTab('core', 'growth');
    }

    if (this.consumePress('Tab')) {
      const event = new CustomEvent('blob:toggle-builder');
      window.dispatchEvent(event);
    }

    if (this.consumePress('KeyM')) {
      const event = new CustomEvent('blob:toggle-runtime-menu');
      window.dispatchEvent(event);
    }

    this.justPressed.clear();
  }

  resolveDirectionalIntent(x, z) {
    const mag = Math.hypot(x, z);
    if (mag < 0.1) return 'forward';

    if (Math.abs(z) >= Math.abs(x)) {
      return z < 0 ? 'forward' : 'backward';
    }

    return x < 0 ? 'left' : 'right';
  }

  openBuilderTab(tabId, subtabId) {
    const current = this.state.get();
    this.state.patch({
      workspace: {
        ...current.workspace,
        activeTab: tabId,
        activeSubtabs: {
          ...current.workspace.activeSubtabs,
          [tabId]: subtabId
        }
      }
    });
  }

  consumePress(code) {
    return this.justPressed.has(code);
  }
}