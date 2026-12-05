const ACTION_MAP = {
  moveUp: ["KeyW", "ArrowUp"],
  moveDown: ["KeyS", "ArrowDown"],
  moveLeft: ["KeyA", "ArrowLeft"],
  moveRight: ["KeyD", "ArrowRight"],
  interact: ["KeyE", "Enter"],
  menu: ["Tab", "KeyM"],
  back: ["Escape"],
  pulse: ["Digit5"],
  blade: ["Digit4"],
  shield: ["Digit8"],
  vacuum: ["Space"],
  burst: ["ShiftLeft", "ShiftRight"]
};

const GAMEPAD_BUTTON_CODE_MAP = {
  0: ["KeyE", "Enter"],
  1: ["Escape"],
  2: ["Digit4"],
  3: ["Digit5"],
  4: ["ShiftLeft"],
  5: ["Digit8"],
  7: ["Space"],
  9: ["Tab", "KeyM"],
  12: ["ArrowUp"],
  13: ["ArrowDown"],
  14: ["ArrowLeft"],
  15: ["ArrowRight"]
};

const PREVENT_DEFAULT_CODES = new Set([
  "Tab",
  "Space",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight"
]);

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.gamepadKeys = new Set();
    this.justPressed = new Set();

    window.addEventListener("keydown", (event) => {
      if (PREVENT_DEFAULT_CODES.has(event.code)) {
        event.preventDefault();
      }

      if (!this.keys.has(event.code)) {
        this.justPressed.add(event.code);
      }

      this.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
  }

  update() {
    const nextGamepadKeys = new Set();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const threshold = 0.35;

    for (const pad of pads) {
      if (!pad) continue;

      const lx = pad.axes?.[0] ?? 0;
      const ly = pad.axes?.[1] ?? 0;

      if (lx <= -threshold) nextGamepadKeys.add("KeyA");
      if (lx >= threshold) nextGamepadKeys.add("KeyD");
      if (ly <= -threshold) nextGamepadKeys.add("KeyW");
      if (ly >= threshold) nextGamepadKeys.add("KeyS");

      for (const [buttonIndex, codes] of Object.entries(GAMEPAD_BUTTON_CODE_MAP)) {
        if (!pad.buttons?.[buttonIndex]?.pressed) continue;

        for (const code of codes) {
          nextGamepadKeys.add(code);
        }
      }
    }

    for (const code of nextGamepadKeys) {
      if (!this.gamepadKeys.has(code) && !this.keys.has(code)) {
        this.justPressed.add(code);
      }
    }

    this.gamepadKeys = nextGamepadKeys;
  }

  isHeld(code) {
    return this.keys.has(code) || this.gamepadKeys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  isActionHeld(action) {
    const codes = ACTION_MAP[action] || [];
    return codes.some((code) => this.isHeld(code));
  }

  wasActionPressed(action) {
    const codes = ACTION_MAP[action] || [];
    return codes.some((code) => this.wasPressed(code));
  }

  getBindings() {
    return {
      keyboard: {
        move: "WASD / Arrows",
        interact: "E / Enter",
        menu: "Tab / M",
        back: "Escape",
        pulse: "5",
        blade: "4",
        shield: "8",
        vacuum: "Space",
        burst: "Shift"
      },
      controller: {
        move: "Left Stick / D-Pad",
        interact: "A / Cross",
        menu: "Start / Menu",
        back: "B / Circle",
        pulse: "Y / Triangle",
        blade: "X / Square",
        shield: "RB / R1",
        vacuum: "RT / R2",
        burst: "LB / L1"
      }
    };
  }

  endFrame() {
    this.justPressed.clear();
  }
}