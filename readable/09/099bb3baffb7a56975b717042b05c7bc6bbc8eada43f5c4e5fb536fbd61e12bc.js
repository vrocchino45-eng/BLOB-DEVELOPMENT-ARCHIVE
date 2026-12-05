export class GamepadInputSystem {
  constructor(mountEl, sandboxState, playerSystem, cameraSystem) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.playerSystem = playerSystem;
    this.cameraSystem = cameraSystem;

    this.prevPulse = false;
    this.prevCameraToggle = false;
  }

  update() {
    const controls = this.state.get().controls?.gamepad || {};
    if (!controls.enabled) return;

    const pads = navigator.getGamepads?.() || [];
    const pad = pads[0];
    if (!pad) return;

    const deadzone = Number(controls.deadzone ?? 0.18);

    const moveX = applyDeadzone(pad.axes?.[0] ?? 0, deadzone);
    const moveZ = applyDeadzone(pad.axes?.[1] ?? 0, deadzone);
    const lookX = applyDeadzone(pad.axes?.[2] ?? 0, deadzone);
    const lookY = applyDeadzone(pad.axes?.[3] ?? 0, deadzone);

    const boostPressed = isPressed(readControlButton(pad, controls.boostButton || "RT"));
    const pulsePressed = isPressed(readControlButton(pad, controls.pulseButton || "B"));
    const cameraTogglePressed = isPressed(buttonAt(pad, 9)); // menu/start

    this.playerSystem.setMoveIntent(moveX, moveZ, boostPressed ? 1.8 : 1);

    const cam = this.state.get().camera || {};
    if (Math.abs(lookX) > 0.001 || Math.abs(lookY) > 0.001) {
      if (cam.mode === "world_manual") {
        this.state.setCameraConfig("manualYaw", (cam.manualYaw ?? 0.8) - lookX * 0.05);
        this.state.setCameraConfig(
          "manualPitch",
          clamp((cam.manualPitch ?? 0.58) + lookY * 0.04, 0.1, 1.25)
        );
      }
    }

    if (pulsePressed && !this.prevPulse) {
      this.playerSystem.triggerPulse();
    }

    if (cameraTogglePressed && !this.prevCameraToggle) {
      const nextMode =
        cam.mode === "third_person" ? "world_manual" : "third_person";
      this.state.setCameraConfig("mode", nextMode);
    }

    this.prevPulse = pulsePressed;
    this.prevCameraToggle = cameraTogglePressed;
  }
}

function readControlButton(pad, name) {
  switch (name) {
    case "A":
      return buttonAt(pad, 0);
    case "B":
      return buttonAt(pad, 1);
    case "X":
      return buttonAt(pad, 2);
    case "Y":
      return buttonAt(pad, 3);
    case "LB":
      return buttonAt(pad, 4);
    case "RB":
      return buttonAt(pad, 5);
    case "LT":
      return buttonAt(pad, 6);
    case "RT":
      return buttonAt(pad, 7);
    default:
      return buttonAt(pad, 1);
  }
}

function buttonAt(pad, index) {
  return pad.buttons?.[index] || { pressed: false, value: 0 };
}

function isPressed(button) {
  return !!(button?.pressed || (button?.value ?? 0) > 0.5);
}

function applyDeadzone(v, dz) {
  if (Math.abs(v) < dz) return 0;
  return v;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
