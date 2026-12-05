export class GameStateManager {
  constructor(game) {
    this.game = game;
    this.current = null;
  }

  change(nextState) {
    if (this.current?.exit) {
      this.current.exit();
    }

    this.current = nextState;

    if (this.current?.enter) {
      this.current.enter();
    }

    this.game?.onStateChanged?.(this.current);
  }

  update(dt, elapsed) {
    this.current?.update?.(dt, elapsed);
  }

  render() {
    this.current?.render?.();
  }
}
