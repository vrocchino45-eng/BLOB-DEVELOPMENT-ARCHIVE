export class InputSystem {
  constructor(mountEl, sandboxState, playerSystem, cameraSystem) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.playerSystem = playerSystem;
    this.cameraSystem = cameraSystem;

    this.keys = new Set();
    this.justPressed = new Set();
    this.wheelDelta = 0;

    window.addEventListener("keydown", (event) => {
      if (!this.keys.has(event.code)) {
        this.justPressed.add(event.code);
      }
      this.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    this.mountEl.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        this.wheelDelta += Math.sign(event.deltaY);
      },
      { passive: false }
    );

    this.mountEl.addEventListener("click", () => {
      this.mountEl.focus?.();
    });

    if (!this.mountEl.hasAttribute("tabindex")) {
      this.mountEl.setAttribute("tabindex", "0");
    }
  }

  update() {
    const profile = this.getControlProfile();

    const moveUp = this.isAnyPressed(profile.moveUp);
    const moveDown = this.isAnyPressed(profile.moveDown);
    const moveLeft = this.isAnyPressed(profile.moveLeft);
    const moveRight = this.isAnyPressed(profile.moveRight);
    const boost = this.isAnyPressed(profile.boost);

    let x = 0;
    let z = 0;

    if (moveLeft) x -= 1;
    if (moveRight) x += 1;
    if (moveUp) z -= 1;
    if (moveDown) z += 1;

    const moving = x !== 0 || z !== 0;
    const scale = boost ? 1.8 : 1.0;

    this.playerSystem.setMoveIntent(x, z, scale);

    if (moving) {
      const cam = this.state.get().camera || {};
      if (cam.mode === "world_manual") {
        this.state.setCameraConfig("mode", "third_person");
      }
    }

    if (this.wasJustPressed(profile.pulse)) {
      this.playerSystem.triggerPulse();
    }

    if (this.wasJustPressed(profile.cameraReset)) {
      this.state.setCameraConfig("manualYaw", 0.8);
      this.state.setCameraConfig("manualPitch", 0.58);
      this.state.setCameraConfig("worldZoom", 72);
      this.state.setCameraConfig("mode", "world_manual");
    }

    if (this.wasJustPressed(profile.toggleCamera)) {
      const cam = this.state.get().camera || {};
      const nextMode =
        cam.mode === "third_person" ? "world_manual" : "third_person";
      this.state.setCameraConfig("mode", nextMode);
    }

    if (this.wheelDelta !== 0) {
      const cam = this.state.get().camera || {};
      const currentZoom = Number(cam.worldZoom ?? 72);
      const nextZoom = clamp(currentZoom + this.wheelDelta * 6, 18, 160);
      this.state.setCameraConfig("worldZoom", nextZoom);
      this.wheelDelta = 0;
    }

    this.justPressed.clear();
  }

  getControlProfile() {
    const controlsState = this.state.get().controls || {};
    const keyboard = controlsState.keyboard || {};

    return {
      moveUp: asArray(keyboard.moveUp, ["KeyW", "ArrowUp"]),
      moveDown: asArray(keyboard.moveDown, ["KeyS", "ArrowDown"]),
      moveLeft: asArray(keyboard.moveLeft, ["KeyA", "ArrowLeft"]),
      moveRight: asArray(keyboard.moveRight, ["KeyD", "ArrowRight"]),
      pulse: asArray(keyboard.pulse, ["KeyQ"]),
      boost: asArray(keyboard.boost, ["ShiftLeft", "ShiftRight"]),
      cameraReset: asArray(keyboard.cameraReset, ["KeyR"]),
      toggleCamera: asArray(keyboard.cameraToggle, ["KeyC"])
    };
  }

  isAnyPressed(codes) {
    return (codes || []).some((code) => this.keys.has(code));
  }

  wasJustPressed(codes) {
    return (codes || []).some((code) => this.justPressed.has(code));
  }
}

function asArray(value, fallback) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string" && value.trim()) return [value.trim()];
  return fallback;
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}