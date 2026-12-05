import * as THREE from "three";

export class InputSystem {
  constructor(app) {
    this.app = app;
  }

  applyDeadzone(value, deadzone = 0.16) {
    const abs = Math.abs(value);
    if (abs <= deadzone) return 0;
    const sign = Math.sign(value);
    const scaled = (abs - deadzone) / (1 - deadzone);
    return sign * scaled;
  }

  bindEvents() {
    const a = this.app;

    window.addEventListener("keydown", (event) => {
      if (!a.keys.has(event.code)) a.justPressed.add(event.code);
      a.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      a.keys.delete(event.code);
    });

    a.canvas.addEventListener("mousedown", (event) => {
      if (event.button === 0 || event.button === 2) a.mouseLookActive = true;
    });

    window.addEventListener("mouseup", () => {
      a.mouseLookActive = false;
    });

    window.addEventListener("mousemove", (event) => {
      if (!a.mouseLookActive) return;
      a.cameraYaw -= event.movementX * a.mouseSensitivity;
      a.cameraPitch -= event.movementY * a.mouseSensitivity * 0.7;
      a.cameraPitch = THREE.MathUtils.clamp(a.cameraPitch, 0.35, 1.05);
    });

    a.canvas.addEventListener("contextmenu", (event) => event.preventDefault());

    a.canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      const zoomDelta = Math.sign(event.deltaY);
      if (a.cameraMode === 0) {
        a.thirdPersonDistance = THREE.MathUtils.clamp(a.thirdPersonDistance + zoomDelta * 18, 80, 240);
      } else if (a.cameraMode === 2) {
        a.highAngleHeight = THREE.MathUtils.clamp(a.highAngleHeight + zoomDelta * 35, 260, 760);
        a.highAngleDistance = THREE.MathUtils.clamp(a.highAngleDistance + zoomDelta * 20, 140, 420);
      }
    }, { passive: false });

    window.addEventListener("gamepadconnected", (event) => {
      a.gamepadIndex = event.gamepad.index;
      console.log("Gamepad connected:", event.gamepad.id);
    });

    window.addEventListener("resize", () => a.resize());
  }

  wasPressed(code) {
    return this.app.justPressed.has(code);
  }

  update() {
    const a = this.app;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[a.gamepadIndex];

    if (!pad) {
      a.gamepadMoveX = 0; a.gamepadMoveY = 0; a.gamepadLookX = 0; a.gamepadLookY = 0;
      a.gamepadInteractPressed = false; a.gamepadPulsePressed = false; a.gamepadBladePressed = false;
      a.gamepadSprintHeld = false; a.gamepadShieldHeld = false; a.gamepadVacuumHeld = false;
      return;
    }

    a.gamepadMoveX = this.applyDeadzone(pad.axes[0] || 0, 0.15);
    a.gamepadMoveY = this.applyDeadzone(pad.axes[1] || 0, 0.15);
    a.gamepadLookX = this.applyDeadzone(pad.axes[2] || 0, 0.1) * 0.9;
    a.gamepadLookY = this.applyDeadzone(pad.axes[3] || 0, 0.1) * 0.8;

    a.gamepadSprintHeld = !!pad.buttons[10]?.pressed;
    a.gamepadShieldHeld = !!pad.buttons[3]?.pressed;
    a.gamepadVacuumHeld = !!pad.buttons[7]?.pressed;

    const last = a.lastGamepadButtons;
    const aPressed = !!pad.buttons[0]?.pressed;
    const xPressed = !!pad.buttons[2]?.pressed;
    const rbPressed = !!pad.buttons[5]?.pressed;
    const r3Pressed = !!pad.buttons[11]?.pressed;

    a.gamepadInteractPressed = aPressed && !last.get("A");
    a.gamepadPulsePressed = xPressed && !last.get("X");
    a.gamepadBladePressed = rbPressed && !last.get("RB");

    if (r3Pressed && !last.get("R3")) {
      a.cameraMode = (a.cameraMode + 1) % 3;
    }

    last.set("A", aPressed);
    last.set("X", xPressed);
    last.set("RB", rbPressed);
    last.set("R3", r3Pressed);
  }
}
