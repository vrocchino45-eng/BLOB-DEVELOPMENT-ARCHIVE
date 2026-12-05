import { InvertedShelfState } from "../../../states/InvertedShelfState.js";
import { BStrandThresholdState } from "../../../states/BStrandThresholdState.js";
import { InorganicOceanStringsState } from "../../../states/InorganicOceanStringsState.js";
import { SeedExchangeChamberState } from "../../../states/SeedExchangeChamberState.js";
import { MirroredApertureState } from "../../../states/MirroredApertureState.js";
import { OctaveSpineState } from "../../../states/OctaveSpineState.js";

export class Act3InversionScaffoldSystem {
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

    if (dist > 700 && dist < 800) {
      this.game.hud.setHint("Beyond expansion, the shelf returns inverted. Press O to enter.");
      if (this.game.input.wasPressed("KeyO")) {
        this.game.stateManager.change(new InvertedShelfState(this.game));
      }
      return;
    }

    if (dist >= 800 && dist < 900) {
      this.game.hud.setHint("Past the mirrored shelf, the B-Strand threshold waits. Press P to enter.");
      if (this.game.input.wasPressed("KeyP")) {
        this.game.stateManager.change(new BStrandThresholdState(this.game));
      }
      return;
    }

    if (dist >= 900 && dist < 1020) {
      this.game.hud.setHint("Below the threshold, inorganic ocean strings are forming. Press [ to enter.");
      if (this.game.input.wasPressed("BracketLeft")) {
        this.game.stateManager.change(new InorganicOceanStringsState(this.game));
      }
      return;
    }

    if (dist >= 1020 && dist < 1140) {
      this.game.hud.setHint("Deeper in inversion, the strands begin exchanging futures. Press ] to enter.");
      if (this.game.input.wasPressed("BracketRight")) {
        this.game.stateManager.change(new SeedExchangeChamberState(this.game));
      }
      return;
    }

    if (dist >= 1140 && dist < 1260) {
      this.game.hud.setHint("Past exchange, openness returns under a new ontology. Press \\ to enter.");
      if (this.game.input.wasPressed("Backslash")) {
        this.game.stateManager.change(new MirroredApertureState(this.game));
      }
      return;
    }

    if (dist >= 1260 && dist < 1380) {
      this.game.hud.setHint("Beyond mirrored openness, recurrence rises into the spine. Press Enter to enter.");
      if (this.game.input.wasPressed("Enter")) {
        this.game.stateManager.change(new OctaveSpineState(this.game));
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
  }
}
