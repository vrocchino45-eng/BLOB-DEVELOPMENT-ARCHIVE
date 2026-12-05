import { ChargePocketState } from "../../../states/ChargePocketState.js";
import { ShellPocketState } from "../../../states/ShellPocketState.js";
import { BloomPocketState } from "../../../states/BloomPocketState.js";

export class Cycle2ScaffoldSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.markerGroups = [];
    this.world = null;
    this.targetPocket = null;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.markerGroups = [];
    this.targetPocket = null;

    if (!this.game.rebirthStateSystem?.isReborn?.()) return;

    const biasRoute = this.game.routeConsequenceSystem?.getBiasRouteId?.();

    if (biasRoute === "route_vascular") {
      this.targetPocket = "charge_pocket";
    } else if (biasRoute === "route_silt") {
      this.targetPocket = "shell_pocket";
    } else if (biasRoute === "route_graveyard") {
      this.targetPocket = "bloom_pocket";
    } else {
      return;
    }

    const marker = this.world?.group?.children?.find(
      (child) => child.userData?.kind === "hub_followup" && child.userData?.pocketId === this.targetPocket
    );

    if (marker) {
      marker.userData.cycle2Available = true;
      this.markerGroups.push(marker);
      this.game.hud.setObjective("Cycle 2 Continuation", `Approach ${marker.userData.label}`);
    }
  }

  update() {
    if (!this.player?.mesh || !this.markerGroups.length) return;

    for (const marker of this.markerGroups) {
      const dist = marker.position.distanceTo(this.player.mesh.position);
      if (dist < marker.userData.radius + 22) {
        this.game.hud.setHint(`${marker.userData.label} is now available. Press E to enter.`);

        if (this.game.input.wasPressed("KeyE")) {
          if (marker.userData.pocketId === "charge_pocket") {
            this.game.stateManager.change(new ChargePocketState(this.game));
          }

          if (marker.userData.pocketId === "shell_pocket") {
            this.game.stateManager.change(new ShellPocketState(this.game));
          }

          if (marker.userData.pocketId === "bloom_pocket") {
            this.game.stateManager.change(new BloomPocketState(this.game));
          }
        }
      }
    }
  }

  clear() {
    this.player = null;
    this.world = null;
    this.markerGroups = [];
    this.targetPocket = null;
  }
}