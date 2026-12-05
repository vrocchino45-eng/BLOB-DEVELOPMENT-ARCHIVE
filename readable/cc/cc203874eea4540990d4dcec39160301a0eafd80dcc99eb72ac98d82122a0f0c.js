export class InputSystem {
  constructor(mountEl, sandboxState, playerSystem, cameraSystem) {
    this.mountEl = mountEl;
    this.state = sandboxState;
    this.playerSystem = playerSystem;
    this.cameraSystem = cameraSystem;
    this.keys = new Set();

    window.addEventListener("keydown", (e) => this.keys.add(e.code));
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));
    window.addEventListener("keydown", (e) => {
      if (e.code === getActionCode(this.state, "pulse")) {
        this.playerSystem.triggerPulse();
      }
    });
  }

  update(dt) {
    const speed = this.keys.has("ShiftLeft") ? 18 : 10;
    let x = 0, z = 0;
    if (this.keys.has(getActionCode(this.state, "moveUp"))) z -= 1;
    if (this.keys.has(getActionCode(this.state, "moveDown"))) z += 1;
    if (this.keys.has(getActionCode(this.state, "moveLeft"))) x -= 1;
    if (this.keys.has(getActionCode(this.state, "moveRight"))) x += 1;
    this.playerSystem.setMoveIntent(x, z, speed * dt);
  }
}

function getActionCode(state, action) {
  const s = state.get();
  const profile = state.data.index.controlsById[s.player.controlProfileId];
  return profile?.keyboard?.[action] ?? defaultMap[action];
}

const defaultMap = {
  moveUp: "KeyW",
  moveDown: "KeyS",
  moveLeft: "KeyA",
  moveRight: "KeyD",
  pulse: "KeyQ"
};
