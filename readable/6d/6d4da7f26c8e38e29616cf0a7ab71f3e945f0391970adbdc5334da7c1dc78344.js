import * as THREE from "three";
import { VascularRouteRegistry } from "../../../authored/world/VascularRouteRegistry.js";
import { VascularFlowRegistry } from "../../../authored/flow/VascularFlowRegistry.js";

export class VascularResonanceSystem {
  constructor(game) {
    this.game = game;
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
  }

  begin(player, world) {
    this.player = player;
    this.world = world;
    this.index = 0;
    this.completed = false;
  }

  update() {
    if (!this.player?.mesh || !this.world || this.completed) return;

    const current = VascularRouteRegistry.resonanceNodes[this.index];
    if (!current) return;

    const pos = new THREE.Vector3(current.x, current.y, current.z);
    const dist = pos.distanceTo(this.player.mesh.position);

    if (dist <= current.r + 16) {
      this.world.setNodeActive(current.id, true);
      this.index += 1;

      if (this.index >= VascularFlowRegistry.requiredResonanceCount) {
        this.completed = true;
        this.game.hud.setHint("Resonance line stabilized.");
      } else {
        this.game.hud.setHint(`Resonance ${this.index}/${VascularFlowRegistry.requiredResonanceCount}`);
      }
    }
  }

  getProgress() {
    return {
      count: this.index,
      total: VascularFlowRegistry.requiredResonanceCount,
      completed: this.completed
    };
  }

  clear() {
    this.player = null;
    this.world = null;
    this.index = 0;
    this.completed = false;
  }
}