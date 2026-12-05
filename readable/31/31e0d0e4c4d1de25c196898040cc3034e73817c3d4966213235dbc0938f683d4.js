export class CameraTransitionSystem {
  constructor(game) {
    this.game = game;
  }

  transitionTo(modeName, rig) {
    if (!rig) return;
    rig.mode = modeName;
  }
}
