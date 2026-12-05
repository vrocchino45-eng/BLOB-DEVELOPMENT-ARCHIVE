import { TwinStrandConfluenceState } from "../../../states/TwinStrandConfluenceState.js";
import { OctaveLatticeState } from "../../../states/OctaveLatticeState.js";
import { CoreChoirFieldsState } from "../../../states/CoreChoirFieldsState.js";
import { BeyondShellState } from "../../../states/BeyondShellState.js";
import { GreatHostInteriorState } from "../../../states/GreatHostInteriorState.js";
import { FinalIntegrationRouteState } from "../../../states/FinalIntegrationRouteState.js";

export class Act4IntegrationScaffoldSystem {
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
    if (!this.player?.mesh) return;

    const reborn = this.game.rebirthStateSystem?.isReborn?.();
    const allThreeRemembered = this.game.routeMemorySystem?.getRememberedCount?.() >= 3;
    if (!reborn || !allThreeRemembered) return;

    const dist = this.player.mesh.position.length();

    if (dist >= 1400 && dist < 1520) {
      this.game.hud.setHint("Beyond inversion, the two strands begin to hold together. Press ' to enter.");
      if (this.game.input.wasPressed("Quote")) {
        this.game.stateManager.change(new TwinStrandConfluenceState(this.game));
      }
      return;
    }

    if (dist >= 1520 && dist < 1660) {
      this.game.hud.setHint("Past confluence, recurrence stabilizes into lattice. Press ; to enter.");
      if (this.game.input.wasPressed("Semicolon")) {
        this.game.stateManager.change(new OctaveLatticeState(this.game));
      }
      return;
    }

    if (dist >= 1660 && dist < 1820) {
      this.game.hud.setHint("Beyond lattice, many intelligences begin to sing together. Press K to enter.");
      if (this.game.input.wasPressed("KeyK")) {
        this.game.stateManager.change(new CoreChoirFieldsState(this.game));
      }
      return;
    }

    if (dist >= 1820 && dist < 1980) {
      this.game.hud.setHint("Past the choir, containment begins to fail. Press L to enter.");
      if (this.game.input.wasPressed("KeyL")) {
        this.game.stateManager.change(new BeyondShellState(this.game));
      }
      return;
    }

    if (dist >= 1980 && dist < 2160) {
      this.game.hud.setHint("Beyond shell, the larger host begins to reveal itself from within. Press M to enter.");
      if (this.game.input.wasPressed("KeyM")) {
        this.game.stateManager.change(new GreatHostInteriorState(this.game));
      }
      return;
    }

    if (dist >= 2160 && dist < 2360) {
      this.game.hud.setHint("At the far route, becoming asks what kind of participant you are. Press , to enter.");
      if (this.game.input.wasPressed("Comma")) {
        this.game.stateManager.change(new FinalIntegrationRouteState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
  }
}