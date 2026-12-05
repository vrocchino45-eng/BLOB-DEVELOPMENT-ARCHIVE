export class GamepadInputSystem {
  constructor(mountEl, state, playerSystem, cameraSystem) {
    this.mountEl = mountEl;
    this.state = state;
    this.playerSystem = playerSystem;
    this.cameraSystem = cameraSystem;

    this.deadzone = 0.16;
    this.prevButtons = new Map();
    this.menuCooldownUntil = 0;
  }

  update() {
    const pads = navigator.getGamepads?.() || [];
    const pad = pads[0];
    if (!pad) return;

    const now = performance.now();

    const lx = this.readAxis(pad.axes?.[0] || 0);
    const ly = this.readAxis(pad.axes?.[1] || 0);
    const rx = this.readAxis(pad.axes?.[2] || 0);
    const ry = this.readAxis(pad.axes?.[3] || 0);

    const lt = this.readTrigger(pad.buttons?.[6]);
    const rt = this.readTrigger(pad.buttons?.[7]);

    const a = this.readButton(pad, 0);
    const b = this.readButton(pad, 1);
    const x = this.readButton(pad, 2);
    const y = this.readButton(pad, 3);

    const lb = this.readButton(pad, 4);
    const rb = this.readButton(pad, 5);

    const back = this.readButton(pad, 8);
    const start = this.readButton(pad, 9);
    const l3 = this.readButton(pad, 10);
    const r3 = this.readButton(pad, 11);

    const dpadUp = this.readButton(pad, 12);
    const dpadDown = this.readButton(pad, 13);
    const dpadLeft = this.readButton(pad, 14);
    const dpadRight = this.readButton(pad, 15);

    const moveIntent = {
      x: lx,
      y: 0,
      z: ly
    };

    const verticalIntent = {
      rise: rt,
      fall: lt
    };

    const stuntDirection = this.resolveDirectionalIntent(lx, ly);

    const inputFrame = {
      source: 'gamepad',
      move: moveIntent,
      look: {
        yaw: rx,
        pitch: ry
      },
      vertical: verticalIntent,
      burst: l3.pressed,
      interactPulse: a.justPressed,
      vacuum: b.justPressed,
      blade: x.justPressed,
      shield: y.justPressed,
      cork: rb.pressed ? stuntDirection : null,
      flip: lb.pressed ? stuntDirection : null
    };

    this.state.setRuntimeFlag?.('inputFrame', inputFrame, { emit: false });

    if (r3.justPressed) {
      this.cameraSystem?.cycleMode?.();
    }

    if (start.justPressed) {
      this.toggleBuilder();
    }

    if (back.justPressed) {
      this.openSecondaryMenu();
    }

    if (now >= this.menuCooldownUntil) {
      if (dpadUp.justPressed) {
        this.openBuilderTab('core', 'profile');
      } else if (dpadRight.justPressed) {
        this.openBuilderTab('orbiters', 'lines');
      } else if (dpadDown.justPressed) {
        this.openBuilderTab('chemistry', 'nutrients');
      } else if (dpadLeft.justPressed) {
        this.openBuilderTab('core', 'growth');
      }
    }
  }

  resolveDirectionalIntent(lx, ly) {
    const mag = Math.hypot(lx, ly);
    if (mag < 0.28) return 'forward';

    if (Math.abs(ly) >= Math.abs(lx)) {
      return ly < 0 ? 'forward' : 'backward';
    }

    return lx < 0 ? 'left' : 'right';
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
    this.menuCooldownUntil = performance.now() + 180;
  }

  toggleBuilder() {
    const event = new CustomEvent('blob:toggle-builder');
    window.dispatchEvent(event);
  }

  openSecondaryMenu() {
    const event = new CustomEvent('blob:toggle-runtime-menu');
    window.dispatchEvent(event);
  }

  readAxis(value) {
    const v = Number(value || 0);
    if (Math.abs(v) < this.deadzone) return 0;
    return v;
  }

  readTrigger(button) {
    return Number(button?.value || 0);
  }

  readButton(pad, index) {
    const pressed = !!pad.buttons?.[index]?.pressed;
    const prev = !!this.prevButtons.get(index);
    this.prevButtons.set(index, pressed);

    return {
      pressed,
      justPressed: pressed && !prev,
      justReleased: !pressed && prev
    };
  }
}