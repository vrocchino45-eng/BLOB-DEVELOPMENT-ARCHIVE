import { ArrivalShelfFieldsState } from "../../../states/ArrivalShelfFieldsState.js";
import { SignalPlainsState } from "../../../states/SignalPlainsState.js";
import { GatheringGroundsState } from "../../../states/GatheringGroundsState.js";
import { HelixVistaState } from "../../../states/HelixVistaState.js";
import { MembraneRidgesState } from "../../../states/MembraneRidgesState.js";
import { FilamentNestState } from "../../../states/FilamentNestState.js";
import { StaticMarshState } from "../../../states/StaticMarshState.js";

export class Act2ExpansionScaffoldSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
  }

  update() {
    if (!this.player?.mesh || !this.game.rebirthStateSystem?.isReborn?.()) return;

    const allThreeRemembered =
      this.game.routeMemorySystem?.getRememberedCount?.() >= 3;

    if (!allThreeRemembered) return;
    if (this.game.cycle2ScaffoldSystem?.targetPocket) return;

    const dist = this.player.mesh.position.length();

    if (dist < 70) {
      this.game.hud.setHint("The wider shelf fields are beginning to open. Press E to enter.");
      if (this.game.input.wasPressed("KeyE")) {
        this.game.stateManager.change(new ArrivalShelfFieldsState(this.game));
      }
      return;
    }

    if (dist < 170) {
      this.game.hud.setHint("Beyond the shelf, the plains are beginning to signal. Press Q to enter.");
      if (this.game.input.wasPressed("KeyQ")) {
        this.game.stateManager.change(new SignalPlainsState(this.game));
      }
      return;
    }

    if (dist < 260) {
      this.game.hud.setHint("Farther out, organized life is gathering. Press R to enter.");
      if (this.game.input.wasPressed("KeyR")) {
        this.game.stateManager.change(new GatheringGroundsState(this.game));
      }
      return;
    }

    if (dist < 360) {
      this.game.hud.setHint("At the far band, the helix begins to reveal itself. Press T to enter.");
      if (this.game.input.wasPressed("KeyT")) {
        this.game.stateManager.change(new HelixVistaState(this.game));
      }
      return;
    }

    if (dist < 450) {
      this.game.hud.setHint("At the edge, the membranes sharpen into ridges. Press Y to enter.");
      if (this.game.input.wasPressed("KeyY")) {
        this.game.stateManager.change(new MembraneRidgesState(this.game));
      }
      return;
    }

    if (dist < 540) {
      this.game.hud.setHint("Beyond the ridges, filaments gather into living infrastructure. Press U to enter.");
      if (this.game.input.wasPressed("KeyU")) {
        this.game.stateManager.change(new FilamentNestState(this.game));
      }
      return;
    }

    if (dist < 640) {
      this.game.hud.setHint("Farther still, the marsh crackles with overload. Press I to enter.");
      if (this.game.input.wasPressed("KeyI")) {
        this.game.stateManager.change(new StaticMarshState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
  }
}