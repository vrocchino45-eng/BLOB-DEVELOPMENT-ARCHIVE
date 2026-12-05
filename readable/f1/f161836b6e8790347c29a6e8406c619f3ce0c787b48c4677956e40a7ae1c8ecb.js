import { Engine } from "../core/Engine.js";
import { Game } from "../game/Game.js";

export class App {
  constructor() {
    this.engine = null;
    this.game = null;
  }

  start() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      throw new Error("Missing #gameCanvas");
    }

    this.engine = new Engine(canvas);
    this.game = new Game(this.engine);
    this.game.start();

    this.engine.setUpdate((dt, elapsed) => {
      this.game.update(dt, elapsed);
    });

    this.engine.setRender(() => {
      this.game.render();
    });

    this.engine.start();
  }
}
